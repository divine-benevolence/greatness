// A road with stones in it. Choose one and it is set aside. When the road is clear, something grows.
{
  const plate = document.getElementById('road'), svg = plate.querySelector('svg'), say = plate.querySelector('output'), WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  let seed = 1904; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  const edge = (y, side) => 300 + side * (52 + (y - 60) * .42) + 26 * Math.sin(y / 95);
  let s = '';
  for (let y = 40; y < 560; y += 7) {                                                       // the road, line by line, and the fields either side
    const l = edge(y, -1), r = edge(y, 1), w = .8 + (y - 40) / 260;
    s += `<path d="M${l.toFixed(1)} ${y}Q${((l + r) / 2).toFixed(1)} ${(y + 5).toFixed(1)} ${r.toFixed(1)} ${y}" fill="none" stroke="var(--white)" stroke-width="${(w * 1.7).toFixed(2)}"/>`;
    for (const [from, to] of [[0, l - 10], [r + 10, 600]]) for (let x = from + rnd() * 30; x < to - 8; x += 26 + rnd() * 40) s += `<path d="M${x.toFixed(1)} ${y}l${(8 + rnd() * 14).toFixed(1)} ${(rnd() * 2 - 1).toFixed(1)}" stroke="var(--ink)" stroke-width="${w.toFixed(2)}" opacity=".55"/>`;
  }
  for (const side of [-1, 1]) { let d = ''; for (let y = 36; y <= 560; y += 12) d += `${d ? 'L' : 'M'}${edge(y, side).toFixed(1)} ${y}`; s += `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="3"/>`; }
  s += '<path d="M0 37H600" stroke="var(--ink)" stroke-width="2.4"/><circle cx="432" cy="24" r="17" fill="none" stroke="var(--rubric)" stroke-width="3"/><path d="M400 37h64v12h-64z" fill="var(--field)"/><path d="M0 37H600" stroke="var(--ink)" stroke-width="2.4"/>';
  const stones = [[282, 96, 9], [330, 142, 11], [250, 196, 14], [352, 238, 15], [272, 292, 18], [205, 366, 21], [348, 352, 20], [300, 440, 25], [438, 470, 26]].map(([x, y, r]) => {
    const p = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 2 * Math.PI, k = r * (.82 + rnd() * .36); return [Math.cos(a) * k * 1.25, Math.sin(a) * k * .82]; }), side = x < edge(y, -1) / 2 + edge(y, 1) / 2 ? -1 : 1;
    let h = ''; for (let i = 0; i < 6; i++) h += `M${(r * (-.1 + i * .1)).toFixed(1)} ${(r * (.62 - i * .13)).toFixed(1)}L${(r * (.95 - i * .02)).toFixed(1)} ${(r * (.25 - i * .13)).toFixed(1)}`;
    return { x, y, r, to: edge(y, side) + side * (r * 1.6 + 12) - x, shape: 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'z', h };
  });
  svg.innerHTML = s + '<g id="sapling"></g>' + stones.map((t, i) => `<g role="button" tabindex="0" aria-label="Stone ${i + 1}" data-i="${i}" transform="translate(${t.x} ${t.y})"><circle r="${Math.max(24, t.r * 1.5)}" fill="transparent"/><path d="${t.shape}" fill="var(--ink)"/><path d="${t.shape}" fill="var(--field)" style="scale:.82"/><path d="${t.h}" stroke="var(--ink)" stroke-width="2.2"/></g>`).join('');
  let left = stones.length;
  function tell() {
    say.textContent = left === stones.length ? 'Nine stones. Pick one up.' : left ? `${WORDS[left]} left.` : 'The road is clear. No one will ever know that you did it.';
    if (left) return;
    let t = ''; const branch = (x, y, a, l, w) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; t += `<path d="M${x} ${y}L${X} ${Y}" stroke="var(--ink)" stroke-width="${w}" stroke-linecap="round"/>`; if (l < 9) { t += `<ellipse cx="${X}" cy="${Y}" rx="7" ry="3.6" transform="rotate(${a * 57.3} ${X} ${Y})" fill="var(--${rnd() < .5 ? 'white' : 'rubric'})" stroke="var(--ink)" stroke-width="1"/>`; return; } branch(X, Y, a - .35 - rnd() * .3, l * .74, w * .68); branch(X, Y, a + .3 + rnd() * .3, l * .72, w * .68); };
    branch(530, 330, -Math.PI / 2, 52, 8); branch(70, 250, -Math.PI / 2 + .05, 40, 6);
    svg.querySelector('#sapling').innerHTML = t;
  }
  const lift = g => { if (g.dataset.done) return; g.dataset.done = 1; const t = stones[g.dataset.i]; g.querySelectorAll('path').forEach(p => { p.style.transform = `translateX(${t.to}px)`; }); g.setAttribute('aria-disabled', 'true'); left--; tell(); };
  svg.addEventListener('click', e => { const g = e.target.closest('[role=button]'); if (g) lift(g); });
  svg.addEventListener('keydown', e => { const g = e.target.closest('[role=button]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); lift(g); } });
  tell();
}
