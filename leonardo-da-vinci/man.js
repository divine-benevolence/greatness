// The Vitruvian Man, from Leonardo's own instructions. Height 400: a square 400 on a side, a circle about the navel.
{
  const plate = document.getElementById('man'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  const H = 430, FOOT = 548, X = 300, NAVEL = FOOT - .6075 * H, R = .6075 * H, TOP = FOOT - H, SHOULDER = TOP + .18 * H, HIP = FOOT - .5 * H;
  const limb = (x, y, a, parts) => {                    // a limb of tapering pieces, hatched on its shaded side
    let s = '', h = '', px = x, py = y; const u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]]; let left = [], right = [];
    for (const [l, w0, w1] of parts) { left.push([px + n[0] * w0, py + n[1] * w0], [px + u[0] * l * .5 + n[0] * (w0 + w1) * .56, py + u[1] * l * .5 + n[1] * (w0 + w1) * .56]); right.push([px - n[0] * w0, py - n[1] * w0], [px + u[0] * l * .5 - n[0] * (w0 + w1) * .52, py + u[1] * l * .5 - n[1] * (w0 + w1) * .52]);
      for (let t = 4; t < l; t += 5) { const w = w0 + (w1 - w0) * t / l, q = [px + u[0] * t, py + u[1] * t]; h += `M${(q[0] + n[0] * w * .95).toFixed(1)} ${(q[1] + n[1] * w * .95).toFixed(1)}L${(q[0] + n[0] * w * .1 + u[0] * 2).toFixed(1)} ${(q[1] + n[1] * w * .1 + u[1] * 2).toFixed(1)}`; } px += u[0] * l; py += u[1] * l; }
    const pts = [...left, [px, py], ...right.reverse()], d = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return `${i ? 'Q' + p.map(v => v.toFixed(1)).join(' ') : 'M' + p.map(v => v.toFixed(1)).join(' ') + 'L'} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; }).join('');
    return `<path d="${d}z" fill="var(--white)" stroke="var(--ink)" stroke-width="2.6"/><path d="${h}" stroke="var(--ink)" stroke-width="1"/>`;
  };
  function man(t, ghost) {
    const lift = Math.asin((SHOULDER - TOP) / (.5 * H - 48)) * t, spread = Math.acos(1 - 2 / 14) * t; let s = '';
    for (const d of [-1, 1]) {
      const a = d > 0 ? -lift : Math.PI + lift, b = Math.PI / 2 - d * (spread + .035 * (1 - t));
      s += limb(X + d * 20, HIP - 6, b, [[.245 * H, 23, 15], [.225 * H, 17, 9], [.04 * H, 10, 11]]) + limb(X + d * 48, SHOULDER + 8 * (1 - t) - 2, a, [[.17 * H, 14, 11], [.13 * H, 12, 7.5], [.0885 * H, 8.5, 4]]);
    }
    s += `<path d="M${X - 53} ${SHOULDER - 9}Q${X - 20} ${SHOULDER - 22} ${X - 13} ${SHOULDER - 26}H${X + 13}Q${X + 20} ${SHOULDER - 22} ${X + 53} ${SHOULDER - 9}Q${X + 50} ${SHOULDER + 40} ${X + 38} ${NAVEL - 8}Q${X + 40} ${HIP - 20} ${X + 43} ${HIP + 10}Q${X} ${HIP + 32} ${X - 43} ${HIP + 10}Q${X - 40} ${HIP - 20} ${X - 38} ${NAVEL - 8}Q${X - 50} ${SHOULDER + 40} ${X - 53} ${SHOULDER - 9}z" fill="var(--white)" stroke="var(--ink)" stroke-width="2.6"/>`;
    for (let y = SHOULDER; y < HIP + 8; y += 5) { const w = 47 - 9 * Math.sin((y - SHOULDER) / (HIP - SHOULDER) * Math.PI * .9); s += `<path d="M${X + w - 2} ${y}L${X + w - 17 - 6 * Math.sin(y / 9)} ${y + 3}" stroke="var(--ink)" stroke-width="1"/>`; }
    s += `<path d="M${X - 40} ${SHOULDER + 34}Q${X - 20} ${SHOULDER + 46} ${X - 2} ${SHOULDER + 36}Q${X + 20} ${SHOULDER + 46} ${X + 40} ${SHOULDER + 34}M${X} ${SHOULDER + 6}V${NAVEL - 8}M${X - 24} ${SHOULDER + 62}Q${X} ${SHOULDER + 74} ${X + 24} ${SHOULDER + 62}M${X - 25} ${SHOULDER + 82}Q${X} ${SHOULDER + 90} ${X + 25} ${SHOULDER + 82}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`;
    s += `<path d="M${X - 43} ${HIP - 14}Q${X} ${HIP + 4} ${X + 43} ${HIP - 14}L${X + 45} ${HIP + 12}Q${X + 20} ${HIP + 30} ${X} ${HIP + 34}Q${X - 20} ${HIP + 30} ${X - 45} ${HIP + 12}z" fill="var(--field)" stroke="var(--ink)" stroke-width="2.2"/><path d="M${X - 30} ${HIP - 6}q14 20 26 34M${X + 8} ${HIP - 4}q-4 20-6 34M${X + 34} ${HIP - 8}q-10 22-24 34" fill="none" stroke="var(--ink)" stroke-width="1.2"/>`;
    const hy = TOP + 27; s += `<path d="M${X - 11} ${hy + 18}V${SHOULDER - 24}H${X + 11}V${hy + 18}" fill="var(--white)" stroke="var(--ink)" stroke-width="2.2"/><path d="M${X - 19} ${hy + 24}C${X - 34} ${hy + 8} ${X - 28} ${TOP - 1} ${X} ${TOP}S${X + 34} ${hy + 8} ${X + 19} ${hy + 24}z" fill="var(--ink)"/><path d="M${X - 16} ${hy - 4}Q${X} ${hy - 16} ${X + 16} ${hy - 4}Q${X + 18} ${hy + 14} ${X} ${hy + 27}Q${X - 18} ${hy + 14} ${X - 16} ${hy - 4}z" fill="var(--white)" stroke="var(--ink)" stroke-width="2"/><path d="M${X - 10} ${hy + 1}h7M${X + 3} ${hy + 1}h7M${X} ${hy + 1}v9l-3 1M${X - 5} ${hy + 17}h10" stroke="var(--ink)" stroke-width="1.7" fill="none"/>`;
    return s + `<circle cx="${X}" cy="${NAVEL}" r="2.6" fill="var(--ink)"/>`;
  }
  function draw() {
    const t = dial.value / 100, sq = t < .04, ci = t > .96;
    let s = `<rect x="${X - H / 2}" y="${TOP}" width="${H}" height="${H}" fill="none" stroke="var(--${sq ? 'rubric' : 'ink'})" stroke-width="${sq ? 5.5 : 2}"/><circle cx="${X}" cy="${NAVEL}" r="${R}" fill="none" stroke="var(--${ci ? 'rubric' : 'ink'})" stroke-width="${ci ? 5.5 : 2}"/>`;
    s += man(t); if (ci) s += `<path d="M${X - 8} ${NAVEL}h16M${X} ${NAVEL - 8}v16" stroke="var(--rubric)" stroke-width="2.6"/>`;
    if (sq) s += `<path d="M${X - H / 2} ${TOP}L${X + H / 2} ${FOOT}M${X + H / 2} ${TOP}L${X - H / 2} ${FOOT}" stroke="var(--rubric)" stroke-width="1.4" stroke-dasharray="3 7"/>`;
    svg.innerHTML = s;
    say.textContent = sq ? 'As wide as he is tall. Arms level, he fills the square, and its centre is at the top of his legs.' : ci ? 'Fingertips level with the top of his head, lower by a fourteenth. Now he touches the circle, and its centre is his navel.' : 'Between the two, he fits neither.';
  }
  dial.addEventListener('input', draw);
  draw();
}
