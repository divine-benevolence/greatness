// Tagore's erasures: strike out a word and it turns into part of a creature. Neighbours join up.
{
  const plate = document.getElementById('doodle'), svg = plate.querySelector('svg');
  const LINES = ['Stray birds of summer', 'come to my window', 'to sing and fly away.', 'And yellow leaves of autumn,', 'which have no songs,', 'flutter and fall there', 'with a sigh.'];
  const words = [], struck = new Set([5, 8, 9, 14, 18]);
  const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'text'); ruler.setAttribute('font-size', 35);
  const wave = (n, k) => Math.sin(n * 12.9898 + k * 78.233) * .5 + Math.sin(n * 3.7 + k * 1.9) * .5;      // the same wobble every time

  function lay() {
    svg.innerHTML = ''; svg.append(ruler); words.length = 0;
    LINES.forEach((line, row) => { let x = 46 + (row % 3) * 13; for (const w of line.split(' ')) { ruler.textContent = w; const wide = ruler.getComputedTextLength(); words.push({ w, x, y: 84 + row * 74, wide, row }); x += wide + 13; } });
    draw();
  }
  function creature(run, i, top, bottom) {
    const a = run[0], b = run[run.length - 1], x0 = a.x - 9, x1 = b.x + b.wide + 9, y = a.y - 11, h = 24, n = Math.max(6, Math.round((x1 - x0) / 13)), left = i % 2 === 0;
    let up = [], down = [];
    for (let k = 0; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, bulge = Math.sin(Math.PI * (.12 + .76 * t)) ** .6; up.push([x, y - h * bulge - 5 * wave(k, i)]); down.push([x, y + h * .86 * bulge + 5 * wave(k + 9, i)]); }
    const curve = p => p.map((q, k) => k ? `Q${p[k - 1].map(v => v.toFixed(1)).join(' ')} ${((p[k - 1][0] + q[0]) / 2).toFixed(1)} ${((p[k - 1][1] + q[1]) / 2).toFixed(1)}` : `${q.map(v => v.toFixed(1)).join(' ')}`).join('') + `L${p[p.length - 1].join(' ')}`;
    let s = `<path d="M${curve(up)}L${curve(down.reverse())}z" fill="var(--ink)"/>`;
    for (let k = 0; k < (x1 - x0) / 7; k++) { const x = x0 + 9 + k * 7; if (x < x1 - 8) s += `<path d="M${x} ${y - 11 + 5 * wave(k, 3)}l${(3 + 2 * wave(k, 5)).toFixed(1)} ${(19 + 5 * wave(k, 7)).toFixed(1)}" stroke="var(--field)" stroke-width="${k % 3 ? 1.5 : 3}"/>`; }
    if (top) {                                         // a head on a neck, with a beak and one eye that has seen you
      const d = left ? -1 : 1, hx = left ? x0 + 4 : x1 - 4, X = Math.max(38, Math.min(562, hx + d * 13)), Y = y - 31;
      s += `<path d="M${hx - d * 16} ${y - 4}Q${hx + d * 9} ${y - 2} ${X} ${Y}" stroke="var(--ink)" stroke-width="17" fill="none" stroke-linecap="round"/><ellipse cx="${X}" cy="${Y}" rx="16" ry="12.5" fill="var(--ink)"/><path d="M${X + d * 9} ${Y - 8}Q${X + d * 33} ${Y - 6} ${X + d * 39} ${Y + 10}Q${X + d * 23} ${Y + 5} ${X + d * 8} ${Y + 9}z" fill="var(--rubric)" stroke="var(--ink)" stroke-width="2"/>`;
      s += `<circle cx="${X + d * 2}" cy="${Y - 2}" r="6" fill="var(--leaf)"/><circle cx="${X + d * 3.4}" cy="${Y - 1.4}" r="2.9" fill="var(--ink)"/>` + [0, 1, 2].map(k => `<path d="M${X - d * (4 + k * 5)} ${Y - 10}q${-d * 3} -9 ${-d * (9 + k * 2)} -13" stroke="var(--ink)" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join('');
    }
    if (bottom) {                                      // and at the far end a tail, and feet
      const d = left ? 1 : -1, tx = left ? x1 - 5 : x0 + 5;
      for (let k = 0; k < 4; k++) s += `<path d="M${tx} ${y + 2}q${d * (14 + k * 4)} ${-12 + k * 9} ${d * Math.min(40, left ? 594 - tx : tx - 6)} ${-20 + k * 15}" stroke="var(--${k % 2 ? 'rubric' : 'ink'})" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
      for (const f of [.36, .6]) { const x = x0 + (x1 - x0) * f; s += `<path d="M${x} ${y + 17}v15m-8 5l8-6l8 6" stroke="var(--ink)" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; }
    }
    return s;
  }
  function draw(focus) {
    // gather struck words into runs along a line, then join runs on neighbouring lines that lie under one another
    const runs = []; words.forEach((w, i) => { if (!struck.has(i)) return; const last = runs[runs.length - 1]; if (last && last.end === i - 1 && last.row === w.row) { last.items.push(w); last.end = i; } else runs.push({ row: w.row, items: [w], end: i, up: null, down: null }); });
    const span = r => [r.items[0].x, r.items[r.items.length - 1].x + r.items[r.items.length - 1].wide];
    let necks = '';
    for (const r of runs) for (const q of runs) if (q.row === r.row + 1 && !r.down && !q.up) { const [a, b] = span(r), [c, d] = span(q), lo = Math.max(a, c), hi = Math.min(b, d); if (hi - lo > -40) { r.down = q; q.up = r; const x = (lo + hi) / 2, y = r.items[0].y - 8; necks += `<path d="M${Math.max(a + 14, Math.min(b - 14, x))} ${y}C${x - 26} ${y + 26} ${x + 26} ${y + 44} ${Math.max(c + 14, Math.min(d - 14, x))} ${y + 70}" stroke="var(--ink)" stroke-width="21" fill="none" stroke-linecap="round"/><path d="M${x - 3} ${y + 22}C${x - 10} ${y + 34} ${x + 8} ${y + 44} ${x + 4} ${y + 54}" stroke="var(--field)" stroke-width="4" fill="none" stroke-linecap="round"/>`; } }
    let s = ''; for (let y = 98; y < 590; y += 74) s += `<path d="M34 ${y}H566" stroke="var(--ink)" stroke-width=".7" opacity=".35"/>`;
    s += words.map((w, i) => `<g role="button" tabindex="0" aria-pressed="${struck.has(i)}" aria-label="${w.w}" data-i="${i}"><rect x="${w.x - 6}" y="${w.y - 34}" width="${w.wide + 12}" height="48" fill="transparent"/><text x="${w.x}" y="${w.y}" font-size="35">${w.w}</text></g>`).join('');
    svg.innerHTML = s + `<g pointer-events="none">${necks}${runs.map((r, i) => creature(r.items, r.items[0].row + Math.round(r.items[0].x), !r.up, !r.down)).join('')}</g>`;
    if (focus !== undefined) svg.querySelector(`[data-i="${focus}"]`).focus({ preventScroll: true });
  }
  const strike = i => { struck.has(i) ? struck.delete(i) : struck.add(i); draw(i); };
  svg.addEventListener('click', e => { const g = e.target.closest('[data-i]'); if (g) strike(+g.dataset.i); });
  svg.addEventListener('keydown', e => { const g = e.target.closest('[data-i]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); strike(+g.dataset.i); } });
  plate.querySelector('button').addEventListener('click', () => { struck.clear(); draw(); });
  document.fonts.load('35px Caslon').then(lay, lay);
}
