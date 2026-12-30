// The impossible triangle, as three honest beams at right angles that only seem to close.
{
  const plate = document.getElementById('tribar'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  const N = 5, blocks = [];
  for (let i = 0; i < N; i++) blocks.push([i, 0, 0]);
  for (let i = 0; i < N; i++) blocks.push([N, i, 0]);
  for (let i = 0; i <= N; i++) blocks.push([N, N, i]);
  const add = (a, b) => a.map((v, i) => v + b[i]), key = a => a.join();
  const solid = new Set(blocks.map(key)), axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

  const hatch = `<defs>
    <pattern id="mid" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="7" height="7" fill="var(--field)"/><path d="M0 3.5H7" stroke="var(--ink)" stroke-width="2.3"/></pattern>
    <pattern id="deep" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="6" height="6" fill="var(--field)"/><path d="M0 3H6" stroke="var(--ink)" stroke-width="4.4"/></pattern>
  </defs>`;

  function draw() {
    const turn = dial.value / 100, shut = turn === 0;
    const az = (45 + 118 * turn) * Math.PI / 180, el = Math.atan(Math.SQRT1_2) + .1 * Math.sin(turn * Math.PI);
    const right = [-Math.sin(az), Math.cos(az), 0], eye = [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)];
    const up = [-Math.cos(az) * Math.sin(el), -Math.sin(az) * Math.sin(el), Math.cos(el)];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    // keep the drawing centred as it opens
    const all = blocks.flatMap(b => [b, add(b, [1, 1, 1])]), span = v => { const d = all.map(p => dot(p, v)); return [Math.min(...d), Math.max(...d)]; }, mid = ([a, b]) => (a + b) / 2;
    const w = span(right), t = span(up), cx = mid(w), cy = mid(t), size = Math.min(530 / (t[1] - t[0]), 560 / (w[1] - w[0]), 78);
    const at = p => [(dot(p, right) - cx) * size, -(dot(p, up) - cy) * size].map(v => v.toFixed(1)).join(' ');
    // seen from exactly the right place, the far end and the near end count as one block
    const has = b => solid.has(key(b)) || (shut && (solid.has(key(add(b, [N, N, N]))) || solid.has(key(add(b, [-N, -N, -N])))));

    const block = b => axes.map((n, f) => {
      const s = Math.sign(dot(n, eye)), out = n.map(v => v * s);
      if (has(add(b, out))) return '';
      const u = axes[(f + 1) % 3], v = axes[(f + 2) % 3], o = add(b, s > 0 ? n : [0, 0, 0]);
      const c = [o, add(o, u), add(add(o, u), v), add(o, v)], fill = f === 2 ? 'var(--white)' : (f === 0) === (s > 0) ? 'url(#deep)' : 'url(#mid)';
      const open = d => !(has(add(b, d)) && !has(add(add(b, d), out))), neg = d => d.map(x => -x);
      const edges = [[0, 1, neg(v)], [1, 2, u], [2, 3, v], [3, 0, neg(u)]].filter(e => open(e[2])).map(e => `M${at(c[e[0]])}L${at(c[e[1]])}`).join('');
      return `<path d="M${c.map(at).join('L')}z" fill="${fill}" stroke="${fill}" stroke-width="1.2"/><path d="${edges}" stroke="var(--ink)" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
    }).join('');

    const order = blocks.filter(b => !(shut && key(b) === '0,0,0')).sort((a, b) => dot(a, eye) - dot(b, eye));
    let s = order.map(block).join('');
    if (shut) {                                        // the lie: one block drawn in front of the block in front of it
      const e = [N, N, N], hex = [[1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1], [1, 0, 1]].map(c => at(add(e, c)));
      s += `<clipPath id="lie"><path d="M${hex.join('L')}z"/></clipPath><g clip-path="url(#lie)">${block([1, 0, 0])}</g>`;
    }
    svg.innerHTML = hatch + `<g transform="rotate(90)">${s}</g>`;
    say.textContent = shut ? 'Every corner is a true right angle.' : 'The ends never touched. They only lined up from where you stood.';
  }
  dial.addEventListener('input', draw);
  draw();
}
