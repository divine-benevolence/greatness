// The whole journey: through the Earth, up the mountain on its far side, and out past the last star.
{
  const plate = document.getElementById('journey'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  const CX = 300, CY = 327, E = 84, HEAVENS = ['Moon', 'Mercury', 'Venus', 'Sun', 'Mars', 'Jupiter', 'Saturn', 'fixed stars', 'first moved'], ring = i => E + 47 + i * 16.8;
  // The mountain stands at the top here, so the road runs from the bottom of the picture to the top.
  const ROAD = [[300, CY + E, 'Thursday night before Easter, 1300. A dark wood near Jerusalem.'], [294, CY + 62, 'Good Friday. Down through the nine circles, with Virgil.'], [300, CY, 'The centre of the Earth, where down turns into up.'],
    [308, CY - 50, 'A day’s climb through the rock, following the sound of a stream.'], [300, CY - E, 'Easter Sunday, before dawn. “E quindi uscimmo a riveder le stelle.” And so we came out, to see the stars again.'], [284, CY - E - 22, 'Three days on the mountain. The higher they go, the easier it gets.'], [300, CY - E - 50, 'The garden at the top. Virgil is gone, and Beatrice is here. “Puro e disposto a salire a le stelle.” Pure, and ready to rise to the stars.'],
    [300, CY - ring(0), 'The Moon. He has left the Earth without noticing.'], [300, CY - ring(3), 'The Sun, where the wise dance in a ring.'], [300, CY - ring(6), 'Saturn. A golden ladder goes up out of sight.'], [300, CY - ring(7), 'Among the stars he looks back, and smiles at how small the Earth is.'], [300, 26, 'Beyond place and time. “L’amor che move il sole e l’altre stelle.”']];
  let base = '';
  for (let i = 8; i >= 0; i--) { const r = ring(i); base += `<circle cx="${CX}" cy="${CY}" r="${r}" fill="var(--sky)" fill-opacity="${.16 + .05 * (i % 2)}" stroke="var(--ink)" stroke-width="1.6"/>`; }
  for (let k = 0; k < 60; k++) { const a = k * 2.4, r = ring(7) + 9 * Math.sin(k * 5.1); base += `<path d="M${CX + r * Math.cos(a)} ${CY + r * Math.sin(a) - 4.5}v9m-4.5-4.5h9" stroke="var(--white)" stroke-width="1.7"/>`; }
  [[0, 2.6, 8, 'white'], [1, 3.9, 5, 'gold'], [2, .5, 6, 'white'], [3, 3.5, 13, 'gold'], [4, .1, 6.5, 'rubric'], [5, 2.95, 8, 'white'], [6, -.35, 7, 'gold']].forEach(([i, a, r, c]) => { base += `<circle cx="${CX + ring(i) * Math.cos(a)}" cy="${CY + ring(i) * Math.sin(a)}" r="${r}" fill="var(--${c})" stroke="var(--ink)" stroke-width="2.2"/>`; });
  base += `<circle cx="${CX}" cy="${CY}" r="${E}" fill="var(--field)" stroke="var(--ink)" stroke-width="4"/>`;
  for (let k = 0; k < 24; k++) { const y = CY - E + 6 + k * 7.1, w = Math.sqrt(Math.max(0, E * E - (y - CY) ** 2)) - 4; base += `<path d="M${CX - w} ${y}H${CX + w}" stroke="var(--ink)" stroke-width="${(.7 + k * .05).toFixed(2)}" opacity=".7"/>`; }
  base += `<path d="M${CX - 46} ${CY + E - 14}L${CX} ${CY + 3}L${CX + 46} ${CY + E - 14}C${CX + 24} ${CY + E - 3} ${CX - 24} ${CY + E - 3} ${CX - 46} ${CY + E - 14}z" fill="var(--ink)"/>` + [1, 2, 3, 4, 5].map(k => `<path d="M${CX - 46 + k * 7.6} ${CY + E - 14 - k * 12.4}H${CX + 46 - k * 7.6}" stroke="var(--field)" stroke-width="2"/>`).join('');
  base += `<path d="M${CX - 30} ${CY - E + 5}L${CX - 7} ${CY - E - 48}H${CX + 7}L${CX + 30} ${CY - E + 5}z" fill="var(--white)" stroke="var(--ink)" stroke-width="3"/>` + [0, 1, 2, 3, 4, 5].map(k => `<path d="M${CX - 26 + k * 3.4} ${CY - E - 3 - k * 7.7}H${CX + 26 - k * 3.4}" stroke="var(--ink)" stroke-width="2"/>`).join('');
  for (let k = 0; k < 40; k++) base += `<path d="M300 26V${k % 2 ? 4 : 10}" transform="rotate(${k * 9} 300 26)" stroke="var(--gold)" stroke-width="2.4"/>`;
  base += '<circle cx="300" cy="26" r="9" fill="var(--white)" stroke="var(--gold)" stroke-width="3"/>';
  base += '<g font-size="21" font-style="italic"><text x="368" y="422" style="fill:var(--white)">Hell</text><text x="336" y="222" style="fill:var(--white)">Purgatory</text></g>';
  function draw() {
    const t = dial.value / 1000 * (ROAD.length - 1), i = Math.min(ROAD.length - 2, Math.floor(t)), f = t - i, a = ROAD[i], b = ROAD[i + 1], x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
    const past = 'M' + ROAD.slice(0, i + 1).map(p => p.slice(0, 2).join(' ')).join('L') + `L${x.toFixed(1)} ${y.toFixed(1)}`;
    svg.innerHTML = base + `<path d="${past}" fill="none" stroke="var(--ink)" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><path d="${past}" fill="none" stroke="var(--gold)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9.5" fill="var(--rubric)" stroke="var(--white)" stroke-width="3"/>`;
    say.textContent = ROAD[Math.round(t)][2];
  }
  dial.addEventListener('input', draw);
  draw();
}
