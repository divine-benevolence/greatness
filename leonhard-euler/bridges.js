// The seven bridges of Königsberg. Odd places can only be a start or an end, and there are four of them.
{
  const plate = document.getElementById('bridges'), svg = plate.querySelector('svg'), say = plate.querySelector('output'), now = plate.querySelector('[data-do=now]');
  const LAND = { N: [300, 62], K: [205, 235], L: [470, 235], S: [300, 408] };
  const BRIDGES = [['N', 'K', 145, 134, 0], ['N', 'K', 245, 134, 0, 1], ['K', 'S', 145, 336, 0], ['K', 'S', 245, 336, 0, 1], ['K', 'L', 340, 235, 90], ['N', 'L', 470, 134, 0], ['L', 'S', 470, 336, 0]];   // the last mark: lost in 1944
  let at, used, trail, today = false;
  const open = i => !(today && BRIDGES[i][5]), degree = l => BRIDGES.filter((b, i) => open(i) && (b[0] === l || b[1] === l)).length, free = l => BRIDGES.some((b, i) => open(i) && !used.has(i) && (b[0] === l || b[1] === l));
  let water = ''; for (let y = 112; y < 362; y += 9) water += `<path d="M0 ${y}` + 'q12 -5 25 0t25 0'.repeat(12) + '" fill="none" stroke="var(--ink)" stroke-width="1.2" opacity=".6"/>';
  const houses = (x, y, n) => Array.from({ length: n }, (_, k) => { const h = 13 + (k * 7) % 9, X = x + k * 19; return `<path d="M${X} ${y}v-${h}l8-9l8 9v${h}z" fill="var(--field)" stroke="var(--ink)" stroke-width="1.8"/>`; }).join('');
  const banks = `<rect width="600" height="470" fill="var(--field)"/>${water}<path d="M0 0H600V104Q450 114 300 104T0 108z" fill="var(--white)" stroke="var(--ink)" stroke-width="3"/><path d="M0 470H600V364Q450 356 300 366T0 362z" fill="var(--white)" stroke="var(--ink)" stroke-width="3"/><path d="M96 235C96 176 140 164 200 164S304 180 304 235S260 306 200 306S96 294 96 235z" fill="var(--white)" stroke="var(--ink)" stroke-width="3"/><path d="M620 166C540 160 424 158 394 186C368 210 368 262 394 286C424 312 540 310 620 304z" fill="var(--white)" stroke="var(--ink)" stroke-width="3"/>${houses(30, 60, 5)}${houses(480, 60, 5)}${houses(40, 440, 5)}${houses(470, 440, 5)}`;
  function draw() {
    let s = banks;
    BRIDGES.forEach((b, i) => { const [, , x, y, turn] = b, gone = !open(i), walked = used.has(i), can = !gone && !walked && b.slice(0, 2).includes(at);
      s += `<g transform="translate(${x} ${y}) rotate(${turn})" ${gone || walked ? '' : `role="button" tabindex="0" data-bridge="${i}" aria-label="Bridge ${i + 1}"`} opacity="${gone ? .4 : 1}">` + (gone ? '<path d="M-14-38v20M14-38v16M-14 38v-16M14 38v-20" stroke="var(--ink)" stroke-width="5"/>' : `<path d="M-15-40H15V40H-15z" fill="var(--${walked ? 'rubric' : 'field'})" stroke="var(--ink)" stroke-width="${can ? 5 : 3}"/>` + Array.from({ length: 9 }, (_, k) => `<path d="M-15 ${-32 + k * 8}h30" stroke="var(--${walked ? 'white' : 'ink'})" stroke-width="1.4"/>`).join('') + '<rect x="-34" y="-44" width="68" height="88" fill="transparent"/>') + '</g>'; });
    for (const [l, [x, y]] of Object.entries(LAND)) { const here = l === at, d = degree(l); s += `<g ${used.size ? '' : `role="button" tabindex="0" data-land="${l}" aria-label="Start here, ${d} bridges"`}><circle cx="${x}" cy="${y}" r="27" fill="var(--${here ? 'rubric' : 'white'})" stroke="var(--ink)" stroke-width="3.5"/><text x="${x}" y="${y + 10}" font-size="29" text-anchor="middle"${here ? ' style="fill:var(--white)"' : ''}>${d}</text></g>`; }
    svg.innerHTML = s;
    const all = BRIDGES.filter((_, i) => open(i)).length, left = all - used.size;
    say.textContent = !left ? 'Every bridge, once. It can be done, because now only two places are odd.' : !used.size ? (today ? 'Five bridges are left, and only the islands are odd. Start on one of them.' : 'You are standing on the red mark. Press another to start there, then press a bridge to cross it.') : !free(at) ? `Stuck, with ${left} left. ${today ? 'Start on an island.' : 'There is always at least one. All four numbers are odd.'}` : `${used.size} crossed, ${left} to go.`;
  }
  const again = () => { at = 'K'; used = new Set(); draw(); };
  const act = e => { const b = e.target.closest('[data-bridge]'), l = e.target.closest('[data-land]'); if (l) { at = l.dataset.land; draw(); } else if (b) { const i = +b.dataset.bridge, [p, q] = BRIDGES[i]; if (p === at || q === at) { at = p === at ? q : p; used.add(i); draw(); } else say.textContent = 'That bridge does not start from where you are standing.'; } };
  svg.addEventListener('click', act); svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(e); } });
  plate.querySelector('[data-do=again]').addEventListener('click', again);
  now.addEventListener('click', () => { today = !today; now.textContent = today ? 'As it was in 1735' : 'As it is today'; again(); });
  again();
}
