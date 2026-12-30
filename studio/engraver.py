"""The house engraver.

Every portrait in this book is drawn the same way: ink lines on toned paper,
heightened with white. A portrait file (bayes.py, penrose.py, ...) describes a
face by hand: where the forms sit, how dark they are, which way the hair falls.
This module turns that description into engraved lines and writes an SVG.
No photograph is read at any point.

Tone runs from 0 to 1:  0 = white gouache,  ~.4 = bare paper,  1 = solid ink.
Coordinates are canvas pixels, 1000 wide and 1250 tall, origin top left.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates
from shapely.geometry import LineString, Point, Polygon
from skimage.measure import find_contours

W, H = 1000, 1250
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


def spline(pts, closed=False, step=4):
    """Catmull-Rom curve through the points, resampled evenly."""
    p = np.asarray(pts, float)
    p = np.vstack([p[-1], p, p[:2]]) if closed else np.vstack([2*p[0]-p[1], p, 2*p[-1]-p[-2]])
    out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        t = np.linspace(0, 1, max(2, int(np.hypot(*(c-b))/2)+1), endpoint=False)[:, None]
        out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t**2+(3*b-a-3*c+d)*t**3))
    q = np.vstack(out + [p[-2][None]])
    return resample(q, step)


def resample(q, step):
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
    n = max(2, int(s[-1]/step)+1)
    t = np.linspace(0, s[-1], n)
    return np.c_[np.interp(t, s, q[:, 0]), np.interp(t, s, q[:, 1])]


def area(pts, blur=1., curved=True):
    """A filled shape as a soft mask."""
    q = spline(pts, True) if curved else np.asarray(pts, float)
    im = Image.new('L', (W, H))
    ImageDraw.Draw(im).polygon([tuple(p) for p in q], fill=255)
    return gaussian_filter(np.asarray(im, np.float32)/255, blur)


def trail(pts, width, blur=None):
    """A soft brush stroke as a mask. Width may be a list along the stroke."""
    q = spline(pts, step=1.5)
    w = np.interp(np.linspace(0, 1, len(q)), np.linspace(0, 1, np.size(width)), np.atleast_1d(width))
    im = Image.new('L', (W, H))
    d = ImageDraw.Draw(im)
    for (x, y), r in zip(q, w/2):
        d.ellipse([x-r, y-r, x+r, y+r], fill=255)
    return gaussian_filter(np.asarray(im, np.float32)/255, blur if blur is not None else max(1, np.mean(w)/3))


def bump(x, y, rx, ry, rot=0):
    """A rounded form: 1 at its centre, falling away like a hill."""
    a = np.radians(rot)
    u = ((XX-x)*np.cos(a)+(YY-y)*np.sin(a))/rx
    v = (-(XX-x)*np.sin(a)+(YY-y)*np.cos(a))/ry
    return np.exp(-(u*u+v*v))


class Plate:
    def __init__(self, seed=1):
        self.rng = np.random.default_rng(seed)
        self.tone = np.full((H, W), .4, np.float32)
        self.ink, self.white, self.glint = [], [], []

    # painting the tone
    def lay(self, mask, value):
        self.tone += (value-self.tone)*mask

    def shade(self, mask, amount, inside=None):
        self.tone += mask*amount*(1 if inside is None else inside)

    # cutting the lines
    def _ribbon(self, q, w, taper=8):
        """A line of changing width, as one closed outline."""
        if len(q) < 3:
            return None
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
        w = w*np.minimum(1, np.minimum(s+.6, s[-1]-s+.6)/taper)
        t = np.gradient(q, axis=0)
        t /= np.hypot(*t.T)[:, None]+1e-9
        n = np.c_[-t[:, 1], t[:, 0]]*w[:, None]/2
        return np.vstack([q+n, (q-n)[::-1]])

    def line(self, pts, width, white=False, taper=14, smooth=True):
        q = spline(pts, step=5) if smooth else np.asarray(pts)
        w = np.interp(np.linspace(0, 1, len(q)), np.linspace(0, 1, np.size(width)), np.atleast_1d(width))
        r = self._ribbon(q, w, taper)
        if r is not None:
            (self.white if white else self.ink).append(r)

    def hatch(self, region, field, gap, dark=(.4, 1.), light=(.36, .02), most=.82, least=.5,
              step=6, wobble=.5, ragged=0., ink=True, white=True):
        """Lines along the contours of `field`, swelling where the tone deepens."""
        n = gaussian_filter(self.rng.standard_normal((H, W)), 26)
        f = field+n/n.std()*wobble
        gy, gx = np.gradient(f)
        slope = np.clip(np.hypot(gx, gy), .35, 3)
        inside = region > .5
        lo, hi = f[inside].min(), f[inside].max()
        jobs = []
        if ink:
            jobs.append((0., np.clip((self.tone-dark[0])/(dark[1]-dark[0]), 0, 1), self.ink))
        if white:
            jobs.append((.5, np.clip((light[0]-self.tone)/(light[0]-light[1]), 0, 1), self.white))
        for shift, amount, out in jobs:
            width = np.where(inside, amount**.85*most*gap/slope, 0)
            for level in np.arange(np.floor(lo/gap), np.ceil(hi/gap)+1):
                for c in find_contours(f, (level+shift)*gap, mask=inside):
                    q = c[:, ::-1]
                    if len(q) < 8:
                        continue
                    q = resample(q, step)
                    w = map_coordinates(width, [q[:, 1], q[:, 0]], order=1)
                    w = np.minimum(w, gap*1.15)
                    if ragged:                          # each line stops where the hand lifted
                        w = w-self.rng.uniform(0, ragged)
                    on = w > least
                    edges = np.flatnonzero(np.diff(np.r_[0, on.astype(int), 0]))
                    for a, b in edges.reshape(-1, 2):
                        if b-a >= 3:
                            r = self._ribbon(q[a:b], w[a:b], 9)
                            out.append(r)

    def hair(self, region, guides, count, length=(40, 110), width=(1., 2.6), dark=(.42, 1.), light=(.3, .02),
             spill=0., pull=60, white=True, scatter=.07):
        """Strands that follow a few hand-drawn guide curves."""
        gp, gd = [], []
        for g in guides:
            q = spline(g, step=8)
            t = np.gradient(q, axis=0)
            gp.append(q)
            gd.append(t/np.hypot(*t.T)[:, None])
        gp, gd = np.vstack(gp), np.vstack(gd)

        def flow(p):
            d2 = ((gp-p)**2).sum(1)
            k = np.exp(-(d2-d2.min())/(2*(pull*.35+np.sqrt(d2.min())*.5)**2))
            v = (gd*k[:, None]).sum(0)
            return v/(np.hypot(*v)+1e-9)

        def at(a, p):
            x, y = int(p[0]), int(p[1])
            return a[y, x] if 0 <= x < W and 0 <= y < H else 0

        ys, xs = np.nonzero(region > .5)
        for i in self.rng.integers(0, len(xs), count):
            p0 = np.array([xs[i], ys[i]], float)
            t = at(self.tone, p0)
            d = np.clip((t-dark[0])/(dark[1]-dark[0]), 0, 1)
            l = np.clip((light[0]-t)/(light[0]-light[1]), 0, 1)
            is_white = white and l > d and self.rng.random() < l*.9
            if not is_white and self.rng.random() > .12+d:
                continue
            L = self.rng.uniform(*length)
            turn = self.rng.normal(0, scatter)
            c, s = np.cos(turn), np.sin(turn)
            sides = []
            for sign in (-1, 1):
                p, path = p0.copy(), []
                for _ in range(int(L/2/5)):
                    v = flow(p)
                    p = p+sign*5*np.array([c*v[0]-s*v[1], s*v[0]+c*v[1]])
                    if at(region, p) < .5 and self.rng.random() > spill:
                        break
                    path.append(p.copy())
                sides.append(path)
            q = np.array(sides[0][::-1]+[p0]+sides[1])
            if len(q) < 4:
                continue
            w = self.rng.uniform(*width)*(.55+.75*(l if is_white else d))
            self.line(q, [w*.5, w, w*.35], is_white, taper=L*.3, smooth=False)

    def eye(self, upper, lower, iris, r, weight=1.):
        """An eye: lids as curves from corner to corner, and an iris they cover."""
        up, low = spline(upper, step=2), spline(lower, step=2)
        opening = Polygon(np.vstack([up, low[::-1]])).buffer(0)
        x, y = iris
        disc = Point(x, y).buffer(r)
        glow = Point(x+r*.42, y+r*.45).buffer(r*.42)                  # light passing through
        pupil = Point(x, y).buffer(r*.46)
        for g in (disc.difference(glow).union(pupil).intersection(opening),):
            for part in getattr(g, 'geoms', [g]):
                self.ink.append(np.array(part.exterior.coords))
        for side in (-1, 1):                                            # the white, either side
            for k in range(3):
                a = np.array([x+side*(r+2+k*3.2), y-r*.35+k*1.1]); b = a+[side*1.2, r*.95-k*2.2]
                if opening.contains(LineString([a, b])):
                    self.line([a, (a+b)/2, b], [1.2, 2.1, 1.], True, taper=3)
        self.line(upper, [1.4*weight, 3.6*weight, 4.8*weight, 4*weight, 1.8*weight])
        self.line(lower, [.8, 1.5, 1.9, 1.5, .8])
        self.catchlight(x-r*.34, y-r*.38, r*.25)

    def brow(self, spine, height, count=60, length=15, lean=.35, weight=1.):
        """Eyebrow hairs, rising along a spine."""
        q = spline(spine, step=1)
        t = np.gradient(q, axis=0)
        for u in self.rng.random(count):
            i = int(u*(len(q)-1))
            h = np.interp(u, np.linspace(0, 1, np.size(height)), height)
            a = q[i]+[0, self.rng.uniform(-.5, .5)*h]
            d = t[i]/np.hypot(*t[i]); lift = lean*(1-1.5*u)
            b = a+length*self.rng.uniform(.6, 1.1)*np.array([d[0]+lift*d[1], d[1]-lift*abs(d[0])])
            self.line([a, (a+b)/2+[0, -.8], b], [1.2*weight, 2.3*weight, .7*weight], taper=4)

    def skin(self, region, form):
        """Flesh: lines that wrap the form, crossed where the shadow is deep."""
        self.hatch(region, YY*.97-XX*.24-form, 6.2)
        self.hatch(region, XX*.86+YY*.52+form*.5, 6.6, dark=(.62, 1.15), white=False, most=.6)

    def cloth(self, region, centre, slope=.46, soft=120, sway=(14, 9), gap=6.6, light=(.2, 0)):
        """Heavy cloth hanging from the shoulders either side of `centre`."""
        w = sway[0]*np.sin((XX-160)/95)+sway[1]*np.sin((XX+YY*.4)/61)
        self.hatch(region, YY*.84-np.sqrt((XX-centre)**2+soft**2)*slope+w, gap, light=light)
        self.hatch(region, XX*.95+YY*.16*np.tanh((XX-centre)/80)-w*.6, gap*1.06, dark=(.66, 1.12), white=False, most=.72)

    def temper(self, region, top=.6, keep=.35):
        """Hold back the deepest shadow on a face so the eyes can still be read."""
        t = self.tone
        self.tone = np.where((region > .5) & (t > top), top+(t-top)*keep, t)

    def vignette(self, side=70):
        """Let the drawing die away at the bottom and the edges, as engraved portraits do."""
        low = gaussian_filter(1-np.clip((YY-1010-70*np.cos((XX-500)/210))/190, 0, 1), 8)
        self.tone = .38+(self.tone-.38)*low*np.clip(XX/side, 0, 1)*np.clip((W-XX)/side, 0, 1)

    def folds(self, strokes, inside):
        for pts, w, a in strokes:
            self.shade(trail(pts, w, np.mean(w)*.43), a, inside)

    def lines(self, *strokes, white=False, taper=14):
        for pts, w in strokes:
            self.line(pts, w, white, taper)

    def air(self, sitter):
        """The shadowed air behind the sitter, the same in every portrait."""
        keep = self.tone
        low = np.clip((YY-250)/330, 0, 1)
        self.tone = .36+.36*low*(np.exp(-((XX-770)/190)**2)+.72*np.exp(-((XX-235)/150)**2))*np.exp(-(np.maximum(YY-620, 0)/210)**2)
        self.hatch((gaussian_filter(sitter, 1) < .3)*1., YY*.86+XX*.5, 7.4, white=False, wobble=1.2, most=.6, least=.4, ragged=1.1)
        self.tone = keep

    # printing
    def preview(self, path, paper, ink, white, scale=1.5):
        im = Image.new('RGB', (int(W*scale), int(H*scale)), paper)
        d = ImageDraw.Draw(im)
        for group, colour in ((self.white, white), (self.ink, ink), (self.glint, white)):
            for r in group:
                d.polygon([tuple(p) for p in r*scale], fill=colour)
        im.save(path)

    def tone_preview(self, path):
        Image.fromarray((255*(1-np.clip(self.tone, 0, 1))).astype(np.uint8)).save(path)

    def save(self, path, title, ink, white, view='0 0 10000 12500'):
        """Whole-number coordinates at ten times scale keep the file small."""
        def d(group):
            out = []
            for r in group:
                q = np.rint(r*10).astype(int)
                q = q[np.r_[True, np.any(np.diff(q, axis=0), axis=1)]]
                if len(q) < 3:
                    continue
                s = f'M{q[0,0]} {q[0,1]}l'+' '.join(f'{x} {y}' for x, y in np.diff(q, axis=0))+'z'
                out.append(s.replace(' -', '-'))
            return ''.join(out)
        with open(path, 'w') as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" role="img">'
                    f'<title>{title}</title>'
                    f'<path fill="{white}" d="{d(self.white)}"/>'
                    f'<path fill="{ink}" d="{d(self.ink)}"/>'
                    f'<path fill="{white}" d="{d(self.glint)}"/></svg>\n')

    def catchlight(self, x, y, r):
        """The spark in an eye, laid over the ink."""
        a = np.linspace(0, 2*np.pi, 12, endpoint=False)
        self.glint.append(np.c_[x+r*np.cos(a), y+r*np.sin(a)])

    def finish(self, name, title, ink, white, paper):
        """Write the SVG the site uses; with a folder argument, also write proofs there."""
        self.save(Path(__file__).parent.parent/'assets'/'portraits'/f'{name}.svg', title, ink, white, '0 850 10000 11350')
        if len(sys.argv) > 1:
            self.preview(Path(sys.argv[1])/f'{name}.png', paper, ink, white)
