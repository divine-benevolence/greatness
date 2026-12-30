// A coil and its lightning. Each bolt wanders, splits and thins, and no two are the same.
{
  const plate = document.getElementById('bolt'), svg = plate.querySelector('svg');
  let coil = '';
  for (let i = 0; i < 40; i++) coil += `<path d="M262 ${330 + i * 6}Q300 ${340 + i * 6} 338 ${330 + i * 6}" fill="none" stroke="var(--ink)" stroke-width="${(2.4 + 1.6 * Math.sin(i / 6)).toFixed(1)}"/>`;
  for (let i = 0; i < 7; i++) coil += `<path d="M${196 - i * 9} ${548 + i * 9}Q300 ${584 + i * 11} ${404 + i * 9} ${548 + i * 9}" fill="none" stroke="var(--ink)" stroke-width="6"/>`;
  coil += '<path d="M262 330V572M338 330V572" stroke="var(--ink)" stroke-width="3"/><ellipse cx="300" cy="306" rx="96" ry="29" fill="var(--ink)"/>';
  for (let i = 0; i < 9; i++) coil += `<path d="M${214 + i * 3} ${298 - i}Q${250 + i * 4} ${284 - i * .6} ${296 + i * 3} ${282 + i * .4}" fill="none" stroke="var(--white)" stroke-width="1.5" opacity="${1 - i * .1}"/>`;
  coil += '<ellipse cx="300" cy="311" rx="40" ry="8" fill="var(--field)"/>';

  function bolt(x, y, angle, power, out) {
    const pts = [[x, y]]; let a = angle;
    while (power > .5) {
      a += (Math.random() - .5) * 1.25; a += (angle - a) * .22;
      const step = 7 + Math.random() * 13; x += Math.cos(a) * step; y += Math.sin(a) * step;
      if (x < 8 || x > 592 || y < 8 || y > 560) break;
      pts.push([x, y]);
      if (Math.random() < .2 && power > 1.1) bolt(x, y, a + (Math.random() < .5 ? -1 : 1) * (.45 + Math.random() * .6), power * (.35 + Math.random() * .3), out);
      power *= .955;
    }
    out.push([pts, power]);
    return pts;
  }
  function strike() {
    const all = [];
    for (let i = 0; i < 8; i++) { const t = Math.PI + (i + .2 + Math.random() * .6) / 8 * Math.PI; all.push([bolt(300 + 94 * Math.cos(t), 304 + 27 * Math.sin(t), t, 2.6 + Math.random() * 2.6, all), 5]); }
    const d = p => 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L');
    const layer = (colour, extra) => all.filter(b => b[0].length > 1).map(([p, w]) => `<path d="${d(p)}" fill="none" stroke="${colour}" stroke-width="${((w > 4 ? 3.6 : 1.5) + extra).toFixed(1)}" stroke-linejoin="bevel"/>`).join('');
    svg.innerHTML = layer('var(--ink)', 3.4) + layer('var(--white)', 0) + coil;
  }
  plate.querySelector('button').addEventListener('click', strike);
  strike();
}
