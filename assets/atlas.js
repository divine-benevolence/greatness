// The four plates of the welcome page. The facts are in people.js.
const byShort = Object.fromEntries(PEOPLE.map(p => [p.short, p])), link = p => `<a href="${p.id}/index.html">${p.name}</a>`, listed = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const STAR = r => Array.from({ length: 10 }, (_, k) => { const a = k * Math.PI / 5, q = k % 2 ? r * .44 : r; return `${k ? 'L' : 'M'}${(q * Math.sin(a)).toFixed(1)} ${(-q * Math.cos(a)).toFixed(1)}`; }).join('') + 'z';

// Where: a globe to turn, with a star where each of them was most active.
{
  const plate = document.getElementById('globe'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output'), rad = Math.PI / 180, C = 300, R0 = 272;
  const home = PEOPLE.map(p => ({ p, at: p.route.find(r => r[0] === p.star) })); let lon = 14, lat = 39, chosen = null, frame = 0;
  const scale = () => R0 * Math.exp(dial.value / 100 * Math.log(9));
  function project(la, lo, R) { const f = la * rad, l = (lo - lon) * rad, f0 = lat * rad, z = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l); return [C + R * Math.cos(f) * Math.sin(l), C - R * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l)), z]; }
  // the shading does not move with the globe, because the light does not: ruled lines that swell towards the lower right
  const ruled = (gap, from, most) => { let d = ''; for (let y = -R0 + gap / 2; y < R0; y += gap) { const w = Math.sqrt(R0 * R0 - y * y), top = [], low = []; for (let k = 0; k <= 26; k++) { const x = -w + 2 * w * k / 26, z = Math.sqrt(Math.max(0, R0 * R0 - x * x - y * y)) / R0, lit = -.5 * x / R0 - .5 * y / R0 + .7 * z, t = Math.max(0, from - lit) * most; top.push(`${(C + x).toFixed(1)} ${(C + y - t / 2).toFixed(2)}`); low.unshift(`${(C + x).toFixed(1)} ${(C + y + t / 2).toFixed(2)}`); } d += 'M' + top.concat(low).join('L') + 'z'; } return d; };
  svg.innerHTML = `<defs><clipPath id="round"><circle cx="${C}" cy="${C}" r="${R0}"/></clipPath><clipPath id="land"><path/></clipPath></defs><circle cx="${C}" cy="${C}" r="${R0}" fill="var(--sea)"/><path d="${ruled(6, 1.02, 3.4)}" fill="var(--ink)"/><g clip-path="url(#round)"><path class="net" fill="none" stroke="var(--ink)" stroke-width=".8" opacity=".5"/><path class="coast" fill="var(--white)" stroke="var(--ink)" stroke-width="1.7" stroke-linejoin="round"/><g clip-path="url(#land)"><path d="${ruled(6, .62, 3.6)}" fill="var(--ink)"/></g><g class="way"></g></g><circle cx="${C}" cy="${C}" r="${R0}" fill="none" stroke="var(--ink)" stroke-width="4"/><circle cx="${C}" cy="${C}" r="${R0 + 8}" fill="none" stroke="var(--ink)" stroke-width="1.5"/><g class="stars"></g>`;
  const coast = svg.querySelector('.coast'), land = svg.querySelector('#land path'), net = svg.querySelector('.net'), way = svg.querySelector('.way'), sky = svg.querySelector('.stars');
  function curve(points, R) { let d = '', on = false; for (const [la, lo] of points) { const [x, y, z] = project(la, lo, R); if (z > 0) { d += `${on ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; on = true; } else on = false; } return d; }
  function draw() {
    frame = 0; const R = scale(); let d = '';
    for (const ring of COASTS) { let any = false, s = ''; for (let i = 0; i < ring.length; i += 2) { let [x, y, z] = project(ring[i + 1], ring[i], R); if (z > 0) any = true; else { const h = Math.hypot(x - C, y - C) || 1; x = C + (x - C) / h * R; y = C + (y - C) / h * R; } s += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } if (any) d += s + 'z'; }
    coast.setAttribute('d', d); land.setAttribute('d', d);
    let n = ''; for (let l = -180; l < 180; l += 20) n += curve(Array.from({ length: 41 }, (_, k) => [-80 + k * 4, l]), R); for (let f = -60; f <= 60; f += 20) n += curve(Array.from({ length: 91 }, (_, k) => [f, -180 + k * 4]), R); net.setAttribute('d', n);
    // stars that would touch are eased apart; a fine line leads back to the true place
    const seen = home.map(h => { const [x, y, z] = project(h.at[1], h.at[2], R); return { ...h, x, y, tx: x, ty: y, z }; }).filter(h => h.z > .08 && Math.hypot(h.x - C, h.y - C) < R0 - 6);
    for (let k = 0; k < 60; k++) seen.forEach((a, i) => { seen.forEach((b, j) => { if (j <= i) return; let dx = b.x - a.x, dy = b.y - a.y, q = Math.hypot(dx, dy); if (q < 19) { if (q < .5) { dx = .6 + i * .1; dy = -.5; q = Math.hypot(dx, dy); } const m = (19 - q) / 2 / q * .6; a.x -= dx * m; a.y -= dy * m; b.x += dx * m; b.y += dy * m; } }); });
    // names stand in columns beside each cluster
    const left = new Set(seen), groups = []; while (left.size) { const g = [left.values().next().value]; left.delete(g[0]); for (const a of g) for (const b of [...left]) if (Math.hypot(a.x - b.x, a.y - b.y) < 62) { g.push(b); left.delete(b); } groups.push(g); }
    let s = '';
    for (const g of groups) {
      if (g.length === 2 || g.length === 3) { const xm = g.reduce((t, h) => t + h.x, 0) / g.length; [...g].sort((a, b) => a.x - b.x).forEach((h, i) => { h.right = 1; const up = xm > C; h.lx = Math.min(xm - 14, 478); h.ly = up ? Math.min(...g.map(q => q.ty)) - 34 - (g.length - 1 - i) * 24 : Math.max(...g.map(q => q.ty)) + 36 + i * 24; }); continue; }     // a pair or three: listed above or below
      const x0 = Math.min(...g.map(h => h.x)), x1 = Math.max(...g.map(h => h.x)), sorted = [...g].sort((a, b) => a.x - b.x), half = g.length > 1 ? Math.floor(g.length / 2) : x1 > 400 ? 1 : 0;
      [sorted.slice(0, half), sorted.slice(half)].forEach((side, right) => { side.sort((a, b) => a.y - b.y); const gap = 24, mid = side.reduce((t, h) => t + h.y, 0) / (side.length || 1); let prev = -1e9; side.forEach((h, i) => { h.ly = g.length > 3 ? mid + (i - (side.length - 1) / 2) * gap : Math.max(h.y, prev + gap); prev = h.ly; h.lx = right ? x1 + (g.length > 3 ? 40 : 18) : x0 - (g.length > 3 ? 40 : 18); h.right = right; }); });
    }
    for (const h of seen) {
      const on = chosen === h.p, dim = chosen && !on, r = on ? 17 : 11;
      if (Math.hypot(h.x - h.tx, h.y - h.ty) > 2) s += `<path d="M${h.tx} ${h.ty}L${h.x} ${h.y}" stroke="var(--ink)" stroke-width="1.4"/>`;
      if (!dim && !on) s += `<path d="M${h.x} ${h.y}L${h.lx + (h.right ? -5 : 5)} ${h.ly}" stroke="var(--ink)" stroke-width="1"/>`;
      s += `<g data-who="${h.p.short}" role="button" tabindex="0" aria-label="${h.p.name}, ${h.p.star}"><circle cx="${h.x}" cy="${h.y}" r="15" fill="transparent"/><path transform="translate(${h.x.toFixed(1)} ${h.y.toFixed(1)})" d="${STAR(r)}" fill="#f2c63f" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" opacity="${dim ? .45 : 1}"/>`;
      if (!dim && !on) s += `<text class="tag" x="${h.lx}" y="${h.ly + 6}" font-size="19" text-anchor="${h.right ? 'start' : 'end'}" style="paint-order:stroke;stroke:var(--white);stroke-width:5px;stroke-linejoin:round">${h.p.short}</text>`;
      s += '</g>';
    }
    let w = '';
    if (chosen) { const pts = []; const legs = chosen.route; legs.forEach((a, i) => { if (!i) return; const b = legs[i - 1]; for (let k = 0; k <= 30; k++) { const u = k / 30, v = q => [Math.cos(q[1] * rad) * Math.cos(q[2] * rad), Math.cos(q[1] * rad) * Math.sin(q[2] * rad), Math.sin(q[1] * rad)], A = v(b), B = v(a), m = A.map((c, j) => c * (1 - u) + B[j] * u), l = Math.hypot(...m); pts.push([Math.asin(m[2] / l) / rad, Math.atan2(m[1], m[0]) / rad]); } });
      w = `<path d="${curve(pts, R)}" fill="none" stroke="var(--rubric)" stroke-width="3.5" stroke-dasharray="8 5"/>`; const put = [];
      legs.map(q => [q[0], ...project(q[1], q[2], R)]).filter(q => q[3] > 0).sort((a, b) => a[2] - b[2]).forEach(([t, x, y]) => { let ty = y + 6; while (put.some(o => Math.abs(o[0] - x) < 150 && Math.abs(o[1] - ty) < 20)) ty += 4; put.push([x, ty]); const flip = x > 420; w += `<circle cx="${x}" cy="${y}" r="5.5" fill="var(--rubric)" stroke="var(--white)" stroke-width="2"/><text x="${x + (flip ? -20 : 20)}" y="${ty}" font-size="19" text-anchor="${flip ? 'end' : 'start'}"${t === chosen.star ? ' font-weight="700"' : ' font-style="italic"'} style="paint-order:stroke;stroke:var(--white);stroke-width:5px;stroke-linejoin:round">${t}</text>`; }); }
    way.innerHTML = w; sky.innerHTML = s;
  }
  const later = () => { if (!frame) frame = requestAnimationFrame(draw); };
  function choose(p) { chosen = chosen === p ? null : p; say.innerHTML = chosen ? `${link(p)}, ${p.star}. ${p.why}` : 'Turn the globe, and press a star.'; if (chosen) fly(p); else later(); }
  function fly(p) {                                     // turn to face the whole of the journey, at a height that fits it
    const la = p.route.map(r => r[1]), lo = p.route.map(r => r[2]), to = [(Math.min(...lo) + Math.max(...lo)) / 2, (Math.min(...la) + Math.max(...la)) / 2], wide = Math.max((Math.max(...lo) - Math.min(...lo)) * Math.cos(to[1] * rad), Math.max(...la) - Math.min(...la), 5), zoom = Math.max(0, Math.min(100, Math.log(Math.max(1, 62 / wide)) / Math.log(9) * 100)), from = [lon, lat, +dial.value], start = performance.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (wide > 60) to[1] += 10; const step = t => { const u = still ? 1 : Math.min(1, (t - start) / 900), e = u * u * (3 - 2 * u); lon = from[0] + (to[0] - from[0]) * e; lat = from[1] + (to[1] - from[1]) * e; dial.value = from[2] + (zoom - from[2]) * e; draw(); if (u < 1 && chosen === p) requestAnimationFrame(step); }; requestAnimationFrame(step);
  }
  let drag = null;
  svg.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, lon, lat, moved: 0, who: e.target.closest('[data-who]')?.dataset.who }; });
  addEventListener('pointermove', e => { if (!drag) return; const k = 600 / svg.getBoundingClientRect().width / scale() / rad, dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.hypot(dx, dy)); if (drag.moved > 4) { lon = drag.lon - dx * k; lat = Math.max(-75, Math.min(75, drag.lat + dy * k)); later(); } });
  addEventListener('pointerup', () => { if (drag && drag.moved <= 4 && drag.who) choose(byShort[drag.who]); drag = null; }); addEventListener('pointercancel', () => { drag = null; });
  svg.addEventListener('keydown', e => { const g = e.target.closest('[data-who]'), k = 8 * R0 / scale(); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(byShort[g.dataset.who]); return; } const m = { ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, k], ArrowDown: [0, -k] }[e.key]; if (m) { e.preventDefault(); lon += m[0]; lat = Math.max(-75, Math.min(75, lat + m[1])); later(); } });
  dial.addEventListener('input', later);
  plate.querySelector('button').addEventListener('click', () => { chosen = null; lon = 14; lat = 39; dial.value = 0; say.textContent = 'Turn the globe, and press a star.'; draw(); });
  draw();
}

// When: every life on one line, by the calendar or by age.
{
  const plate = document.getElementById('when'), box = plate.querySelector('.lives'), dial = plate.querySelector('input'), word = plate.querySelector('label span'), say = plate.querySelector('output'), tabs = [...plate.querySelectorAll('[data-mode]')], NOW = new Date().getFullYear(), Y0 = 1240, Y1 = 2040, A1 = 128;
  box.innerHTML = `<div class="ticks"></div><div class="now"></div><ol>${PEOPLE.map(p => `<li class="${p.died ? '' : 'living'}"><i class="bar"></i>${p.mark ? `<svg viewBox="-13 -13 26 26" aria-hidden="true"><path d="${STAR(11)}"/></svg>` : ''}<a href="${p.id}/index.html">${p.short}</a></li>`).join('')}</ol>`;
  const rows = [...box.querySelectorAll('li')], line = box.querySelector('.now'); let mode = 'year';
  const x = v => (mode === 'year' ? (v - Y0) / (Y1 - Y0) : v / A1) * 100;
  function lay() {
    box.querySelector('.ticks').innerHTML = (mode === 'year' ? [1300, 1400, 1500, 1600, 1700, 1800, 1900, 2000] : [0, 20, 40, 60, 80, 100]).map(v => `<div class="tick" style="left:${x(v)}%"><span>${v}</span></div>`).join('');
    PEOPLE.forEach((p, i) => { const end = p.died ?? NOW, a = mode === 'year' ? p.born : 0, b = mode === 'year' ? end : end - p.born, [bar, ...rest] = rows[i].children, name = rest.at(-1), before = mode === 'year' && p.born > 1650, m = p.mark && (mode === 'year' ? p.mark[0] : p.mark[1]);
      bar.style.left = x(a) + '%'; bar.style.width = x(b) - x(a) + '%'; if (p.mark) rest[0].style.left = x(m) + '%'; rows[i].classList.toggle('before', before); name.style.left = x(before ? a : Math.max(b, m || 0)) + (m && m > b ? 1.5 : 0) + '%'; });
    tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.mode === mode)); word.textContent = mode === 'year' ? 'Year' : 'Age'; read();
  }
  function read() {
    const v = +dial.value; line.style.left = x(v) + '%'; const alive = [], did = [], done = [];
    PEOPLE.forEach((p, i) => { const end = p.died ?? NOW, on = mode === 'year' ? v >= p.born && v <= end : v <= end - p.born, m = p.mark && (mode === 'year' ? p.mark[0] : p.mark[1]); rows[i].classList.toggle('on', on); rows[i].classList.toggle('done', !!m && m <= v); if (on) alive.push(p.short); if (m === v) did.push(p); if (m && m <= v) done.push(p.short); });
    const news = did.map(p => `${p.short} ${p.mark[2]}`).join(' ');
    say.textContent = mode === 'year' ? `${v}. ${news || (alive.length ? `Alive: ${listed(alive)}.` : 'None of them is alive.')}` : v === 0 ? 'Everyone sets out together.' : `At ${v}. ${news || (done.length ? `${done.length} of ${PEOPLE.filter(p => p.mark).length} have reached their star.` : 'Nobody has done it yet.')}`;
  }
  plate.addEventListener('click', e => { const m = e.target.dataset.mode; if (!m) return; mode = m; [dial.min, dial.max] = m === 'year' ? [1265, NOW] : [0, 95]; dial.value = m === 'year' ? 1905 : 26; lay(); });
  dial.addEventListener('input', read); dial.max = NOW; dial.value = 1905; lay();
}

// What: who worked at what.
{
  const plate = document.getElementById('what'), table = plate.querySelector('table'), say = plate.querySelector('output'), first = say.innerHTML;
  table.innerHTML = `<caption hidden>What each person worked at</caption><thead><tr><th></th>${FIELDS.map((f, i) => `<th scope="col"><button type="button" data-field="${i}">${f}</button></th>`).join('')}</tr></thead><tbody>${PEOPLE.map((p, i) => `<tr data-row="${i}"><th scope="row"><a href="${p.id}/index.html">${p.short}</a></th>${FIELDS.map((f, j) => { const w = p.works[f]; return `<td data-field="${j}">${w ? `<i class="w${w}" role="img" aria-label="${w === 2 ? 'main work' : 'also'}"></i>` : ''}</td>`; }).join('')}</tr>`).join('')}</tbody>`;
  const cells = [...table.querySelectorAll('td')], rows = [...table.querySelectorAll('tbody tr')], lower = f => f[0].toLowerCase() + f.slice(1); let held = null;
  const clear = () => { cells.forEach(c => c.classList.remove('lit')); rows.forEach(r => r.classList.remove('row')); };
  function field(j) { clear(); const f = FIELDS[j]; rows.forEach((r, i) => { if (PEOPLE[i].works[f]) r.children[j + 1].classList.add('lit'); }); const main = PEOPLE.filter(p => p.works[f] === 2).map(p => p.short), also = PEOPLE.filter(p => p.works[f] === 1).map(p => p.short); say.textContent = `${f}. ${listed(main)}${also.length ? `, and also ${listed(also)}` : ''}.`; }
  function person(i) { clear(); const p = PEOPLE[i]; rows[i].classList.add('row'); FIELDS.forEach((f, j) => { if (p.works[f]) rows[i].children[j + 1].classList.add('lit'); }); const main = FIELDS.filter(f => p.works[f] === 2).map(lower), also = FIELDS.filter(f => p.works[f] === 1).map(lower); say.innerHTML = `${link(p)}: ${listed(main)}${also.length ? `, and also ${listed(also)}` : ''}.`; }
  const rest = () => { if (held !== null) field(held); else { clear(); say.innerHTML = first; } };
  const over = e => { const b = e.target.closest('button'), r = e.target.closest('tbody tr'); if (b) field(+b.dataset.field); else if (r) person(+r.dataset.row); };
  table.addEventListener('pointerover', over); table.addEventListener('focusin', over); table.addEventListener('pointerleave', rest);
  table.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { held = held === +b.dataset.field ? null : +b.dataset.field; if (held !== null) field(held); } });
}

// Who: the threads between them. To the right, who built on whom. To the left, who met and who argued.
{
  const plate = document.getElementById('threads'), svg = plate.querySelector('svg'), say = plate.querySelector('output'), H = 36, X = 290, y = s => 26 + PEOPLE.findIndex(p => p.short === s) * H, HALF = 70; let at = -1, who = null;
  function draw() {
    const live = THREADS.filter((t, i) => who ? t.includes(who) : at < 0 || i === at), near = new Set(live.flatMap(t => t.slice(0, 2))), some = who || at >= 0; let s = '';
    [...THREADS].sort((a, b) => live.includes(a) - live.includes(b)).forEach(t => { const on = live.includes(t), [a, b, kind] = t, ya = y(a), yb = y(b), side = kind === 'led' ? 1 : -1, x = X + side * HALF, bow = side * Math.min(side > 0 ? 238 : 210, 22 + (yb - ya) * (side > 0 ? .47 : .75)), d = `M${x} ${ya}C${x + bow} ${ya} ${x + bow} ${yb} ${x} ${yb}`;
      s += `<g data-thread="${THREADS.indexOf(t)}" opacity="${some && !on ? .16 : 1}"><path d="${d}" fill="none" stroke="transparent" stroke-width="14"/><path d="${d}" fill="none" stroke="var(--${kind === 'led' ? 'ink' : 'rubric'})" stroke-width="${some && on ? 5 : 2.6}"${kind === 'argued' ? ' stroke-dasharray="3 7" stroke-linecap="round"' : ''}/>` + (kind === 'led' ? `<path d="M${x} ${yb}l13-7v14z" fill="var(--ink)"/>` : `<circle cx="${x}" cy="${ya}" r="4.5" fill="var(--rubric)"/><circle cx="${x}" cy="${yb}" r="4.5" fill="var(--rubric)"/>`) + '</g>'; });
    PEOPLE.forEach(p => { const v = y(p.short), on = who === p.short || (at >= 0 && near.has(p.short)); s += `<a href="${p.id}/index.html" data-who="${p.short}"><rect x="${X - HALF + 4}" y="${v - 16}" width="${HALF * 2 - 8}" height="32" fill="var(--${on ? 'ink' : 'field'})"/><text x="${X}" y="${v + 6.5}" font-size="20" text-anchor="middle" opacity="${some && !near.has(p.short) && who !== p.short ? .45 : 1}"${on ? ' style="fill:var(--white)"' : ''}>${p.short}</text></a>`; });
    s += `<g font-size="17" font-style="italic"><text x="586" y="22" text-anchor="end">built on</text><text x="6" y="22" style="fill:var(--rubric)">met, or shared a source</text><text x="6" y="44" style="fill:var(--rubric)">argued (dotted)</text></g>`;
    svg.innerHTML = s;
    if (at >= 0) say.textContent = THREADS[at][3]; else if (who) { const from = THREADS.filter(t => t[1] === who && t[2] === 'led').map(t => t[0]), to = THREADS.filter(t => t[0] === who && t[2] === 'led').map(t => t[1]), other = THREADS.filter(t => t.includes(who) && t[2] !== 'led').map(t => t[t[0] === who ? 1 : 0]); say.textContent = `${who}. ` + [from.length && `Built on ${listed(from)}.`, to.length && `Led to ${listed(to)}.`, other.length && `Tied to ${listed(other)}.`].filter(Boolean).join(' '); } else say.textContent = `${THREADS.length} threads. Point at a name, or follow them one at a time.`;
  }
  const pick = (w, i) => { if (w === who && i === at) return; who = w; at = i; draw(); };
  svg.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const n = e.target.closest('[data-who]'), t = e.target.closest('[data-thread]'); if (n) pick(n.dataset.who, -1); else if (t) pick(null, +t.dataset.thread); });
  svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') pick(null, -1); });
  svg.addEventListener('click', e => { const t = e.target.closest('[data-thread]'); if (t) pick(null, +t.dataset.thread); });
  plate.querySelector('button').addEventListener('click', () => pick(null, (at + 1) % THREADS.length));
  draw();
}
