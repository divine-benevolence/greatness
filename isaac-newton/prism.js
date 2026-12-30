// A beam of sunlight and a glass prism. Every colour is traced by Snell's law, edge by edge.
{
  const plate = document.getElementById('prism'), svg = plate.querySelector('svg'), dial = plate.querySelector('input');
  const COLOURS = ['#e0342f', '#ee7b28', '#f3cc2f', '#4fae55', '#3f93d6', '#4b55c4', '#8a4db5'];
  const CX = 250, CY = 318, R = 118;
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0], dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const unit = v => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l]; };

  function trace(from, dir, glass, n) {
    const path = [from]; let p = from, d = dir, inside = false;
    for (let step = 0; step < 6; step++) {
      let best = null;
      glass.forEach((a, i) => {
        const b = glass[(i + 1) % 3], e = [b[0] - a[0], b[1] - a[1]], k = cross(d, e);
        if (Math.abs(k) < 1e-9) return;
        const ap = [a[0] - p[0], a[1] - p[1]], t = cross(ap, e) / k, u = cross(ap, d) / k;
        if (t > 1e-6 && u >= 0 && u <= 1 && (!best || t < best.t)) best = { t, e };
      });
      if (!best) break;
      p = [p[0] + d[0] * best.t, p[1] + d[1] * best.t]; path.push(p);
      let m = unit([best.e[1], -best.e[0]]); if (dot(m, d) > 0) m = [-m[0], -m[1]];
      const ratio = inside ? n : 1 / n, c = -dot(m, d), s2 = ratio * ratio * (1 - c * c);
      if (s2 > 1) d = [d[0] + 2 * c * m[0], d[1] + 2 * c * m[1]];                         // too shallow to get out: reflected
      else { const q = ratio * c - Math.sqrt(1 - s2); d = [ratio * d[0] + q * m[0], ratio * d[1] + q * m[1]]; inside = !inside; }
    }
    path.push([p[0] + d[0] * 900, p[1] + d[1] * 900]);
    return path;
  }

  function draw() {
    const turn = (dial.value - 50) * .62 * Math.PI / 180;
    const glass = [-90, 30, 150].map(a => a * Math.PI / 180 + turn).map(a => [CX + R * Math.cos(a), CY + R * Math.sin(a)]);
    const beam = [20, 372], aim = unit([CX - 44 - beam[0], CY + 12 - beam[1]]);
    const line = (pts, c, w, o = 1) => `<path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" stroke-linejoin="round"/>`;
    let s = '<rect width="600" height="600" fill="var(--ink)"/><clipPath id="room"><rect x="20" y="12" width="566" height="576"/></clipPath><g clip-path="url(#room)">';
    for (let y = 18; y < 588; y += 7) s += `<path d="M24 ${y}H586" stroke="var(--field)" stroke-width="${(.5 + .5 * Math.abs(y - 300) / 300).toFixed(2)}" opacity=".22"/>`;
    const rays = COLOURS.map((c, i) => trace(beam, aim, glass, 1.54 + i * .017));
    rays.forEach((r, i) => { s += line(r.slice(1), COLOURS[i], 6.5, .95); });
    s += line(rays[3].slice(0, 2), 'var(--white)', 8);
    s += `<path d="M${glass.map(p => p.join(' ')).join('L')}z" fill="var(--white)" fill-opacity=".13" stroke="var(--white)" stroke-width="3.5" stroke-linejoin="round"/>`;
    const [a, b] = glass; for (let k = 1; k < 9; k++) { const t = k / 9; s += `<path d="M${a[0] + (b[0] - a[0]) * t} ${a[1] + (b[1] - a[1]) * t}l${(CX - (a[0] + (b[0] - a[0]) * t)) * .16} ${(CY - (a[1] + (b[1] - a[1]) * t)) * .16}" stroke="var(--white)" stroke-width="1.6"/>`; }
    s += `</g><path d="M14 0V358M14 386V600" stroke="var(--field)" stroke-width="13"/><path d="M${beam[0] - 20 * aim[0] / aim[0]} ${beam[1] - 20 * aim[1] / aim[0]}L${beam[0] + 8} ${beam[1] + 8 * aim[1] / aim[0]}" stroke="var(--white)" stroke-width="8"/>`;
    s += '<text x="42" y="46" font-size="22" font-style="italic" style="fill:var(--white)">the shutter</text>';
    svg.innerHTML = s;
  }
  dial.addEventListener('input', draw);
  draw();
}
