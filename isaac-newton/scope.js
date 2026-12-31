// Why Newton used a mirror. A lens bends each colour by its own amount; a mirror treats them all alike.
{
  const plate = document.getElementById('scope'), svg = plate.querySelector('svg'), say = plate.querySelector('output'), buttons = [...plate.querySelectorAll('button')];
  const COLOURS = [['#b3202a', 1], ['#d99a1c', .5], ['#2f8f55', .25], ['#2f5fb5', 0]], line = (p, c, w, o = 1) => `<path d="M${p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${o}" stroke-linejoin="round"/>`;
  const AX = 176, H = 62;
  const tube = (x0, x1, gap) => { let s = ''; for (const d of [-1, 1]) { const y = AX + d * 80; s += gap && d < 0 ? `<path d="M${x0} ${y}H${gap[0]}M${gap[1]} ${y}H${x1}" stroke="var(--ink)" stroke-width="9"/>` : `<path d="M${x0} ${y}H${x1}" stroke="var(--ink)" stroke-width="9"/>`; for (let x = x0 + 6; x < x1 - 6; x += 7) if (!(gap && d < 0 && x > gap[0] - 8 && x < gap[1] + 2)) s += `<path d="M${x} ${y + d * 8}l5 ${d * 9}" stroke="var(--ink)" stroke-width="1.5"/>`; } return s; };
  const sight = (fringe) => {                           // what the eye sees: one star
    let s = '<circle cx="300" cy="440" r="104" fill="var(--ink)" stroke="var(--ink)" stroke-width="6"/><circle cx="300" cy="440" r="98" fill="none" stroke="var(--white)" stroke-width="2"/>';
    for (const [x, y] of [[246, 398], [352, 478], [262, 490], [344, 392]]) s += fringe ? `<circle cx="${x}" cy="${y}" r="6" fill="#d9641e" opacity=".5"/><circle cx="${x}" cy="${y}" r="4" fill="#3f73d6" opacity=".7"/>` : `<circle cx="${x}" cy="${y}" r="2" fill="var(--white)"/>`;
    if (fringe) for (const [r, c, o] of [[44, '#b3202a', .55], [35, '#d9641e', .6], [27, '#e8b81c', .6], [20, '#3d8a45', .65], [13, '#2f74b5', .9], [6, '#fff', .9]]) s += `<circle cx="300" cy="440" r="${r}" fill="${c}" opacity="${o}"/>`;
    else { for (let k = 0; k < 8; k++) s += `<path d="M300 432V${k % 2 ? 420 : 406}" transform="rotate(${k * 45} 300 440)" stroke="var(--white)" stroke-width="2"/>`; s += '<circle cx="300" cy="440" r="7.5" fill="#fff"/>'; }
    return s + '<text x="426" y="446" font-size="22" font-style="italic">what you see</text>';
  };
  const eye = (x, y, turn) => `<g transform="translate(${x} ${y}) rotate(${turn})" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"><path d="M-17 0Q0-15 17 0Q0 13-17 0z" fill="var(--white)"/><circle r="6" fill="var(--ink)"/><path d="M-19-9Q0-25 19-9" stroke-width="2.4"/></g>`;
  function lens() {
    const L = 92; let s = tube(56, 532);
    for (const y of [-52, -26, 26, 52]) { s += line([[0, AX + y], [L, AX + y]], 'var(--white)', 5); for (const [c, k] of COLOURS) { const f = L + 262 + k * 96, end = 520; s += line([[L, AX + y], [end, AX + y - y * (end - L) / (f - L)]], c, 2.6, .95); } }
    s += `<path d="M${L} ${AX - 74}Q${L + 25} ${AX} ${L} ${AX + 74}Q${L - 25} ${AX} ${L} ${AX - 74}z" fill="var(--white)" fill-opacity=".85" stroke="var(--ink)" stroke-width="3.5"/>`;
    for (const [c, k] of COLOURS) if (k !== .25) { const f = L + 262 + k * 96; s += `<circle cx="${f}" cy="${AX}" r="6.5" fill="${c}" stroke="var(--white)" stroke-width="2"/>`; }
    return s + `<path d="M532 ${AX - 26}v52" stroke="var(--ink)" stroke-width="9"/>` + eye(570, AX, 90) + sight(true);
  }
  function mirror() {
    const M = 520, F = 300, D = 262, f = M - 22; let s = tube(150, 540, [D - 30, D + 30]);
    // the dish throws every colour towards one point; the small flat mirror turns them out at the side
    const dish = y => M - (y * y) / (4 * F) * 1.9, focus = 312;
    for (const y of [-54, -40, 40, 54]) { const x = dish(y), k = (x - D) / focus, at = y * (1 - k); s += line([[0, AX + y], [x, AX + y]], 'var(--white)', 5); COLOURS.forEach(([c], i) => { const o = (i - 1.5) * 2.3, hit = [D - at * .9, AX + at]; s += line([[x, AX + y + o], [hit[0] - o * .7, hit[1] + o * .7], [D, AX - 104], [D + at * .55 + o * .4, AX - 128]], c, 2.3, 1); }); }
    s += `<path d="M${dish(-74)} ${AX - 74}Q${M + 10} ${AX} ${dish(74)} ${AX + 74}L${M + 16} ${AX + 74}V${AX - 74}z" fill="var(--white)" stroke="var(--ink)" stroke-width="3.5"/>` + Array.from({ length: 13 }, (_, k) => `<path d="M${M + 14} ${AX - 66 + k * 11}l-10 5" stroke="var(--ink)" stroke-width="1.4"/>`).join('');
    s += `<path d="M${D - 20} ${AX + 20}L${D + 20} ${AX - 20}" stroke="var(--ink)" stroke-width="9" stroke-linecap="round"/><path d="M${D - 21} ${AX + 17}L${D + 17} ${AX - 21}" stroke="var(--white)" stroke-width="3"/>`;
    s += `<path d="M${D - 24} ${AX - 84}V${AX - 128}M${D + 24} ${AX - 84}V${AX - 128}" stroke="var(--ink)" stroke-width="7"/><path d="M${D - 20} ${AX - 124}Q${D} ${AX - 134} ${D + 20} ${AX - 124}Q${D} ${AX - 114} ${D - 20} ${AX - 124}z" fill="var(--white)" stroke="var(--ink)" stroke-width="2.4"/>` + eye(D, AX - 156, 0);
    return s + `<circle cx="345" cy="290" r="19" fill="var(--rubric)" stroke="var(--ink)" stroke-width="3.500"/><path d="M345 ${AX + 86}V272" stroke="var(--ink)" stroke-width="7"/>` + sight(false);
  }
  const show = kind => { svg.innerHTML = kind === 'lens' ? lens() : mirror(); buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind)); say.textContent = kind === 'lens' ? 'Blue comes to a point too soon and red too late. Wherever you put your eye, some of the star is a blur.' : 'Every colour comes to the same point. The big mirror gathers, the small one turns the light out to the side.'; };
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.kind)));
  show('mirror');
}
