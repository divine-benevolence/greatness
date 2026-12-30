// A heavy mass in front of the sky. Light from every point is bent by the law of general relativity:
// what we see at distance t from the mass really lies at t - E*E/t, where E is the size of the Einstein ring.
{
  const canvas = document.querySelector('#lens canvas'), g = canvas.getContext('2d'), N = 620, RING = 92;
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = Array.from({ length: 210 }, () => [rnd() * 900 - 140, rnd() * 900 - 140, rnd() ** 4 * 4.6 + 1.1]);
  const galaxy = [330, 300]; let mass = [352, 284];

  function image(sx, sy) {                              // both places a distant point appears
    const dx = sx - mass[0], dy = sy - mass[1], b = Math.hypot(dx, dy) || .01, q = Math.sqrt(b * b + 4 * RING * RING);
    return [(b + q) / 2, (b - q) / 2].map(t => { const stretch = t / b; return [mass[0] + dx * stretch, mass[1] + dy * stretch, t]; });
  }
  function draw() {
    const need = Math.round((canvas.clientWidth || N) * Math.min(2, devicePixelRatio)), k = need / N;
    if (canvas.width !== need) canvas.width = canvas.height = need;
    g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#16181a'; g.fillRect(0, 0, N, N);
    // a sheet of graph paper behind everything, to show the bending
    g.strokeStyle = 'rgba(185,189,187,.34)'; g.lineWidth = 1;
    for (let a = -300; a <= 920; a += 31) for (const flat of [0, 1]) for (const side of [0, 1]) {
      g.beginPath(); let q = null; for (let b = -300; b <= 920; b += 4) { const p = image(flat ? b : a, flat ? a : b)[side]; g[q && Math.hypot(p[0] - q[0], p[1] - q[1]) < 22 ? 'lineTo' : 'moveTo'](p[0], p[1]); q = p; } g.stroke();
    }
    // the galaxy, as rings of light around its centre; close to the mass each ring is drawn out into an arc
    for (let r = 30; r >= 2; r -= 2) for (const side of [0, 1]) {
      let q = null; g.beginPath(); for (let a = 0; a <= 360; a++) { const t = a * Math.PI / 180, p = image(galaxy[0] + r * Math.cos(t), galaxy[1] + r * .8 * Math.sin(t))[side]; g[q && Math.hypot(p[0] - q[0], p[1] - q[1]) < 26 ? 'lineTo' : 'moveTo'](p[0], p[1]); q = p; }
      g.strokeStyle = r < 9 ? '#fff' : `rgba(213,43,30,${1 - r / 46})`; g.lineWidth = 2.1; g.stroke();
    }
    g.fillStyle = '#fff';
    for (const [x, y, r] of stars) for (const [px, py, t] of image(x, y)) {
      const gain = 1 / Math.abs(1 - (RING / t) ** 4), size = r * Math.min(2.4, Math.sqrt(gain)); if (size < .35) continue;
      g.beginPath(); g.arc(px, py, size, 0, 7); g.fill();
    }
    g.beginPath(); g.arc(...mass, 24, 0, 7); g.fillStyle = '#000'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.5; g.stroke();
  }
  const clamp = () => { mass = mass.map(v => Math.max(20, Math.min(N - 20, v))); draw(); };
  let hold = null; const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * N / r.width, (e.clientY - r.top) * N / r.height]; };
  canvas.addEventListener('pointerdown', e => { const p = at(e); hold = [p[0] - mass[0], p[1] - mass[1]]; if (Math.hypot(...hold) > 60) { hold = [0, 0]; mass = p; clamp(); } canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (hold) { const p = at(e); mass = [p[0] - hold[0], p[1] - hold[1]]; clamp(); } });
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { hold = null; });
  canvas.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); mass = [mass[0] + d[0] * 12, mass[1] + d[1] * 12]; clamp(); } });
  new ResizeObserver(draw).observe(canvas);
  draw();
}
