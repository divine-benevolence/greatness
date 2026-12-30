// Three planets, first as bare rock in the same sunlight, then with the air they really have.
{
  const plate = document.getElementById('air'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  const PLANETS = [['Venus', -44, 464, 'ninety times ours'], ['Earth', -18, 15, 'just enough'], ['Mars', -63, -60, 'almost none']];
  const y = t => 418 - (t + 80) * .69;
  function draw() {
    const k = dial.value / 100; let s = '';
    for (const [t, name] of [[327, 'lead melts'], [100, 'water boils'], [0, 'water freezes']]) s += `<path d="M44 ${y(t)}H600" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="2 7" stroke-linecap="round"/><text x="600" y="${y(t) - 8}" font-size="19" font-style="italic" text-anchor="end">${name}</text>`;
    PLANETS.forEach(([name, bare, real, air], i) => {
      const x = 74 + i * 172, t = bare + (real - bare) * k, top = y(t);
      s += `<path d="M${x - 15} 418V44a15 15 0 0 1 30 0V418a31 31 0 1 1-30 0z" fill="var(--white)" stroke="var(--ink)" stroke-width="4"/><circle cx="${x}" cy="445" r="22" fill="#b3301c"/><path d="M${x} 440V${top}" stroke="#b3301c" stroke-width="13"/>`;
      for (let d = -50; d <= 500; d += 50) s += `<path d="M${x - 13} ${y(d)}h${d > 460 ? 0 : d % 100 ? 7 : 12}" stroke="var(--ink)" stroke-width="2"/>`;
      s += `<path d="M${x + 20} ${top}l12-7v14z" fill="var(--ink)"/><text x="${x + 38}" y="${top + 9}" font-size="29" style="paint-order:stroke" stroke="var(--field)" stroke-width="7">${t < -.5 ? '−' : ''}${Math.abs(Math.round(t))}°</text>`;
      s += `<text x="${x - 30}" y="512" font-size="27">${name}</text><text x="${x - 30}" y="538" font-size="18.5" font-style="italic">${air}</text>`;
    });
    svg.innerHTML = s;
    say.textContent = k === 0 ? 'Bare rock, in Celsius. Venus would be colder than the Earth, because its bright clouds throw most of the sunlight back.' : k === 1 ? 'As they are, in Celsius. Our own blanket is worth about 33 degrees. Without it the seas would freeze.' : 'Average temperature of the ground, in Celsius.';
  }
  dial.addEventListener('input', draw);
  draw();
}
