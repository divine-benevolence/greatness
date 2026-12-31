// The photoelectric effect on sodium. One packet, one electron: energy out = energy in, less the price of leaving.
{
  const plate = document.getElementById('packets'), svg = plate.querySelector('svg'), [hue, glow] = plate.querySelectorAll('input'), say = plate.querySelector('output');
  const PRICE = 2.28;                                   // electron-volts that sodium charges each electron to leave
  const tint = nm => { const S = [[700, 196, 28, 24], [620, 226, 88, 20], [585, 226, 176, 24], [540, 62, 150, 62], [490, 30, 134, 166], [450, 40, 76, 190], [400, 104, 50, 168], [300, 70, 44, 96], [250, 48, 36, 66]]; let i = 0; while (i < S.length - 2 && nm < S[i + 1][0]) i++; const [a, b] = [S[i], S[i + 1]], t = (a[0] - nm) / (a[0] - b[0]); return `rgb(${[1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * t)).join(',')})`; };
  const called = nm => nm > 620 ? 'Red' : nm > 590 ? 'Orange' : nm > 565 ? 'Yellow' : nm > 495 ? 'Green' : nm > 450 ? 'Blue' : nm > 390 ? 'Violet' : 'Ultraviolet';
  const arrow = (x, y, a, l, c, w) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l, h = d => `${(X - Math.cos(a + d) * 13).toFixed(1)} ${(Y - Math.sin(a + d) * 13).toFixed(1)}`; return `<path d="M${x} ${y}L${X} ${Y}M${h(.45)}L${X} ${Y}L${h(-.45)}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round"/>`; };
  function draw() {
    const nm = 700 - hue.value * 4.5, energy = 1239.84 / nm, spare = energy - PRICE, n = +glow.value, c = tint(nm), IN = Math.PI / 4; let s = '';
    s += '<path d="M0 372H600V462H0z" fill="var(--ink)"/>'; for (let k = 0; k < 12; k++) s += `<path d="M0 ${380 + k * 7}H600" stroke="var(--field)" stroke-width="1" opacity=".35"/>`;
    for (let i = 0; i < 30; i++) for (let j = 0; j < 3; j++) s += `<circle cx="${12 + i * 20 + (j % 2) * 10}" cy="${388 + j * 24}" r="5" fill="none" stroke="var(--field)" stroke-width="1.6"/>`;
    for (let i = 0; i < n; i++) {                       // packets: little trains of waves, shorter and tighter as the colour turns blue
      const hit = 118 + (i * 5) % 12 * 38, back = 20 + (i * 61) % 70, x0 = hit - Math.cos(IN) * back, y0 = 368 - Math.sin(IN) * back; let d = ''; const wave = nm / 26, long = 74;
      for (let k = 0; k <= 60; k++) { const u = k / 60 * long, amp = (6 + energy * 1.6) * Math.sin(Math.PI * k / 60) ** 1.2 * Math.sin(u / wave * 2 * Math.PI); d += `${k ? 'L' : 'M'}${(x0 - Math.cos(IN) * u + Math.sin(IN) * amp).toFixed(1)} ${(y0 - Math.sin(IN) * u - Math.cos(IN) * amp).toFixed(1)}`; }
      s += `<path d="${d}" fill="none" stroke="${c}" stroke-width="3.600" stroke-linejoin="round"/>` + arrow(x0, y0, IN, 13, c, 3.6);
      if (spare > 0) { const a = -Math.PI / 2 + .25 + ((i * 37) % 60) / 100, l = 34 + 96 * Math.sqrt(spare), ex = hit + Math.cos(a) * 14, ey = 366 + Math.sin(a) * 14; s += arrow(ex, ey, a, l, 'var(--ink)', 2.6) + `<circle cx="${ex + Math.cos(a) * l * .46}" cy="${ey + Math.sin(a) * l * .46}" r="8.500" fill="var(--white)" stroke="var(--ink)" stroke-width="3"/>`; }
    }
    // the account: what a packet brings, what the metal keeps, what is left
    const W = 74; s += `<rect x="0" y="10" width="${energy * W}" height="26" fill="${c}"/><rect x="0" y="42" width="${PRICE * W}" height="26" fill="var(--ink)"/>` + (spare > 0 ? `<rect x="${PRICE * W}" y="42" width="${spare * W}" height="26" fill="var(--white)" stroke="var(--ink)" stroke-width="2"/>` : '') + `<path d="M${PRICE * W} 4V78" stroke="var(--ink)" stroke-width="2" stroke-dasharray="4 4"/>`;
    s += `<g font-size="18"><text x="${Math.max(energy * W, PRICE * W) + 10}" y="30">one packet</text><text x="8" y="61" style="fill:var(--white)">price of leaving</text>${spare > .35 ? `<text x="${energy * W + 10}" y="61">speed</text>` : ''}</g>`;
    svg.innerHTML = s;
    say.textContent = spare <= 0 ? `${called(nm)} light. Each packet is too small, and ${n > 8 ? 'even this many change nothing' : 'more of them would not help'}. Not one electron leaves.` : `${called(nm)} light. Every packet that is caught sets an electron free. ${spare > 1 ? 'There is plenty left over, so they fly out fast.' : 'There is only a little left over, so they are slow.'}`;
  }
  hue.addEventListener('input', draw); glow.addEventListener('input', draw);
  draw();
}
