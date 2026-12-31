// The pit, ledge by ledge.
{
  const plate = document.getElementById('hell'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  const PLACES = [['The gate', '“Lasciate ogne speranza, voi ch’intrate.” Abandon all hope, you who enter.'], ['First circle, Limbo', 'No pain here, only longing. Homer, Aristotle, Saladin, and Virgil himself, who were good and born in the wrong place.'],
    ['Second circle, the lustful', 'A wind that never drops. Francesca and Paolo go by in it, holding on to each other.'], ['Third circle, the greedy for food', 'Cold, filthy rain, for ever, and a three-headed dog.'], ['Fourth circle, misers and spenders', 'Two crowds roll boulders at each other and shout: why hoard? why waste?'],
    ['Fifth circle, the angry', 'They fight in the mud of the Styx. The sullen lie under it, and their sighs come up as bubbles.'], ['Sixth circle, the heretics', 'A city of open tombs, each with a fire inside.'], ['Seventh circle, the violent', 'A river of boiling blood. A wood in which the trees are people. Sand under a rain of fire.'],
    ['Eighth circle, the frauds', 'Ten ditches of them: flatterers, thieves, popes planted head down, and Ulysses inside a flame.'], ['Ninth circle, the traitors', 'Not fire but ice. In the middle, up to his chest, Satan weeps with six eyes. This is the centre of the Earth.']];
  const X = 300, top = i => 62 + i * 54, wide = i => 276 - i * 29 - (i > 6 ? 8 : 0), FLAT = .17;
  const arc = (r, y, from, to, w, c, o = 1) => { let d = ''; for (let k = 0; k <= 40; k++) { const a = from + (to - from) * k / 40; d += `${k ? 'L' : 'M'}${(X + r * Math.cos(a)).toFixed(1)} ${(y + r * FLAT * Math.sin(a)).toFixed(1)}`; } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`; };
  const person = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-8 0C-9-14-5-23 0-23S9-14 8 0z" fill="${c}" stroke="var(--ink)" stroke-width="2.4"/><circle cy="-28" r="6" fill="${c}" stroke="var(--ink)" stroke-width="2.4"/></g>`;
  function draw() {
    const at = +dial.value; let s = `<path d="M0 ${top(0) - 6}H600" stroke="var(--ink)" stroke-width="3"/>`;
    for (let i = 0; i < 9; i++) {
      const y = top(i), r = wide(i), y2 = top(i + 1), r2 = wide(i + 1), ice = i === 8, ledge = r - 17;
      s += `<ellipse cx="${X}" cy="${y}" rx="${r}" ry="${r * FLAT}" fill="var(--${i + 1 === at ? 'gold' : 'field'})" stroke="var(--ink)" stroke-width="3.5"/>`;
      // the far wall below this ledge, cut in lines that thicken with depth
      const inner = ledge; s += `<ellipse cx="${X}" cy="${y + 4}" rx="${inner}" ry="${inner * FLAT}" fill="var(--ink)"/>`;
      for (let k = 0; k < 8; k++) { const t = k / 8, rr = inner + (r2 - inner) * t, yy = y + 4 + (y2 - y - 4) * t; s += arc(rr, yy, Math.PI, 2 * Math.PI, 2.6 - t * 1.1, 'var(--field)', .95 - i * .06); }
      if (ice) for (let k = 0; k < 7; k++) s += arc(r2 * (1 - k * .13), y2, 0, 2 * Math.PI, 2.2, 'var(--white)');
    }
    const y = top(9); s += `<ellipse cx="${X}" cy="${y}" rx="${wide(9)}" ry="${wide(9) * FLAT}" fill="var(--sky)" stroke="var(--white)" stroke-width="2.5"/><path d="M${X - 17} ${y + 1}C${X - 25} ${y - 26} ${X - 44} ${y - 24} ${X - 52} ${y - 34}C${X - 34} ${y - 40} ${X - 20} ${y - 38} ${X - 10} ${y - 26}V${y - 38}h20v12C${X + 20} ${y - 38} ${X + 34} ${y - 40} ${X + 52} ${y - 34}C${X + 44} ${y - 24} ${X + 25} ${y - 26} ${X + 17} ${y + 1}z" fill="var(--ink)" stroke="var(--white)" stroke-width="1.6"/>`;
    const r = at ? wide(at - 1) - 8 : 0, px = at ? X - r * .8 : 40, py = at ? top(at - 1) + r * FLAT * .55 + 2 : top(0) - 7, k = at ? 1 - at * .045 : 1;
    s += person(px, py, 'var(--rubric)', k) + person(px + 21 * k, py + (at ? 2 : 0), 'var(--white)', k);
    svg.innerHTML = s;
    const b = document.createElement('b'); b.textContent = PLACES[at][0] + '. '; say.replaceChildren(b, PLACES[at][1]);
  }
  dial.addEventListener('input', draw);
  draw();
}
