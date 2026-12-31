"""The borders. One per person: a frieze that says something about them.

Bayes gets printer's flowers, the cast ornaments London printers set in rows in his
day. Penrose gets his own rhombs, so his border can never repeat, however long it runs.
"""
import cmath
import math
from pathlib import Path

OUT = Path(__file__).parent.parent/'assets'/'ornaments'


def flowers(ink, light):
    """A repeating row of leaves and buds, 96 by 48."""
    leaf = 'M0 0C5-12 17-15 24-8C17-9 13-5 11 0C15 1 19 0 22-2C18 7 8 9 0 0Z'
    bud = 'M0-19C5-12 6-7 3-2L0 1L-3-2C-6-7-5-12 0-19Z'
    unit = []
    for x in (24, 72):
        up = x == 72
        g = f'<g transform="translate({x} 24){"" if up else " scale(1 -1)"}">'
        g += ''.join(f'<path d="{leaf}" transform="scale({s} 1)" fill="{ink}"/>' for s in (1, -1))
        g += f'<path d="{bud}" fill="{light}" stroke="{ink}" stroke-width="1.5"/>'
        g += ''.join(f'<path d="M{s*2} 3C{s*5} 12 {s*13} 17 {s*20} 14C{s*21} 11 {s*18} 9 {s*16} 11" fill="none" stroke="{ink}" stroke-width="2" stroke-linecap="round"/>' for s in (1, -1))
        g += f'<circle cy="13" r="3" fill="{ink}"/></g>'
        unit.append(g)
    dots = ''.join(f'<path d="M{x} 20l3 4l-3 4l-3-4z" fill="{light}"/>' for x in (0, 48, 96))
    (OUT/'flowers.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="96" height="48" viewBox="0 0 96 48" preserveAspectRatio="none">{"".join(unit)}{dots}</svg>\n')


def rhombs(ink, a, b, length=2600, height=48, side=30):
    """Penrose's rhombs, cut from a wheel of ten triangles by repeated division."""
    phi = (1+math.sqrt(5))/2
    tris = []
    for i in range(10):
        p, q = cmath.rect(1, (2*i-1)*math.pi/10), cmath.rect(1, (2*i+1)*math.pi/10)
        tris.append((0, 0j, q, p) if i % 2 else (0, 0j, p, q))
    size, scale = 1., length*.62
    # keep only triangles near the strip, or the count explodes
    y0 = scale*.31
    while size*scale > side:
        size /= phi
        new = []
        for t, A, B, C in tris:
            if t == 0:
                P = A+(B-A)/phi
                new += [(0, C, P, B), (1, P, C, A)]
            else:
                Q, R = B+(A-B)/phi, B+(C-B)/phi
                new += [(1, R, C, A), (1, Q, R, B), (0, R, Q, A)]
        m = size*scale*2.2
        tris = [t for t in new if any(-m < z.imag*scale-y0 < height+m for z in t[1:])]
    out = {0: [], 1: []}
    edges = []
    for t, A, B, C in tris:
        pts = [(z.real*scale+length/2, z.imag*scale-y0) for z in (A, B, C)]
        if all(not -5 < y < height+5 for _, y in pts) or all(not 0 < x < length for x, _ in pts):
            continue
        f = lambda p: f'{p[0]:.1f} {p[1]:.1f}'
        out[t].append(f'M{f(pts[0])}L{f(pts[1])}L{f(pts[2])}z')
        edges.append(f'M{f(pts[2])}L{f(pts[0])}L{f(pts[1])}')
    body = (f'<path d="{"".join(out[0])}" fill="{a}" stroke="{a}"/><path d="{"".join(out[1])}" fill="{b}" stroke="{b}"/>'
            f'<path d="{"".join(edges)}" fill="none" stroke="{ink}" stroke-width="1.6" stroke-linejoin="round"/>')
    (OUT/'rhombs.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{length}" height="{height}" viewBox="0 0 {length} {height}">{body}</svg>\n')


flowers('#10211f', '#f7f5ea')
rhombs('#0d1b38', '#f4c93c', '#fbf8ec')


def write(name, w, body):
    (OUT/f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="48" viewBox="0 0 {w} 48" preserveAspectRatio="none">{body}</svg>\n')


RAINBOW = ['#b3202a', '#d9641e', '#e8b81c', '#3d8a45', '#2f74b5', '#3b3f94', '#6d3a8c']


def spectrum(ink, light):
    """Newton: white light split by a prism, gathered, and white again."""
    s = f'<rect width="216" height="48" fill="{ink}"/><path d="M0 24H62M154 24H216" stroke="{light}" stroke-width="3.5"/>'
    for i, c in enumerate(RAINBOW):
        y = 8+i*5.3
        s += f'<path d="M66 24L108 {y:.1f}L150 24" fill="none" stroke="{c}" stroke-width="4.6"/>'
    for x in (64, 152):
        s += f'<path d="M{x} 7L{x+19} 40H{x-19}z" fill="{ink}" fill-opacity=".55" stroke="{light}" stroke-width="2.4" stroke-linejoin="round"/>'
    write('spectrum', 216, s)


def kilim(ink, light, spark):
    """Tesla: the stepped zigzag of Serbian weaving, which is also lightning."""
    u, s = 4, ''
    def cell(x, y, w, h, c): return f'<rect x="{x*u}" y="{y*u}" width="{w*u}" height="{h*u}" fill="{c}"/>'
    s += cell(0, 0, 24, 12, ink)
    for i in range(24):
        k = i % 12; y = k if k < 6 else 11-k
        s += cell(i, y+2, 1, 3, spark) + cell(i, y+3, 1, 1, light)
    for cx in (0, 12, 24):
        for d in range(3): s += cell(cx-2+d, 9+d-0, 4-2*d if d < 2 else 0, 1, light)
    for cx in (6, 18):
        for d in range(3): s += cell(cx-3+d, d, 6-2*d, 1, light)
    write('kilim', 96, s)


def clocks(ink, light, red):
    """Einstein: a row of clocks that cannot agree."""
    s = ''
    for i in range(12):
        x, m = 24+48*i, 7*i+i*i/3
        ticks = ''.join(f'<path d="M0-18V-{12 if k % 3 == 0 else 15}" transform="rotate({k*30})"/>' for k in range(12))
        s += (f'<g transform="translate({x} 24)" stroke="{ink}" fill="none"><circle r="20.5" fill="{light}" stroke-width="2"/><g stroke-width="2.2">{ticks}</g>'
              f'<path d="M0 3V-9.5" stroke-width="3.6" transform="rotate({300+m/2:.1f})"/><path d="M0 4V-15" stroke-width="2.6" transform="rotate({m*6:.1f})"/><circle r="2.2" fill="{red}" stroke="none"/></g>')
    write('clocks', 576, s)


spectrum('#2a0f14', '#fbf3ea')
kilim('#1c1233', '#faf6fb', '#f0c23a')
clocks('#16181a', '#ffffff', '#d52b1e')


def solids(ink, light):
    """Kepler: the five regular solids he once hung between the planets."""
    import numpy as np
    from scipy.spatial import ConvexHull
    g = (1+5**.5)/2
    sets = [[(1,1,1),(1,-1,-1),(-1,1,-1),(-1,-1,1)], [(x,y,z) for x in (-1,1) for y in (-1,1) for z in (-1,1)], [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)],
            [(x,y,z) for x in (-1,1) for y in (-1,1) for z in (-1,1)]+[v for a in (-1,1) for b in (-1,1) for v in ((0,a/g,b*g),(a/g,b*g,0),(a*g,0,b/g))],
            [v for a in (-1,1) for b in (-1,1) for v in ((0,a,b*g),(a,b*g,0),(a*g,0,b))]]
    a, b = .52, .38
    turn = np.array([[1,0,0],[0,np.cos(b),-np.sin(b)],[0,np.sin(b),np.cos(b)]])@np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
    s = ''
    for i, pts in enumerate(sets):
        q = np.array(pts, float); q = q/np.linalg.norm(q[0])@turn.T*(24 if i == 0 else 21.5); hull = ConvexHull(q); cx, cy = 36+72*i, 26 if i == 0 else 24
        faces = {}
        for tri, eq in zip(hull.simplices, hull.equations): faces.setdefault(tuple(np.round(eq, 3)), set()).update(tri)
        for eq, idx in sorted(faces.items(), key=lambda f: f[0][2]):
            if eq[2] <= 0: continue
            p = q[list(idx)]; c = p.mean(0); u = p[0]-c; u /= np.linalg.norm(u); v = np.cross(eq[:3], u)
            p = p[np.argsort(np.arctan2((p-c)@v, (p-c)@u))]; shade = max(0, min(1, .5+.75*(eq[0]*.6+eq[1]*.65)))
            d = 'M'+'L'.join(f'{cx+x:.1f} {cy+y:.1f}' for x, y, _ in p)+'z'
            s += f'<path d="{d}" fill="{light}"/><path d="{d}" fill="{ink}" fill-opacity="{shade*.85:.2f}" stroke="{ink}" stroke-width="1.8" stroke-linejoin="round"/>'
    write('solids', 360, s)


def wycinanki(ink, light, red):
    """Curie: folded paper-cuts from the country she never stopped belonging to."""
    half = (f'<path d="M0 46C-3 34-3 22 0 12C3 22 3 34 0 46z" fill="{ink}"/><path d="M0 20C-9 18-12 9-8 2C-5 5-3 6 0 1V20z" fill="{red}"/><path d="M0 16C-3 14-5 10-4 7L0 10z" fill="{light}"/>'
            f'<path d="M-1 40C-12 40-20 33-20 23C-10 23-3 30-1 40z" fill="{ink}"/><path d="M-4 37C-10 35-15 31-17 26" stroke="{light}" stroke-width="1.6" fill="none"/>'
            # a cockerel, facing the flower
            f'<path d="M-24 20C-27 14-25 9-20 8C-19 5-17 4-16 6L-12 9L-16 11C-15 18-18 26-26 28C-34 30-41 25-47 14C-48 24-46 34-38 38C-32 41-27 38-24 34C-20 29-20 24-24 20z" fill="{ink}"/>'
            f'<path d="M-21 7C-23 3-20 2-19 4C-18 1-15 2-17 5zM-15 11C-13 13-13 16-15 16C-17 15-16 13-15 11z" fill="{red}"/><circle cx="-19" cy="10.5" r="1.3" fill="{light}"/>'
            f'<path d="M-38 24C-34 32-28 32-24 26M-41 28C-36 36-29 36-25 31" stroke="{light}" stroke-width="1.7" fill="none"/><path d="M-30 39L-32 46M-33 39L-35 46" stroke="{ink}" stroke-width="2"/>')
    write('wycinanki', 96, f'<g transform="translate(48 0)">{half}<g transform="scale(-1 1)">{half}</g></g><path d="M0 47.2H96" stroke="{ink}" stroke-width="1.6"/>')


def alpana(light):
    """Tagore: the white rice-paste patterns drawn on the floors of Bengal, and on his school's."""
    s = ''
    for i in range(2):
        s += (f'<g transform="translate({24+48*i} 24){" scale(1 -1)" if i else ""}" fill="none" stroke="{light}" stroke-linecap="round">'
              f'<path d="M-6 15C-20 12-21-7-8-14C1-18 13-13 13-4C13 4 5 8 0 4C-4 0-1-6 4-5" stroke-width="3.4"/><path d="M-12 17C-26 11-25-11-10-19" stroke-width="1.4"/>'
              f'<path d="M-6 15C4 19 16 16 24 5" stroke-width="2.4"/><path d="M12 13C12 18 17 20 20 17C18 14 15 12 12 13zM3 16C1 21 5 24 9 22C9 18 7 16 3 16z" fill="{light}" stroke="none"/></g>')
        s += ''.join(f'<circle cx="{24+48*i+x}" cy="{24+(-y if i else y)}" r="{r}" fill="{light}"/>' for x, y, r in ((16,-18,2.4),(21,-13,1.8),(23,-7,1.4),(-19,20,1.8),(5,-1,1.6)))
    write('alpana', 96, s)


def phulkari(colours):
    """Bhagat Puran Singh: phulkari, flower-work in floss silk on plain homespun."""
    s, n = '', 12
    for k, (cx, c, d) in enumerate(((0, colours[0], colours[1]), (24, colours[2], colours[3]), (48, colours[0], colours[1]))):
        for cy in ((24,) if k != 1 else (0, 48)):
            for i in range(-n+1, n):                    # stitches: each half of a diamond catches the light its own way
                w = 23*(1-abs(i)/n); y = cy+i*2
                if abs(i) % 5 == 4: continue
                s += f'<path d="M{cx-w:.1f} {y}H{cx-.8}" stroke="{c}" stroke-width="1.5"/>'
                x = cx+(i+n)*.96 if i < 0 else None
            for j in range(1, n):
                h = 23*(1-j/n); x = cx+j*2
                s += f'<path d="M{x} {cy-h:.1f}V{cy+h:.1f}" stroke="{d}" stroke-width="1.5"/>'
            s += f'<path d="M{cx-6} {cy}L{cx} {cy-6}L{cx+6} {cy}L{cx} {cy+6}z" fill="{colours[4]}"/><path d="M{cx-2.6} {cy}L{cx} {cy-2.6}L{cx+2.6} {cy}L{cx} {cy+2.6}z" fill="{c}"/>'
    write('phulkari', 48, s)


def inlay(ink, marble, red, green, gold, blue):
    """Maskeen: flowers of coloured stone set in white marble, as on the walls of the Darbar Sahib."""
    flower = lambda x, y, c, r: ''.join(f'<path d="M{x} {y}C{x-r*.5} {y-r*.5} {x-r*.45} {y-r} {x} {y-r*1.1}C{x+r*.45} {y-r} {x+r*.5} {y-r*.5} {x} {y}z" fill="{c}" stroke="{gold}" stroke-width=".8" transform="rotate({a} {x} {y})"/>' for a in range(0, 360, 60))+f'<circle cx="{x}" cy="{y}" r="{r*.24}" fill="{gold}"/>'
    leaf = lambda x, y, a, l=9: f'<path d="M0 0C{l*.3} {-l*.45} {l*.8} {-l*.4} {l} 0C{l*.8} {l*.3} {l*.3} {l*.35} 0 0z" fill="{green}" transform="translate({x} {y}) rotate({a})"/>'
    s = f'<rect width="120" height="48" fill="{marble}"/><path d="M0 3.5H120M0 44.5H120" stroke="{gold}" stroke-width="1.6"/>'
    s += f'<path d="M0 24C10 38 22 38 30 24S50 10 60 24S80 38 90 24S110 10 120 24" fill="none" stroke="{green}" stroke-width="1.8"/>'
    s += ''.join(leaf(*q) for q in ((9,33,200),(20,35,-40),(41,14,20),(52,15,150),(69,33,200),(80,35,-40),(101,14,20),(112,15,150),(36,17,-70,8),(96,17,-70,8)))
    s += flower(15, 18, red, 10.5)+flower(45, 31, blue, 9.5)+flower(75, 18, gold, 0)+flower(75, 18, red, 10.5)+flower(105, 31, blue, 9.5)
    write('inlay', 120, s)


def message(ink, light):
    """Sagan: the 1,679 bits sent from Arecibo towards the stars in 1974, laid on its side."""
    rows = (Path(__file__).parent/'arecibo.txt').read_text().split(); u = 48/25
    cells = ''.join(f'M{(r+1.5)*u:.2f} {(22-c+1)*u:.2f}h{u:.2f}v{u:.2f}h-{u:.2f}z' for r, row in enumerate(rows) for c, bit in enumerate(row) if bit == '1')
    write('message', 146, f'<rect width="146.1" height="48" fill="{ink}"/><path d="{cells}" fill="{light}"/>')


solids('#231a08', '#fffaea')
wycinanki('#152015', '#fbfdf0', '#a81f3d')
alpana('#fff7ec')
phulkari(['#c4452a', '#e07b2c', '#a51f4d', '#d64a6c', '#f0b93a'])
inlay('#101a3a', '#fbfbf4', '#a3262e', '#2f6b4a', '#c99a2e', '#2b4a9b')
message('#241018', '#fff8ea')


def rima(ink, light, colours):
    """Dante: terza rima as a braid. Each bead is a line of verse, each thread a rhyme, sounded three times."""
    s, step = '', 16
    for k in range(-1, 8):                              # rhyme k falls on lines 3k-2, 3k and 3k+2
        c, up = colours[k % 3], -1 if k % 2 else 1
        xs = [step*(3*k+d)+8 for d in (-2, 0, 2)]
        for a, b in zip(xs, xs[1:]):
            d = f'M{a} 24C{a+4} {24-up*22} {b-4} {24-up*22} {b} 24'
            s += f'<path d="{d}" stroke="{ink}" stroke-width="7.5"/><path d="{d}" stroke="{c}" stroke-width="4"/>'
    beads = ''
    for i in range(-2, 20):
        k = i//3 if i % 3 != 1 else i//3+1
        beads += f'<circle cx="{i*step+8}" cy="24" r="5.4" fill="{colours[k % 3]}" stroke="{ink}" stroke-width="2"/><circle cx="{i*step+8}" cy="24" r="1.7" fill="{light}"/>'
    write('rima', 288, f'<g fill="none" stroke-linecap="round">{s}</g>{beads}')


def knots(ink, light):
    """Leonardo: an endless plait, after the knots he drew by the sheet. Over, under, over."""
    n, w, amp = 3, 96, 15
    strands = [[(x, 24+amp*math.sin(2*math.pi*(x/w+i/n))) for x in range(-8, w+9, 2)] for i in range(n)]
    path = lambda p: 'M'+'L'.join(f'{x} {y:.1f}' for x, y in p)
    def rope(p): d = path(p); return f'<path d="{d}" stroke="{ink}" stroke-width="10.5"/><path d="{d}" stroke="{light}" stroke-width="6.6"/><path d="{d}" stroke="{ink}" stroke-width="1.1"/>'
    s = ''.join(rope(p) for p in strands)
    cross = []
    for i in range(n):
        for j in range(i+1, n):
            for a, b in zip(range(len(strands[i])-1), range(1, len(strands[i]))):
                if (strands[i][a][1]-strands[j][a][1])*(strands[i][b][1]-strands[j][b][1]) <= 0: cross.append((strands[i][a][0], i, j, a))
    for m, (x, i, j, a) in enumerate(sorted(cross)):    # at every crossing one strand is redrawn on top, turn about
        top = max(i, j, key=lambda q: strands[q][min(a+3, len(strands[q])-1)][1]) if round(x/(w/6)) % 2 else min(i, j, key=lambda q: strands[q][min(a+3, len(strands[q])-1)][1])
        s += rope(strands[top][max(0, a-4):a+6])
    dots = ''.join(f'<circle cx="{x}" cy="{y}" r="2" fill="{ink}"/>' for x in range(0, w+1, 16) for y in (3.5, 44.5))
    write('knots', w, f'<g fill="none">{s}</g>{dots}')


def campidoglio(ink, light):
    """Michelangelo: the net of curves he laid in the pavement of the Capitoline square."""
    s = f'<rect width="120" height="48" fill="{ink}"/>'
    for c in (-60, 0, 60, 120, 180):
        for r in (60, 47, 33, 18):
            s += f'<ellipse cx="{c}" cy="24" rx="{r}" ry="{r*.62:.1f}" fill="none" stroke="{light}" stroke-width="2.2"/>'
    s += ''.join(f'<path d="M{c} 11L{c+5} 24L{c} 37L{c-5} 24z" fill="{light}"/>' for c in (0, 60, 120))
    write('campidoglio', 120, s+f'<path d="M0 1.5H120M0 46.5H120" stroke="{light}" stroke-width="3"/>')


rima('#2b0d0a', '#fff6e6', ['#f3c64a', '#fff6e6', '#2f5f8f'])
knots('#6a2413', '#fffaf0')
campidoglio('#10262c', '#fbfaf3')


def tape(paper, ink, text='WE CAN ONLY SEE A SHORT DISTANCE AHEAD '):
    """Turing: punched teleprinter tape, five holes to a letter. It spells the last line of his paper of 1950."""
    code = '\0E\nA SIU\rDRJNFCKTZLWHYPQOBG\1MXV\2'; u = 11; s = f'<rect width="{len(text)*u}" height="48" fill="{ink}"/><path d="M0 3H{len(text)*u}V45H0z" fill="{paper}"/>'
    for i, ch in enumerate(text):
        x, v = i*u+u/2, code.index(ch); s += f'<circle cx="{x}" cy="27.6" r="1.5" fill="{ink}"/>'
        for b, y in enumerate((8.6, 15.4, 21.8, 33.4, 40)):
            if v >> b & 1: s += f'<circle cx="{x}" cy="{y}" r="2.9" fill="{ink}"/>'
    write('tape', len(text)*u, s)


def bridges(ink, light, water):
    """Euler: a river with seven bridges, and no way to cross each of them once."""
    s = f'<path d="M0 30H266V48H0z" fill="{water}"/>' + ''.join(f'<path d="M0 {y}' + 'q4.75 -3 9.5 0t9.5 0'*14 + f'" fill="none" stroke="{light}" stroke-width="1.3"/>' for y in (36, 41, 46))
    for k in range(7):
        x = k*38
        s += f'<path d="M{x} 40V20Q{x+19} 6 {x+38} 20V40H{x+33}Q{x+31} 25 {x+19} 24Q{x+7} 25 {x+5} 40z" fill="{light}" stroke="{ink}" stroke-width="2"/><path d="M{x} 15Q{x+19} 1 {x+38} 15" fill="none" stroke="{ink}" stroke-width="2.4"/>'
        s += ''.join(f'<path d="M{x+d} {15-(1-((d-19)/19)**2)*7:.1f}v5.5" stroke="{ink}" stroke-width="1.5"/>' for d in range(3, 38, 5))
        s += ''.join(f'<path d="M{x+19+math.sin(a)*13:.1f} {38-math.cos(a)*14:.1f}L{x+19+math.sin(a)*17:.1f} {38-math.cos(a)*20:.1f}" stroke="{ink}" stroke-width="1.2"/>' for a in (-.9, -.45, 0, .45, .9))
    write('bridges', 266, s)


def curves(ink, light, gold):
    """Laplace: the bell curve he explained, as an Empire frieze, and Napoleon's bees."""
    g = lambda x, m: 42-34*math.exp(-((x-m)/11)**2/2); s = f'<rect width="144" height="48" fill="{ink}"/>'
    for m in range(-24, 193, 24):
        s += '<path d="M'+'L'.join(f'{x} {g(x, m):.1f}' for x in range(m-36, m+37, 2))+f'" fill="none" stroke="{light}" stroke-width="2"/>'
    for m in range(0, 145, 48):
        s += f'<g transform="translate({m} 30)" fill="{gold}"><path d="M0-11C-3-11-3-7-2.500-6C-4-2-3 5 0 9C3 5 4-2 2.500-6C3-7 3-11 0-11z"/><path d="M-2.500-4C-8-4-9 3-7 8C-4 5-2.500 1-2-2zM2.500-4C8-4 9 3 7 8C4 5 2.500 1 2-2z"/></g>'
    write('curves', 144, s+f'<path d="M0 2.5H144M0 45H144" stroke="{light}" stroke-width="2"/>')


tape('#fffdf0', '#17191c')
bridges('#26133a', '#fffaf6', '#4d6fae')
curves('#11261a', '#fffbe9', '#e0b94a')
