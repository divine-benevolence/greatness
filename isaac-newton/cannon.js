// Newton's cannon: real gravity, no air, and a mountain much too tall.
{
  const plate = document.getElementById('cannon'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  const GM = 398600, EARTH = 6371, TOP = EARTH * 1.13, K = 158 / EARTH;                    // km and seconds; then km to drawing
  const round = Math.sqrt(GM / TOP), free = round * Math.SQRT2;

  function fly(v) {
    let x = 0, y = TOP, vx = v, vy = 0, turned = 0, was = Math.PI / 2; const dt = 6, path = [[x, y]];
    const pull = (x, y) => { const r = Math.hypot(x, y), a = -GM / r ** 3; return [a * x, a * y]; };
    for (let i = 0; i < 30000; i++) {
      let [ax, ay] = pull(x, y); vx += ax * dt / 2; vy += ay * dt / 2; x += vx * dt; y += vy * dt;
      [ax, ay] = pull(x, y); vx += ax * dt / 2; vy += ay * dt / 2;
      const a = Math.atan2(y, x); let d = was - a; if (d < -Math.PI) d += 2 * Math.PI; if (d > Math.PI) d -= 2 * Math.PI; turned += d; was = a;
      if (i % 6 === 0) path.push([x, y]);
      const r = Math.hypot(x, y);
      if (r < EARTH) { path.push([x, y]); return { path, land: turned * EARTH }; }
      if (turned >= 2 * Math.PI) { path.push([0, TOP]); return { path, hours: i * dt / 3600 }; }
      if (r > EARTH * 14) return { path, gone: true };
    }
    return { path };
  }
  const d = path => 'M' + path.map(([x, y]) => `${(x * K).toFixed(1)} ${(-y * K).toFixed(1)}`).join('L');

  let ground = '<circle r="158" fill="var(--white)" stroke="var(--ink)" stroke-width="3.5"/><clipPath id="globe"><circle r="156"/></clipPath><g clip-path="url(#globe)">';
  for (let i = -30; i < 31; i++) { const y = i * 5.4, w = Math.sqrt(Math.max(0, 158 ** 2 - y * y)); ground += `<path d="M${(w * .12 + 9 * Math.sin(i * 2.4)).toFixed(1)} ${y}Q${(w * .6).toFixed(1)} ${y + 8} ${w.toFixed(1)} ${y}" stroke="var(--ink)" stroke-width="${1.2 + (i + 30) * .04}" fill="none"/>`; }
  ground += '</g><path d="M-26 -155L-9 -174L-5 -178.5H5L10 -173L27 -155z" fill="var(--ink)"/><path d="M-4 -181L10 -184" stroke="var(--ink)" stroke-width="6"/>';
  const ghosts = [3, 4.5, 6, 7].map(v => `<path d="${d(fly(v).path)}" fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="2 7" stroke-linecap="round"/>`).join('');

  function draw() {
    const v = dial.value / 10, f = fly(v), end = f.path[f.path.length - 1];
    svg.innerHTML = ghosts + ground + `<path d="${d(f.path)}" fill="none" stroke="var(--rubric)" stroke-width="4.5" stroke-linejoin="round"/>` +
      (f.land ? `<circle cx="${end[0] * K}" cy="${-end[1] * K}" r="7" fill="var(--rubric)" stroke="var(--white)" stroke-width="2"/>` : '');
    const pace = `At ${v.toFixed(1)} kilometres a second `;
    say.textContent = f.land ? pace + `it comes down ${(Math.round(f.land / 10) * 10).toLocaleString('en-GB')} kilometres away.`
      : f.gone || v >= free ? pace + 'it leaves the Earth and never comes back.'
      : f.hours ? pace + `it falls right round the world and passes the cannon again ${f.hours < 3 ? Math.round(f.hours * 60) + ' minutes' : Math.round(f.hours) + ' hours'} later. It is in orbit.`
      : pace + 'it swings far out and will be days coming back.';
  }
  dial.addEventListener('input', draw);
  draw();
}
