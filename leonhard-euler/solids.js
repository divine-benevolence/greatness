// Corners less edges plus faces. The faces are found from the corners, and everything is counted, not looked up.
{
  const plate = document.getElementById('solids'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output'), tabs = [...plate.querySelectorAll('[data-kind]')];
  const G = (1 + Math.sqrt(5)) / 2, sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => a.map(v => v / Math.hypot(...a));
  const signs = p => p.reduce((out, v) => out.flatMap(q => v ? [[...q, v], [...q, -v]] : [[...q, 0]]), [[]]), cyc = p => [p, [p[1], p[2], p[0]], [p[2], p[0], p[1]]];
  function hull(V) {                                    // each face is a plane with every other corner on one side
    const F = [], seen = new Set();
    for (let a = 0; a < V.length; a++) for (let b = a + 1; b < V.length; b++) for (let c = b + 1; c < V.length; c++) {
      let n = cross(sub(V[b], V[a]), sub(V[c], V[a])); if (Math.hypot(...n) < 1e-6) continue; n = unit(n); let h = dot(n, V[a]); if (h < 0) { n = n.map(v => -v); h = -h; }
      if (V.some(v => dot(n, v) > h + 1e-6)) continue; const on = V.map((v, i) => i).filter(i => Math.abs(dot(n, V[i]) - h) < 1e-6), key = on.join(); if (seen.has(key)) continue; seen.add(key);
      const m = on.reduce((t, i) => t.map((v, k) => v + V[i][k] / on.length), [0, 0, 0]), u = unit(sub(V[on[0]], m)), w = cross(n, u); F.push(on.sort((i, j) => Math.atan2(dot(sub(V[i], m), w), dot(sub(V[i], m), u)) - Math.atan2(dot(sub(V[j], m), w), dot(sub(V[j], m), u)))); }
    return F;
  }
  const frame = () => { const V = [], F = []; for (const z of [-.42, .42]) for (const r of [1.5, .8]) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) V.push([x * r, y * r, z]); for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; F.push([k, n, 4 + n, 4 + k].reverse(), [8 + k, 8 + n, 12 + n, 12 + k], [k, n, 8 + n, 8 + k], [4 + k, 4 + n, 12 + n, 12 + k].reverse()); } return [V, F]; };
  const ico = [[0, 1, G], [0, -1, G]].flatMap(p => cyc(p)).flatMap(p => signs(p)), CORNERS = { pyramid: [[1, -.7, 1], [1, -.7, -1], [-1, -.7, 1], [-1, -.7, -1], [0, 1.15, 0]], cube: signs([1, 1, 1]), gem: ico, ball: [[0, 1, 3 * G], [1, 2 + G, 2 * G], [G, 2, 2 * G + 1]].flatMap(cyc).flatMap(signs) };
  const made = {}, solid = k => made[k] ??= (() => { if (k === 'frame') return frame(); const V = [...new Map(CORNERS[k].map(v => [v.map(x => x.toFixed(4)).join().replaceAll('-0.0000', '0.0000'), v])).values()]; return [V, hull(V)]; })();
  const NOTE = { pyramid: 'Always two.', cube: 'Always two.', gem: 'Always two. Kepler gave this one to the space between Venus and Earth.', ball: 'Always two, with twelve pentagons and twenty hexagons.', frame: 'With one hole through it, it is nought. The number knows about the hole.' };
  let kind = 'ball';
  function draw() {
    const [V, F] = solid(kind), a = dial.value * Math.PI / 180, b = -.42, big = Math.max(...V.map(v => Math.hypot(...v))), R = 158 / big;
    const P = V.map(([x, y, z]) => { const X = x * Math.cos(a) + z * Math.sin(a), Z = -x * Math.sin(a) + z * Math.cos(a); return [X * R, -(y * Math.cos(b) - Z * Math.sin(b)) * R * -1, (y * Math.sin(b) + Z * Math.cos(b)) * R]; }).map(([x, y, z]) => [300 + x, 186 - y, z]);
    const edges = new Map(); F.forEach(f => f.forEach((v, i) => { const w = f[(i + 1) % f.length]; edges.set([Math.min(v, w), Math.max(v, w)].join(), [v, w]); }));
    const faces = F.map(f => { const n = unit(cross(sub(P[f[1]], P[f[0]]), sub(P[f[2]], P[f[1]]))), m = f.reduce((t, i) => t + P[i][2], 0) / f.length; return { f, n: n[2] < 0 ? n.map(v => -v) : n, z: m, front: kind === 'frame' || m > 0 }; }).sort((p, q) => p.z - q.z);
    const path = f => 'M' + f.map(i => P[i][0].toFixed(1) + ' ' + P[i][1].toFixed(1)).join('L') + 'z'; let s = '', defs = '';
    if (kind !== 'frame') { const hidden = F.filter((_, i) => true); s += `<path d="${hidden.map(path).join('')}" fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="2 5"/>`; }
    const seen = kind === 'frame' ? faces : faces.filter(q => { const [p0, p1, p2] = q.f.map(i => P[i]), n = cross(sub(p1, p0), sub(p2, p1)), c = q.f.reduce((t, i) => t.map((v, k) => v + (P[i][k] - (k === 0 ? 300 : k === 1 ? 186 : 0))), [0, 0, 0]); return (dot(n, c) > 0 ? n[2] : -n[2]) > 0; });
    seen.forEach((q, i) => { const lit = Math.max(0, Math.min(1, .5 - q.n[0] * .45 - q.n[1] * .5)), dark = (q.f.length === 5 && kind === 'ball'); defs += `<clipPath id="face${i}"><path d="${path(q.f)}"/></clipPath>`; s += `<path d="${path(q.f)}" fill="var(--${dark ? 'ink' : 'white'})"/>`;
      if (!dark && lit < .8) { let h = ''; const ys = q.f.map(j => P[j][1]), xs = q.f.map(j => P[j][0]), x0 = Math.min(...xs), x1 = Math.max(...xs); for (let y = Math.floor((Math.min(...ys) - (x1 - x0) * .3) / 6) * 6; y < Math.max(...ys) + 6; y += 6) h += `M${x0 - 4} ${y + 4}L${x1 + 4} ${y + (x1 - x0) * .3}`; s += `<path clip-path="url(#face${i})" d="${h}" stroke="var(--ink)" stroke-width="${(3.6 * (.85 - lit) + .4).toFixed(1)}"/>`; }
      s += `<path d="${path(q.f)}" fill="none" stroke="var(--ink)" stroke-width="3.2" stroke-linejoin="round"/>`; });
    const n = [V.length, edges.size, F.length], X = [96, 240, 384, 520]; s += n.map((v, i) => `<text x="${X[i]}" y="424" font-size="44" text-anchor="middle">${v}</text><text x="${X[i]}" y="454" font-size="19" font-style="italic" text-anchor="middle">${['corners', 'edges', 'faces'][i]}</text>`).join('') + ['−', '+', '='].map((t, i) => `<text x="${(X[i] + X[i + 1]) / 2 + (i === 2 ? 4 : 0)}" y="422" font-size="36" text-anchor="middle">${t}</text>`).join('') + `<text x="${X[3]}" y="426" font-size="56" text-anchor="middle" style="fill:var(--rubric)">${n[0] - n[1] + n[2]}</text>`;
    svg.innerHTML = `<defs>${defs}</defs>${s}`; say.textContent = NOTE[kind]; tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.kind === kind));
  }
  plate.addEventListener('click', e => { if (e.target.dataset.kind) { kind = e.target.dataset.kind; draw(); } });
  dial.addEventListener('input', draw);
  draw();
}
