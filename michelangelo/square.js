// The Capitoline pavement: curves leaving twelve points of a star, half turning one way and half the other.
{
  const plate = document.getElementById('square'), svg = plate.querySelector('svg'), dial = plate.querySelector('input');
  const A = 288, B = 224, INNER = .2, SWEEP = Math.PI * 2 / 3;
  const at = (t, k, way) => { const r = INNER + (1 - INNER) * t, a = k * Math.PI / 6 + way * SWEEP * Math.pow(t, .86) * .75; return [A * r * Math.sin(a), -B * r * Math.cos(a)]; };
  let base = `<ellipse rx="${A}" ry="${B}" fill="var(--ink)"/>`;
  for (let k = 0; k < 90; k++) { const y = -B + k * 5, w = A * Math.sqrt(Math.max(0, 1 - (y / B) ** 2)); base += `<path d="M${-w} ${y}H${w}" stroke="var(--field)" stroke-width=".8" opacity=".35"/>`; }
  function draw() {
    const v = dial.value / 100, n = 44; let s = base;
    for (const way of [1, -1]) for (let k = 0; k < 12; k++) { let d = ''; for (let i = 0; i <= n * v; i++) d += `${i ? 'L' : 'M'}${at(i / n, k, way).map(q => q.toFixed(1)).join(' ')}`; s += `<path d="${d}" fill="none" stroke="var(--white)" stroke-width="7" stroke-linejoin="round"/>`; }
    let star = ''; for (let k = 0; k < 24; k++) { const r = k % 2 ? INNER * .56 : INNER * 1.02, a = k * Math.PI / 12; star += `${k ? 'L' : 'M'}${(A * r * Math.sin(a)).toFixed(1)} ${(-B * r * Math.cos(a)).toFixed(1)}`; }
    s += `<path d="${star}z" fill="var(--white)"/><ellipse rx="${A * .092}" ry="${B * .092}" fill="var(--rubric)" stroke="var(--ink)" stroke-width="3"/><path d="M-13 9c0-8 2-12 7-13l-1-8l6-6l3 5l7 1c4 3 4 9 3 21" fill="none" stroke="var(--white)" stroke-width="2.600" stroke-linecap="round"/>`;
    svg.innerHTML = s + `<ellipse rx="${A}" ry="${B}" fill="none" stroke="var(--white)" stroke-width="9"/><ellipse rx="${A + 6}" ry="${B + 6}" fill="none" stroke="var(--ink)" stroke-width="3.500"/>`;
  }
  dial.addEventListener('input', draw);
  draw();
}
