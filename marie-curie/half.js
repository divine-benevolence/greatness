// Four hundred atoms of radium. Each goes in its own time; together they keep a perfect clock.
{
  const plate = document.getElementById('half'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  const HALF = 1600, N = 400; let seed = 1898; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  const ends = Array.from({ length: N }, (_, i) => -Math.log2((i + .5) / N) * HALF);        // when each atom goes, spread as the law says
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ends[i], ends[j]] = [ends[j], ends[i]]; }
  function draw() {
    const now = +dial.value; let left = 0, s = '';
    ends.forEach((end, i) => {
      const x = 16 + (i % 20) * 29.9, y = 16 + Math.floor(i / 20) * 29.9, alive = end > now, just = !alive && now - end < 120;
      if (alive) { left++; s += `<circle cx="${x}" cy="${y}" r="10.5" fill="var(--white)" stroke="var(--ink)" stroke-width="2.4"/>`; }
      else if (just) { for (let k = 0; k < 8; k++) s += `<path d="M${x} ${y - 5}V${y - 15}" transform="rotate(${k * 45} ${x} ${y})" stroke="var(--rubric)" stroke-width="2.6"/>`; s += `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--rubric)"/>`; }
      else s += `<circle cx="${x}" cy="${y}" r="4.5" fill="var(--ink)"/>`;
    });
    svg.innerHTML = s;
    const when = { 0: 'Four hundred atoms of radium. Let some time pass.', 1600: '1,600 years. Half are left.', 3200: '3,200 years. Half of a half are left.' }[now];
    say.textContent = when || `After ${now.toLocaleString('en-GB')} years, ${left} of the 400 are left. Nobody could have told you which.`;
  }
  dial.addEventListener('input', draw);
  draw();
}
