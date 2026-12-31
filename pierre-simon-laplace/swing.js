// Jupiter and Saturn, at their true periods. They meet every 19.86 years, each time about 243 degrees further on.
{
  const plate = document.getElementById('swing'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  const PJ = 11.862, PS = 29.457, MEET = 1 / (1 / PJ - 1 / PS), LONG = 1 / (5 / PS - 2 / PJ), X = 300, Y = 226, RJ = 114, RS = 209, on = (r, t) => [X + r * Math.cos(-t), Y + r * Math.sin(-t)], p2 = q => q.map(v => v.toFixed(1)).join(' ');
  const globe = (q, r, ring) => `<g transform="translate(${p2(q)})"><circle r="${r}" fill="var(--white)" stroke="var(--ink)" stroke-width="3"/>` + [-.5, -.15, .2, .55].map((k, i) => `<path d="M${-r * Math.sqrt(1 - k * k)} ${k * r}H${r * Math.sqrt(1 - k * k)}" stroke="var(--ink)" stroke-width="${1.4 + (i % 2) * 1.8}"/>`).join('') + (ring ? `<path d="M${-r * .9} ${r * .1}A${r * 1.9} ${r * .55} -18 1 0 ${r * .9} ${-r * .2}" fill="none" stroke="var(--ink)" stroke-width="4"/>` : '') + '</g>';
  function draw() {
    const y = dial.value / 10, n = Math.floor(y / MEET); let s = `<circle cx="${X}" cy="${Y}" r="${RS}" fill="none" stroke="var(--ink)" stroke-width="2.5"/><circle cx="${X}" cy="${Y}" r="${RJ}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`;
    for (let k = Math.max(0, n - 40); k <= n; k++) { const t = k * MEET / PS * 2 * Math.PI, old = n - k; if (k < n) { const t2 = (k + 1) * MEET / PS * 2 * Math.PI; s += `<path d="M${p2(on(RS, t))}L${p2(on(RS, t2))}" stroke="var(--${old < 4 ? 'rubric' : 'ink'})" stroke-width="${old < 4 ? 3.5 : 1}" opacity="${old < 4 ? 1 : Math.max(.12, .75 - old / 50)}"/>`; } s += `<circle cx="${on(RS, t)[0]}" cy="${on(RS, t)[1]}" r="${old < 3 ? 6 : 3}" fill="var(--${old < 3 ? 'rubric' : 'ink'})"/>`; }
    for (let k = 0; k < 24; k++) s += `<path d="M${X} ${Y - 25}v${k % 2 ? -9 : -16}" transform="rotate(${k * 15} ${X} ${Y})" stroke="var(--ink)" stroke-width="3"/>`;
    s += `<circle cx="${X}" cy="${Y}" r="20" fill="#e0b94a" stroke="var(--ink)" stroke-width="3"/>` + globe(on(RJ, y / PJ * 2 * Math.PI), 19) + globe(on(RS, y / PS * 2 * Math.PI), 15, true);
    const at = v => 20 + v / 900 * 560, base = 545, lag = v => Math.sin(v / LONG * 2 * Math.PI) * 46; s += `<path d="M20 ${base}H580" stroke="var(--ink)" stroke-width="1.5"/>`;
    const wave = (k, to) => { let d = ''; for (let v = 0; v <= to; v += 6) d += `${v ? 'L' : 'M'}${at(v).toFixed(1)} ${(base + k * lag(v)).toFixed(1)}`; return d; };
    s += `<path d="${wave(1, 900)}" fill="none" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="3 5"/><path d="${wave(1, y)}" fill="none" stroke="var(--rubric)" stroke-width="5"/><path d="${wave(-.41, y)}" fill="none" stroke="var(--ink)" stroke-width="3.5"/><circle cx="${at(y)}" cy="${base + lag(y)}" r="7" fill="var(--rubric)" stroke="var(--white)" stroke-width="2"/>`;
    s += `<g font-size="18" font-style="italic"><text x="20" y="484">ahead of the tables</text><text x="20" y="608">behind</text><text x="580" y="484" text-anchor="end" style="fill:var(--rubric)">Saturn</text><text x="580" y="608" text-anchor="end">Jupiter</text></g>`;
    svg.innerHTML = s; const v = Math.round(y);
    say.textContent = v < 20 ? 'Jupiter and Saturn set out together. Move the years on, and mark where they meet.' : v < 430 ? `${v} years, ${n} meetings. They fall in three places that hardly move. Saturn is running late, and it looks as if it always will.` : v < 860 ? `${v} years. The three places have crept round, the tugs now pull the other way, and Saturn is running early.` : `${v} years. Everything is back where it began. Nobody reached in.`;
  }
  dial.addEventListener('input', draw);
  draw();
}
