// The first two laws: an ellipse with the Sun at one focus, and twelve slices of equal time and equal area.
{
  const plate = document.getElementById('ellipse'), svg = plate.querySelector('svg'), [time, squash] = plate.querySelectorAll('input'), say = plate.querySelector('output');
  const A = 278;
  const swing = (M, e) => { let E = M + e * Math.sin(M); for (let i = 0; i < 40; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; };
  function draw() {
    const e = squash.value / 100, b = A * Math.sqrt(1 - e * e), sun = A * e, turn = 2 * Math.PI;
    const at = E => [A * Math.cos(E), b * Math.sin(E)], slice = (m0, m1) => {
      let d = `M${sun} 0`; for (let i = 0; i <= 24; i++) d += 'L' + at(swing(m0 + (m1 - m0) * i / 24, e)).map(v => v.toFixed(1)).join(' '); return d + 'z'; };
    let s = '';
    for (let i = 0; i < 12; i++) s += `<path d="${slice(i * turn / 12, (i + 1) * turn / 12)}" fill="${i % 2 ? 'var(--white)' : 'none'}" fill-opacity=".6" stroke="var(--ink)" stroke-width="1.4"/>`;
    const M = time.value / 1200 * turn;
    s += `<path d="${slice(M - turn / 12, M)}" fill="var(--rubric)"/>` + `<ellipse rx="${A}" ry="${b}" fill="none" stroke="var(--ink)" stroke-width="5"/>`;
    for (let i = 0; i < 24; i++) s += `<path d="M${sun} -17V-${i % 2 ? 24 : 31}" transform="rotate(${i * 15} ${sun} 0)" stroke="var(--ink)" stroke-width="2.4"/>`;
    s += `<circle cx="${sun}" r="14" fill="var(--white)" stroke="var(--ink)" stroke-width="3.5"/>`;
    const [x, y] = at(swing(M, e));
    svg.innerHTML = s + `<circle cx="${x}" cy="${y}" r="12" fill="var(--rubric)" stroke="var(--white)" stroke-width="3"/>`;
    const month = Math.min(12, Math.floor(time.value / 100) + 1);
    say.textContent = e < .02 ? 'With no stretch it is a circle, and the pace never changes.'
      : `Month ${month}. The red slice is one month’s sweep, and it always has the same area. ${e > .3 ? 'The real orbit of Mars is much less stretched than this.' : e > .07 && e < .12 ? 'This is about how far Mars differs from a circle.' : ''}`;
  }
  time.addEventListener('input', draw); squash.addEventListener('input', draw);
  draw();
}
