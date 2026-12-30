"""Two engraved plates for Roger Penrose: a star collapsing, and infinity on a page."""
from engraver import *

INK, WHITE = '#0d1b38', '#fbf8ec'
FLAT = .27                                              # how round circles look from here
CX = 500


def ring(r, y, a0=0., a1=np.pi, n=60):
    a = np.linspace(a0, a1, n)
    return np.c_[CX+r*np.cos(a), y+r*FLAT*np.sin(a)]


def star_radius(y):                                     # surface of the star; time runs up the page
    u = np.clip((y-560)/560, 0, 1)
    return 300*u**.62


def horizon_radius(y):
    return np.clip((1022-y)*.98, 0, 190)*1.


def collapse():
    p = Plate(seed=1965)
    for y in np.arange(566, 1121, 6.4):                  # the star, line by line
        r = star_radius(y)
        q = ring(r, y, 0, np.pi, max(12, int(r/2.5)))
        a = np.linspace(0, np.pi, len(q))
        shade = np.clip(.5+.55*np.cos(a-.5), 0, 1)       # light from the left
        w = np.interp(a, a, shade)*4.6
        p.ink.append(p._ribbon(q, w+.35, 3))
        lit = a > 2.0
        if lit.sum() > 4:
            p.white.append(p._ribbon(q[lit]+[0, 3.2], np.sin((a[lit]-2.0)/(np.pi-2.0)*np.pi)*3.2+.1, 6))
    for s in (-1, 1):
        ys = np.arange(560, 1121, 8)
        p.line(np.c_[CX+s*star_radius(ys), ys], [1.5, 3, 3], smooth=False)
        ys = np.arange(150, 831, 8)
        p.line(np.c_[CX+s*horizon_radius(ys), ys], [2.4, 2.4, 2], True, smooth=False)
    p.line(ring(300, 1120, 0, np.pi), 3, smooth=False, taper=1)
    for y in np.arange(150, 830, 34):                    # the horizon, a glass wall
        p.line(ring(190, y, 0, np.pi), 1.1, True, smooth=False, taper=30)
    p.line(ring(190, 150, 0, 2*np.pi, 120), 2.4, True, smooth=False, taper=1)
    ys = np.linspace(560, 150, 58)                        # the singularity
    p.line(np.c_[CX+9*np.where(np.arange(58) % 2, 1, -1), ys], 4.2, smooth=False, taper=1)
    p.line(ring(112, 452, 0, 2*np.pi, 110), 6, smooth=False, taper=1)          # the trapped surface
    for a in np.linspace(.12, np.pi*2, 22, endpoint=False):
        x, y = CX+112*np.cos(a), 452+112*FLAT*np.sin(a)
        p.line([(x, y), (x+(CX-x)*.16, y-17), (x+(CX-x)*.3, y-36)], [2.6, 1.8, .6], True, taper=3)
    def cone(x, y, lean, h=58, half=46):                 # where light may go next
        t = np.array([x+lean*h, y-h])
        for k in np.linspace(-1, 1, 15):
            p.line([(x, y), (x+(t[0]-x+k*half)*.5, y-h*.5), (t[0]+k*half, t[1]+7*np.sqrt(1-k*k))], [.5, 1, 1.2+1.8*(k > .1)], taper=2)
        q = np.linspace(0, 2*np.pi, 40)
        p.line(np.c_[t[0]+half*np.cos(q), t[1]+7*np.sin(q)], 2.4, True, smooth=False, taper=1)
    cone(900, 760, 0); cone(880, 420, -.12); cone(690, 408, -.79); cone(610, 286, -1.15)
    p.save(str(Path(__file__).parent.parent)+'/assets/plates/collapse.svg', 'A star collapsing inside its own horizon', INK, WHITE)
    return p


def infinity():
    """Flat space-time, all of it, squeezed into a diamond: lines of constant place and time."""
    p = Plate(seed=1962)
    s = 400
    def at(t, x):
        u, v = np.arctan(t-x), np.arctan(t+x)
        return np.c_[500+(v-u)/np.pi*s, 540-(v+u)/np.pi*s]
    far = np.tan(np.linspace(-1.5692, 1.5692, 260))
    marks = np.tan(np.linspace(-1.42, 1.42, 23))
    for m in marks:
        edge = 1-abs(np.arctan(m))/1.7
        p.line(resample(at(far, m), 7), [.6, 1.2+3.6*edge, .6], smooth=False, taper=50)
        p.line(resample(at(m, far), 7), [.6, .9+2*edge, .6], True, smooth=False, taper=50)
    c = [(500, 140), (900, 540), (500, 940), (100, 540), (500, 140)]
    for a, b in zip(c, c[1:]):
        p.line(np.linspace(a, b, 60), 5, smooth=False, taper=1)
    for a, b in (((500, 540), (700, 340)), ((500, 540), (300, 340)), ((500, 540), (700, 740)), ((500, 540), (300, 740))):
        p.line(np.linspace(a, b, 60), [6, 5, 4], smooth=False, taper=2)
    p.save(str(Path(__file__).parent.parent)+'/assets/plates/infinity.svg', 'All of flat space-time in one diamond', INK, WHITE)
    return p


if __name__ == '__main__':
    for f in (collapse, infinity):
        p = f()
        if len(sys.argv) > 1:
            p.preview(f'{sys.argv[1]}/{f.__name__}.png', '#6fb0d8', INK, WHITE, 1)
