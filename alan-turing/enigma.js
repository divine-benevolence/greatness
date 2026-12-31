// An Enigma I with wheels I, II, III and reflector B, wired as they were. Set to AAA, the key A pressed five times gives BDZGO.
{
  const plate = document.getElementById('enigma'), svg = plate.querySelector('svg'), say = plate.querySelector('output'), n = c => c.charCodeAt(0) - 65, L = i => String.fromCharCode(65 + i);
  const WIRES = ['EKMFLGDQVZNTOWYHXUSPAIBRCJ', 'AJDKSIRUXBLHWTMCQGZNPYFVOE', 'BDFHJLCPRTXVZNYEIWGAKMUSQO'].map(w => [...w].map(n)), BACK = WIRES.map(w => w.map((_, i) => w.indexOf(i))), MIRROR = [...'YRUHQSLDPXNGOKMIEBFZCWVJAT'].map(n), NOTCH = [16, 4, 21];
  let pos, sent, got, path, pressed;
  const turn = () => { if (pos[1] === NOTCH[1]) { pos[0]++; pos[1]++; } else if (pos[2] === NOTCH[2]) pos[1]++; pos[2]++; pos = pos.map(p => p % 26); };
  const through = (table, i, c) => (table[i][(c + pos[i]) % 26] - pos[i] + 26) % 26;
  function press(c) { turn(); const p = [c]; for (const i of [2, 1, 0]) p.push(through(WIRES, i, p.at(-1))); p.push(MIRROR[p.at(-1)]); for (const i of [0, 1, 2]) p.push(through(BACK, i, p.at(-1))); path = p; pressed = c; sent = (sent + L(c)).slice(-14); got = (got + L(p.at(-1))).slice(-14); draw(); }
  const ROWS = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'], Y = c => 38 + c * 10.8, X = [482, 362, 242, 122];
  function keys() { let s = ''; ROWS.forEach((r, j) => [...r].forEach((c, i) => { const x = 300 + (i - (r.length - 1) / 2) * 58, y = 418 + j * 58; s += `<g class="key" role="button" tabindex="0" data-key="${c}" aria-label="${c}" transform="translate(${x} ${y})"><circle r="24" fill="var(--field)" stroke="var(--ink)" stroke-width="2.5"/><text y="8" font-size="23" text-anchor="middle">${c}</text></g>`; })); return s; }
  svg.innerHTML = `<g class="works"></g>${keys()}`;
  const works = svg.querySelector('.works'), key = [...svg.querySelectorAll('.key')];
  function draw() {
    let s = `<path d="M${X[3] - 6} ${Y(0) - 10}H60Q40 ${Y(0) - 10} 40 ${Y(3)}V${Y(22)}Q40 ${Y(25) + 10} 60 ${Y(25) + 10}H${X[3] - 6}z" fill="var(--ink)"/>`;
    [2, 1, 0].forEach((i, k) => {                       // three wheels, each with all its wires
      const a = X[k], b = X[k + 1]; s += `<rect x="${b + 6}" y="${Y(0) - 14}" width="${a - b - 12}" height="${Y(25) - Y(0) + 28}" rx="5" fill="var(--white)" stroke="var(--ink)" stroke-width="3"/>`;
      let d = ''; for (let c = 0; c < 26; c++) d += `M${a - 8} ${Y(c)}C${a - 50} ${Y(c)} ${b + 50} ${Y(through(WIRES, i, c))} ${b + 8} ${Y(through(WIRES, i, c))}`; s += `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width=".9" opacity=".5"/>`;
    });
    if (path) {
      const wire = (a, b, y0, y1) => `C${a + (b - a) * .4} ${y0} ${b - (b - a) * .4} ${y1} ${b} ${y1}`, y = path.map(Y); let out = `M556 ${y[0]}H${X[0] - 6}`, back = '';
      for (let k = 0; k < 3; k++) out += wire(X[k] - 6, X[k + 1] + 6, y[k], y[k + 1]) + (k < 2 ? `H${X[k + 1] - 6}` : `H${X[3] - 14}`);
      back = `M${X[3] - 14} ${y[3]}C52 ${y[3]} 52 ${y[4]} ${X[3] - 14} ${y[4]}H${X[3] + 6}`;
      for (let k = 2; k >= 0; k--) back += wire(X[k + 1] + 6, X[k] - 6, y[6 - k], y[7 - k]) + (k ? `H${X[k] + 6}` : 'H556');
      s += `<path d="${out}" fill="none" stroke="var(--ink)" stroke-width="7"/><path d="${out}" fill="none" stroke="var(--rubric)" stroke-width="4"/><path d="${back}" fill="none" stroke="var(--ink)" stroke-width="7"/><path d="${back}" fill="none" stroke="var(--white)" stroke-width="3.5"/>`;
      s += `<g font-size="24"><text x="564" y="${y[0] + 8}" style="fill:var(--rubric)">${L(path[0])}</text><text x="564" y="${y[7] + 8}">${L(path[7])}</text></g>`;
    }
    for (const k of [0, 1, 2]) { const i = 2 - k, a = X[k], b = X[k + 1]; s += `<rect x="${(a + b) / 2 - 16}" y="${Y(12.5) - 18}" width="32" height="36" fill="var(--ink)"/><text x="${(a + b) / 2}" y="${Y(12.5) + 9}" font-size="25" text-anchor="middle" style="fill:var(--white)">${L(pos[i])}</text>`; }
    s += `<text x="300" y="370" font-size="22" text-anchor="middle" letter-spacing="3">${sent ? `<tspan style="fill:var(--rubric)">${sent}</tspan>  →  ${got}` : ''}</text>`;
    works.innerHTML = s;
    for (const g of key) { const c = n(g.dataset.key), lit = path && c === path[7], down = path && c === pressed; g.firstChild.setAttribute('fill', lit ? 'var(--white)' : down ? 'var(--rubric)' : 'var(--field)'); g.firstChild.setAttribute('stroke-width', lit ? 6 : 2.5); g.lastChild.style.fill = down ? 'var(--white)' : ''; }
    say.textContent = path ? `You pressed ${L(path[0])}. The current went in along the red, came back along the white, and lit ${L(path[7])}. The right-hand wheel has turned.` : 'Press a letter, or type on your keyboard.';
  }
  const reset = () => { pos = [0, 0, 0]; sent = got = ''; path = null; draw(); };
  svg.addEventListener('click', e => { const g = e.target.closest('.key'); if (g) press(n(g.dataset.key)); });
  svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); press(n(e.target.closest('.key').dataset.key)); } });
  let seen = false; new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: .6 }).observe(plate);
  addEventListener('keydown', e => { if (seen && !e.ctrlKey && !e.metaKey && !e.altKey && /^[a-z]$/i.test(e.key)) press(n(e.key.toUpperCase())); });
  plate.querySelector('button').addEventListener('click', reset);
  reset();
}
