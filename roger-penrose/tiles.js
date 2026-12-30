// A floor of Penrose's rhombs, and a tracing of the same floor that you can slide across it.
{
  const plate = document.getElementById('tiles'), canvas = plate.querySelector('canvas'), say = plate.querySelector('output');
  const css = getComputedStyle(document.documentElement), colour = n => css.getPropertyValue(n).trim();
  const PHI = (1 + Math.sqrt(5)) / 2, SIZE = 620, SIDE = 40;

  // Start from a wheel of ten triangles and divide each one, again and again.
  let tris = [], unit = SIDE * PHI ** 8;
  for (let i = 0; i < 10; i++) {
    const p = a => [Math.cos(a * Math.PI / 10) * unit, Math.sin(a * Math.PI / 10) * unit], b = p(2 * i - 1), c = p(2 * i + 1);
    tris.push(i % 2 ? [0, [0, 0], c, b] : [0, [0, 0], b, c]);
  }
  const mix = (a, b) => [a[0] + (b[0] - a[0]) / PHI, a[1] + (b[1] - a[1]) / PHI], REACH = 1050;
  for (let n = 0; n < 8; n++) {
    unit /= PHI;
    tris = tris.flatMap(([t, a, b, c]) => {
      if (!t) { const p = mix(a, b); return [[0, c, p, b], [1, p, c, a]]; }
      const q = mix(b, a), r = mix(b, c); return [[1, r, c, a], [1, q, r, b], [0, r, q, a]];
    }).filter(t => Math.hypot(...t[1]) < REACH + unit * 2);
  }
  // Two triangles, back to back, make a rhomb. Its centre is its name.
  const rhombs = new Map(), name = (x, y) => Math.round(x / 3) + ',' + Math.round(y / 3), corners = new Map();
  for (const [t, a, b, c] of tris) {
    const m = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], k = name(...m);
    if (!rhombs.has(k)) rhombs.set(k, { t, m, p: [a, b, [b[0] + c[0] - a[0], b[1] + c[1] - a[1]], c], turn: Math.round(((Math.atan2(c[1] - b[1], c[0] - b[0]) * 180 / Math.PI) % 180 + 180) % 180) % 180 });
    for (const v of [a, b, c]) corners.set(name(...v), v);
  }
  const floor = [...rhombs.values()], points = [[0, 0], ...[...corners.values()].filter(p => Math.hypot(...p) < 430 && Math.hypot(...p) > 1)];
  function find(x, y) {                                // a rhomb centred here, allowing for rounding
    for (const dx of [0, 1.5, -1.5]) for (const dy of [0, 1.5, -1.5]) { const r = rhombs.get(name(x + dx, y + dy)); if (r && Math.hypot(r.m[0] - x, r.m[1] - y) < .6) return r; }
  }

  const twin = (r, by) => { const o = find(r.m[0] - by[0], r.m[1] - by[1]); return o && o.t === r.t && Math.abs(o.turn - r.turn) % 178 < 2; };
  // Some moves bring whole neighbourhoods into step. Rank them all by trying each on the middle of the floor.
  const middle = floor.filter(r => Math.hypot(...r.m) < 230), good = points.filter(p => Math.hypot(...p) > SIDE)
    .map(p => [middle.filter(r => twin(r, p)).length, p]).sort((a, b) => b[0] - a[0]).slice(0, 30).map(v => v[1]);

  const g = canvas.getContext('2d'); let shift = [0, 0], settled = true, ratio = 0;
  const trace = r => { g.moveTo(...r.p[0]); for (const q of r.p.slice(1)) g.lineTo(...q); g.closePath(); };
  function draw() {
    const need = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)) || SIZE;
    if (need !== ratio) { ratio = need; canvas.width = canvas.height = need; }
    g.setTransform(need / SIZE, 0, 0, need / SIZE, need / 2, need / 2);
    g.lineJoin = 'round';
    const h = SIZE / 2 + SIDE, near = floor.filter(r => Math.abs(r.m[0]) < h && Math.abs(r.m[1]) < h);
    const same = settled ? near.filter(r => twin(r, shift)) : [];
    for (const [set, fat, thin] of [[near, colour('--field'), '#4c93c0'], [same, colour('--sun'), '#e0a81f']])
      for (const t of [0, 1]) { g.beginPath(); set.filter(r => r.t === t).forEach(trace); g.fillStyle = t ? fat : thin; g.fill(); }
    g.beginPath(); near.forEach(trace); g.strokeStyle = colour('--ink'); g.lineWidth = 2.6; g.stroke();
    g.beginPath();
    for (const r of floor) if (Math.abs(r.m[0] + shift[0]) < h && Math.abs(r.m[1] + shift[1]) < h) trace({ p: r.p.map(q => [q[0] + shift[0], q[1] + shift[1]]) });
    g.strokeStyle = colour('--white'); g.lineWidth = settled ? 1.7 : 2; g.stroke();
    g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = colour('--ink'); g.lineWidth = need / 100; g.strokeRect(0, 0, need, need);
    if (settled) {
      const away = Math.hypot(...shift) / SIDE, pc = Math.min(99, Math.round(100 * same.length / near.length));
      say.textContent = away < .1 ? 'The tracing lies exactly over the floor. Slide it anywhere else.'
        : `Moved ${away.toFixed(1)} tiles. Here ${pc} in every 100 agree. No move makes them all agree.`;
    }
  }
  function settle() {                                  // drop the tracing corner to corner
    shift = points.reduce((a, b) => Math.hypot(b[0] - shift[0], b[1] - shift[1]) < Math.hypot(a[0] - shift[0], a[1] - shift[1]) ? b : a);
    settled = true; draw();
  }
  let hold = null;
  canvas.addEventListener('pointerdown', e => { hold = [e.clientX, e.clientY, ...shift]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!hold) return;
    const k = SIZE / canvas.clientWidth; shift = [hold[2] + (e.clientX - hold[0]) * k, hold[3] + (e.clientY - hold[1]) * k];
    const far = Math.hypot(...shift); if (far > 420) shift = shift.map(v => v * 420 / far);
    settled = false; draw();
  });
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { if (hold) { hold = null; settle(); } });
  canvas.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault(); shift = shift.map((v, i) => v + d[i] * SIDE * .9); settle();
  });
  plate.querySelector('.tools').addEventListener('click', e => {
    if (e.target.dataset.do === 'slide') { const was = shift; do shift = good[Math.floor(Math.random() * good.length)]; while (shift === was); settle(); }
    if (e.target.dataset.do === 'home') { shift = [0, 0]; settle(); }
  });
  new ResizeObserver(draw).observe(canvas);
  shift = good[0]; settle();
}
