// Two light clocks. Light has one speed for both, so the moving one has to tick more slowly.
{
  const plate = document.getElementById('clock'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  const L = 116, SPAN = 5.6;                           // height between mirrors; how many ticks at rest fit in the picture
  function draw() {
    const v = dial.value / 100, slow = 1 / Math.sqrt(1 - v * v), reach = 500;
    let s = '';
    const mirror = (x, y, w = 62) => `<path d="M${x - w / 2} ${y}H${x + w / 2}" stroke="var(--ink)" stroke-width="7"/>`;
    const title = (y, t, n) => `<text x="0" y="${y}" font-size="24">${t}</text><text x="600" y="${y}" font-size="24" text-anchor="end">${n}</text>`;
    // at rest: the light goes straight up and down, drawn beside its own ticks
    s += title(26, 'Standing still', `${SPAN.toFixed(1)} ticks`) + mirror(40, 50) + mirror(40, 50 + L) + `<path d="M40 ${54 + L - 8}V54" stroke="var(--rubric)" stroke-width="4"/>`;
    for (let i = 0; i <= SPAN * 2; i++) s += `<path d="M${110 + i * 40} ${50 + L}V${i % 2 ? 50 + L - 30 : 50}" stroke="var(--ink)" stroke-width="${i % 2 ? 2 : 6}"/>`;
    // moving: same light, same length of path in all, stretched along the slant
    const y0 = 262, total = SPAN * 2 * L, rise = L, run = L * v * slow, slant = L * slow, scale = Math.min(1, (reach + 60) / (total * v || 1));
    s += title(238, v ? `Passing at ${dial.value} per cent of the speed of light` : 'Not moving yet', `${(SPAN / slow).toFixed(1)} ticks`);
    let x = 34, up = true, left = total, d = `M${x} ${y0 + rise}`, ghosts = mirror(x, y0) + mirror(x, y0 + rise);
    while (left > .5) {
      const part = Math.min(1, left / slant); x += run * part * scale; const y = up ? y0 + rise * (1 - part) : y0 + rise * part;
      d += `L${x.toFixed(1)} ${y.toFixed(1)}`; left -= slant * part; up = !up;
      if (part === 1 && v > .12) ghosts += `<g opacity=".5">${mirror(x, y0, 40) + mirror(x, y0 + rise, 40)}</g>`;
    }
    s += ghosts + `<path d="${d}" fill="none" stroke="var(--rubric)" stroke-width="4" stroke-linejoin="round"/>`;
    // two faces, after one hour at rest
    const face = (cx, minutes, label) => {
      let f = `<circle cx="${cx}" cy="484" r="66" fill="var(--white)" stroke="var(--ink)" stroke-width="3"/><path d="M${cx} 484V424A60 60 0 ${minutes > 30 ? 1 : 0} 1 ${(cx + 60 * Math.sin(minutes * Math.PI / 30)).toFixed(2)} ${(484 - 60 * Math.cos(minutes * Math.PI / 30)).toFixed(2)}z" fill="var(--rubric)"/>`;
      for (let i = 0; i < 12; i++) f += `<path d="M${cx} 424V${i % 3 ? 432 : 440}" transform="rotate(${i * 30} ${cx} 484)" stroke="var(--ink)" stroke-width="4"/>`;
      return f + `<text x="${cx + 82}" y="480" font-size="34">${label}</text><text x="${cx + 82}" y="508" font-size="21">minutes</text>`;
    };
    s += face(68, 59.99, '60') + face(368, Math.min(59.99, 60 / slow), String(+(60 / slow).toFixed(1)));
    svg.innerHTML = s;
    say.textContent = v ? `While an hour passes for you, ${+(60 / slow).toFixed(1)} minutes pass on the moving clock.` : 'At rest the two clocks agree. Give the second one some speed.';
  }
  dial.addEventListener('input', draw);
  draw();
}
