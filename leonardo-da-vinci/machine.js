// Three flying machines from the notebooks, made to move.
{
  const plate = document.getElementById('machine'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), word = plate.querySelector('label span'), say = plate.querySelector('output'), tabs = [...plate.querySelectorAll('[data-kind]')];
  const X = 300, P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`, line = (a, b, w, c = 'ink', o = 1) => `<path d="M${P(...a)}L${P(...b)}" stroke="var(--${c})" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
  const man = (x, y, k = 1, arms = 0) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="var(--white)"><path d="M-3-24L-9 0M3-24L8 0" stroke-width="5"/><path d="M-7-46Q0-50 7-46L6-22H-6z"/><path d="M-6-44L${-15 - arms} ${-34 - arms * 1.6}M6-44L${15 + arms} ${-34 - arms * 1.6}" stroke-width="4"/><circle cy="-55" r="6.5"/></g>`;

  const MACHINES = {
    screw: { word: 'Turn', note: t => t < .02 ? 'Linen stiffened with starch, on a frame of reeds and wire. Four men push the bars round.' : 'It would have spun and never left the ground. But the idea, a screw that climbs through air, is how every helicopter flies.', draw(t) {
      const phase = t * Math.PI * 6, TILT = .3, base = 418, tall = 236, faces = [], turns = 1.55, n = 74;
      const at = (a, r, h) => [X + r * Math.cos(a), base - 54 - h + r * TILT * Math.sin(a), Math.sin(a)];
      const rad = u => 196 - 92 * u;
      for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, a = -phase + u * turns * 2 * Math.PI, b = -phase + v * turns * 2 * Math.PI; faces.push({ z: Math.sin((a + b) / 2), h: u, pts: [at(a, 9, u * tall), at(a, rad(u), u * tall), at(b, rad(v), v * tall), at(b, 9, v * tall)], light: Math.cos((a + b) / 2 + 2.3) }); }
      let s = `<ellipse cx="${X}" cy="${base}" rx="150" ry="${150 * TILT}" fill="var(--field)" stroke="var(--ink)" stroke-width="3.5"/>`;
      for (let k = 1; k < 9; k++) s += `<ellipse cx="${X}" cy="${base}" rx="${150 - k * 16}" ry="${(150 - k * 16) * TILT}" fill="none" stroke="var(--ink)" stroke-width="1"/>`;
      const men = [0, 1, 2, 3].map(k => { const a = -phase + k * Math.PI / 2; return { a, x: X + 118 * Math.cos(a), y: base + 118 * TILT * Math.sin(a) }; }).sort((p, q) => p.y - q.y), crew = m => line([X, base - 30], [m.x, m.y - 32], 5) + man(m.x, m.y + 4, .92);
      s += men.filter(m => m.y < base).map(crew).join('') + line([X, base], [X, base - 54 - tall - 26], 9);
      for (const f of faces.sort((p, q) => (p.h - q.h) || (p.z - q.z)).sort((p, q) => Math.sign(p.z) - Math.sign(q.z) || p.h - q.h)) {
        s += `<path d="M${f.pts.map(p => P(p[0], p[1])).join('L')}z" fill="var(--white)" stroke="var(--white)" stroke-width=".8"/><path d="M${P(f.pts[1][0], f.pts[1][1])}L${P(f.pts[2][0], f.pts[2][1])}" stroke="var(--ink)" stroke-width="4"/><path d="M${P(f.pts[0][0], f.pts[0][1])}L${P(f.pts[1][0], f.pts[1][1])}" stroke="var(--ink)" stroke-width="${(1 + 1.9 * Math.max(0, f.light)).toFixed(1)}"/>`; }
      s += line([X, base - 54 - tall + 4], [X, base - 54 - tall - 26], 9) + `<circle cx="${X}" cy="${base - 54 - tall - 30}" r="8" fill="var(--ink)"/>`;
      return s + men.filter(m => m.y >= base).map(crew).join('') + `<ellipse cx="${X}" cy="${base + 1}" rx="150" ry="${150 * TILT}" fill="none" stroke="var(--ink)" stroke-width="0"/>`; } },

    wing: { word: 'Beat', note: () => 'The pilot lies flat and kicks. Each wing has a shoulder, an elbow and a wrist, so that it spreads as it comes down and folds as it goes up. No one is strong enough.', draw(t) {
      const beat = Math.sin(t * Math.PI * 8), y0 = 268; let s = '';
      for (const d of [-1, 1]) {
        const a1 = -.42 - .42 * beat, a2 = a1 + .5 + .22 * beat, a3 = a2 + .42 + .3 * beat, go = (p, a, l) => [p[0] + d * l * Math.cos(a), p[1] + l * Math.sin(a)];
        const S = [X + d * 26, y0 - 22], E = go(S, a1, 100), W = go(E, a2, 96), T = go(W, a3, 70), tips = [[a2 + 1.65, 104, E], [a2 + 1.36, 122, E], [a3 + 1.38, 128, W], [a3 + 1.02, 120, W], [a3 + .62, 102, W]].map(([a, l, o]) => [o, go(o, a, l)]), low = [X + d * 24, y0 + 44];
        let edge = `M${P(...S)}L${P(...E)}L${P(...W)}Q${P(...go(W, a3 - .1, 40))} ${P(...T)}`, from = T;
        for (const [, q] of [...tips].reverse()) { edge += `Q${P((from[0] + q[0]) / 2 - d * 9, (from[1] + q[1]) / 2 - 17)} ${P(...q)}`; from = q; }
        edge += `Q${P((from[0] + low[0]) / 2, (from[1] + low[1]) / 2 - 20)} ${P(...low)}z`;
        const id = d > 0 ? 'r' : 'l'; s += `<clipPath id="skin${id}"><path d="${edge}"/></clipPath><path d="${edge}" fill="var(--white)" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round"/><g clip-path="url(#skin${id})">`;
        for (let k = 0; k < 40; k++) s += line([X + d * (20 + k * 7.4), y0 - 190], [X + d * (44 + k * 7.4), y0 + 200], .5 + (d > 0 ? 1.1 : .5) * (.5 + .5 * Math.sin(k * .8)), 'ink', .55);
        s += '</g>' + tips.map(([o, q]) => line(o, q, 3.4)).join('') + line(S, E, 9) + line(E, W, 7) + `<path d="M${P(...W)}Q${P(...go(W, a3 - .1, 40))} ${P(...T)}" fill="none" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/>` + [S, E, W].map((p, k) => `<circle cx="${p[0]}" cy="${p[1]}" r="${8 - k * 1.5}" fill="var(--field)" stroke="var(--ink)" stroke-width="3"/>`).join('');
        s += line([X + d * 12, y0 + 74 + 12 * beat * d], [(S[0] + E[0]) / 2, (S[1] + E[1]) / 2], 1.8);
      }
      s += `<path d="M${X - 24} ${y0 - 40}h48l5 104q-29 14-58 0z" fill="var(--field)" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/>` + [0, 1, 2, 3].map(k => line([X - 25, y0 - 18 + k * 22], [X + 25, y0 - 18 + k * 22], 2.4)).join('');
      s += `<g stroke="var(--ink)" stroke-width="2.4" fill="var(--white)"><circle cx="${X}" cy="${y0 - 58}" r="13"/><path d="M${X - 13} ${y0 - 60}a13 13 0 0 1 26 0z" fill="var(--ink)"/><path d="M${X - 13} ${y0 - 42}h26l3 62h-32z"/></g>`;
      for (const d of [-1, 1]) s += line([X + d * 7, y0 + 20], [X + d * 10, y0 + 52 + 10 * beat * d], 8) + line([X + d * 10, y0 + 52 + 10 * beat * d], [X + d * 12, y0 + 76 + 12 * beat * d], 6.5);
      return s + `<path d="M${X - 12} ${y0 + 66}L${X - 44} ${y0 + 146}Q${X} ${y0 + 160} ${X + 44} ${y0 + 146}L${X + 12} ${y0 + 66}z" fill="var(--white)" stroke="var(--ink)" stroke-width="2.6"/>` + [-3, -2, -1, 0, 1, 2, 3].map(k => line([X + k * 3.4, y0 + 68], [X + k * 12.6, y0 + 150], 1.6)).join(''); } },

    tent: { word: 'Let go', note: t => t < .04 ? '“If a man have a tent of linen, twelve braccia across and twelve in depth, he can throw himself down from any great height without injury.”' : t > .96 ? 'Down, and on his feet. It took until the year 2000 for someone to try.' : 'About seven metres of cloth on each side.', draw(t) {
      const y = 86 + t * 214, sway = 15 * Math.sin(t * 11) * (1 - t * .5), a = sway / 190; let s = '';
      s += `<path d="M0 512H600" stroke="var(--ink)" stroke-width="4"/><path d="M28 512V152h-8v-26h12v12h12v-12h14v12h12v-12h14v12h12v-12h12v26h-8V512z" fill="var(--field)" stroke="var(--ink)" stroke-width="3.5" stroke-linejoin="round"/>`;
      for (let r = 0; r < 24; r++) for (let c = 0; c < 4; c++) { const x = 30 + c * 17 + (r % 2 ? 8 : 0); s += `<path d="M${x} ${164 + r * 14.6}h${x > 74 ? 7 : 12}" stroke="var(--ink)" stroke-width="${1 + c * .8}"/>`; }
      s += '<path d="M54 228v-22a8 8 0 0 1 16 0v22zM54 344v-22a8 8 0 0 1 16 0v22z" fill="var(--ink)"/>';
      for (let k = 0; k < 9; k++) s += `<path d="M${150 + k * 52} ${505 - (k % 3) * 2}q8-12 16 0" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
      const g = `translate(${350 + sway * 1.6} ${y}) rotate(${(a * 57).toFixed(1)})`;
      s += `<g transform="${g}"><path d="M-112 66L-2-64L38 92z" fill="var(--white)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/><path d="M38 92L-2-64L118 58z" fill="var(--white)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>`;
      for (let k = 1; k < 17; k++) { const u = k / 17; s += line([-2 + 40 * u, -64 + 156 * u], [-2 + 120 * u, -64 + 122 * u], 2.5); if (k % 2) s += line([-2 - 110 * u, -64 + 130 * u], [-2 + 40 * u, -64 + 156 * u], 1); }
      s += line([-112, 66], [38, 92], 5) + line([38, 92], [118, 58], 5) + line([-2, -64], [38, 92], 3.5) + [[-112, 66], [38, 92], [118, 58], [-30, 40]].map(p => line(p, [4, 158], 1.8)).join('') + man(4, 214, 1.02, 7) + '</g>';
      return s; } },
  };
  let kind = 'screw';
  function draw() { const m = MACHINES[kind], t = dial.value / 1000; svg.innerHTML = m.draw(t); word.textContent = m.word; say.textContent = m.note(t); tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind)); }
  plate.addEventListener('click', e => { const k = e.target.dataset.kind; if (k) { kind = k; dial.value = k === 'screw' ? 120 : k === 'wing' ? 60 : 0; draw(); } });
  dial.addEventListener('input', draw);
  draw();
}
