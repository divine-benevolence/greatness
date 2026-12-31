// The central limit theorem. The chances are worked out exactly, by adding one throw at a time.
{
  const plate = document.getElementById('heap'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output'), tabs = [...plate.querySelectorAll('[data-die]')];
  const DICE = { fair: [1, 1, 1, 1, 1, 1], loaded: [9, 5, 1, 1, 1, 3], ends: [1, 0, 0, 0, 0, 1] }; let die = 'ends';
  function draw() {
    const n = +dial.value, w = DICE[die], sum = w.reduce((a, b) => a + b), p = w.map(v => v / sum); let q = [1]; for (let k = 0; k < n; k++) { const r = Array(q.length + 5).fill(0); q.forEach((a, i) => p.forEach((b, j) => { r[i + j] += a * b; })); q = r; }
    const mean = q.reduce((t, v, i) => t + v * i, 0), sd = Math.sqrt(q.reduce((t, v, i) => t + v * (i - mean) ** 2, 0)), gap = die === 'ends' ? 5 : 1, bars = q.map((v, i) => [i, v]).filter(([i]) => i % gap === 0), lo = n < 4 ? -gap * .7 : mean - 4.1 * sd, hi = n < 4 ? q.length - 1 + gap * .7 : mean + 4.1 * sd, at = i => 30 + (i - lo) / (hi - lo) * 540, peak = Math.max(...q, gap / sd / Math.sqrt(2 * Math.PI)), H = 300 / peak, B = 350, W = 540 / (hi - lo) * gap;
    let s = ''; for (const [i, v] of bars) if (i >= lo && i <= hi && v > 0) { const x = at(i) - W * .42, h = v * H; s += `<rect x="${x.toFixed(1)}" y="${(B - h).toFixed(1)}" width="${(W * .84).toFixed(1)}" height="${h.toFixed(1)}" fill="var(--white)" stroke="var(--ink)" stroke-width="${W > 9 ? 2.6 : 1.2}"/>`; if (W > 12) for (let y = B - 6; y > B - h + 3; y -= 6) s += `<path d="M${(x + W * .5).toFixed(1)} ${y}h${(W * .34).toFixed(1)}" stroke="var(--ink)" stroke-width="1.5"/>`; if (W > 21) s += `<text x="${at(i)}" y="${B + 27}" font-size="19" text-anchor="middle">${i + n}</text>`; }
    let c = ''; for (let k = 0; k <= 160; k++) { const i = lo + (hi - lo) * k / 160; c += `${k ? 'L' : 'M'}${at(i).toFixed(1)} ${(B - H * gap / sd / Math.sqrt(2 * Math.PI) * Math.exp(-(((i - mean) / sd) ** 2) / 2)).toFixed(1)}`; }
    s += `<path d="M14 ${B}H586" stroke="var(--ink)" stroke-width="3"/><path d="${c}" fill="none" stroke="var(--rubric)" stroke-width="5" opacity="${n === 1 ? .35 : 1}"/>`;
    svg.innerHTML = s; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.die === die)); const off = Math.max(...bars.map(([i, v]) => Math.abs(v - gap / sd / Math.sqrt(2 * Math.PI) * Math.exp(-(((i - mean) / sd) ** 2) / 2)))) / peak;
    say.textContent = n === 1 ? 'One throw. The red line is the bell curve, and this looks nothing like it.' : off > .08 || n < 6 ? `${n} throws added together. The heap is moving towards the red line.` : `${n} throws added together. ${die === 'fair' ? 'The hill has arrived.' : 'The die is as crooked as ever, and the hill has arrived anyway.'}`;
  }
  plate.addEventListener('click', e => { if (e.target.dataset.die) { die = e.target.dataset.die; draw(); } });
  dial.addEventListener('input', draw);
  draw();
}
