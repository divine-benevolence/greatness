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
    (OUT/'flowers.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="96" height="48" viewBox="0 0 96 48">{"".join(unit)}{dots}</svg>\n')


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
