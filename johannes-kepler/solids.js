// Kepler's nest: each solid touches the sphere outside it with its corners and the one inside with its faces.
{
  const plate = document.getElementById('solids'), svg = plate.querySelector('svg'), [spin, near] = plate.querySelectorAll('input');
  const g = (1 + Math.sqrt(5)) / 2, pm = [-1, 1], box = pm.flatMap(x => pm.flatMap(y => pm.map(z => [x, y, z])));
  const SHAPES = [
    { corners: box, inside: 1 / Math.sqrt(3) },
    { corners: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], inside: 1 / 3 },
    { corners: box.concat(pm.flatMap(a => pm.flatMap(b => [[0, a / g, b * g], [a / g, b * g, 0], [a * g, 0, b / g]]))), inside: .7947 },
    { corners: pm.flatMap(a => pm.flatMap(b => [[0, a, b * g], [a, b * g, 0], [a * g, 0, b]])), inside: .7947 },
    { corners: pm.flatMap(a => [[a, 0, 0], [0, a, 0], [0, 0, a]]), inside: 1 / Math.sqrt(3) }];
  let R = 1;
  for (const s of SHAPES) {
    const l = Math.hypot(...s.corners[0]); s.R = R; s.pts = s.corners.map(c => c.map(v => v / l * R)); s.edges = [];
    const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); let least = 9;
    s.pts.forEach((a, i) => s.pts.slice(i + 1).forEach(b => { least = Math.min(least, d(a, b)); }));
    s.pts.forEach((a, i) => s.pts.slice(i + 1).forEach(b => { if (d(a, b) < least * 1.01) s.edges.push([a, b]); }));
    R *= s.inside;
  }
  function draw() {
    const a = spin.value * Math.PI / 180, b = .42, zoom = 282 * Math.exp(near.value / 100 * Math.log(.96 / SHAPES[3].R));
    const at = ([x, y, z]) => { const X = x * Math.cos(a) + z * Math.sin(a), Z = -x * Math.sin(a) + z * Math.cos(a); return [X * zoom, (y * Math.cos(b) - Z * Math.sin(b)) * zoom, y * Math.sin(b) + Z * Math.cos(b)]; };
    const ball = r => { if (r > 720) return ''; let s = `<circle r="${r}" fill="none" stroke="var(--white)" stroke-width="2.2"/>`;
      for (let k = -2; k < 3; k++) { const y = r * k / 3, w = Math.sqrt(r * r - y * y); s += `<path d="M${-w * Math.cos(.2)} ${y * Math.cos(b)}A${w} ${w * Math.sin(b)} 0 0 0 ${w * Math.cos(.2)} ${y * Math.cos(b)}" fill="none" stroke="var(--white)" stroke-width="1" opacity=".75"/>`; } return s; };
    let s = '<clipPath id="nest"><rect x="-300" y="-300" width="600" height="600"/></clipPath><g clip-path="url(#nest)">' + ball(zoom);
    SHAPES.forEach((shape, i) => {
      const lines = shape.edges.map(e => e.map(at)).sort((p, q) => p[0][2] + p[1][2] - q[0][2] - q[1][2]);
      for (const [p, q] of lines) { const front = (p[2] + q[2]) / shape.R > -.05; s += `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}" stroke="var(--${i % 2 ? 'rubric' : 'ink'})" stroke-width="${(front ? 5 : 1.6) * Math.min(1, .45 + shape.R * zoom / 260)}" stroke-linecap="round"/>`; }
      s += ball(zoom * shape.R * shape.inside);
    });
    svg.innerHTML = s + `<circle r="${Math.max(3, zoom * .012)}" fill="var(--rubric)"/></g>`;
  }
  spin.addEventListener('input', draw); near.addEventListener('input', draw);
  draw();
}
