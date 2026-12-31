// A bend with and without Euler's spiral. The road is built by adding up its own curvature, step by step.
{
  const plate = document.getElementById('road'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output'), tabs = [...plate.querySelectorAll('[data-how]')], N = 600, TURN = 2.5;
  const steer = (how, u) => { const a = .26, b = .74, e = how === 'ease' ? .17 : 0; return e ? Math.max(0, Math.min(1, (u - a) / e, (b - u) / e)) : +(u >= a && u <= b); };
  const lay = how => { let x = 0, y = 0, t = -.95, area = 0; for (let i = 0; i < N; i++) area += steer(how, i / N) / N; const pts = []; for (let i = 0; i <= N; i++) { pts.push([x, y, t]); t += steer(how, i / N) / area * TURN / N; x += Math.cos(t) * 860 / N; y += Math.sin(t) * 860 / N; }
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), k = Math.min(500 / (Math.max(...xs) - Math.min(...xs)), 250 / (Math.max(...ys) - Math.min(...ys))), ox = 300 - (Math.max(...xs) + Math.min(...xs)) / 2 * k, oy = 156 - (Math.max(...ys) + Math.min(...ys)) / 2 * k; return pts.map(p => [p[0] * k + ox, p[1] * k + oy, p[2]]); };
  const ROAD = { jerk: lay('jerk'), ease: lay('ease') }, line = p => 'M' + p.filter((_, i) => i % 4 === 0).map(q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('L'); let how = 'ease';
  function draw() {
    const u = dial.value / 1000, P = ROAD[how], [x, y, t] = P[Math.round(u * N)], w = steer(how, u); let s = '';
    for (let k = 0; k < 40; k++) s += `<path d="M${(k * 97) % 590} ${14 + (k * 53) % 290}q5-9 10 0m2 0q4-7 8 0" fill="none" stroke="var(--ink)" stroke-width="1.4" opacity=".55"/>`;
    s += `<path d="${line(P)}" fill="none" stroke="var(--ink)" stroke-width="50"/><path d="${line(P)}" fill="none" stroke="var(--white)" stroke-width="43"/><path d="${line(P)}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="13 11"/>`;
    s += `<path d="${line(P.filter((_, i) => steer(how, i / N) > 0 && steer(how, i / N) < 1))}" fill="none" stroke="none"/>`;
    s += `<g transform="translate(${x} ${y}) rotate(${t * 180 / Math.PI})" stroke="var(--ink)" stroke-width="2.5"><g fill="var(--ink)"><rect x="-19" y="-15" width="11" height="6"/><rect x="-19" y="9" width="11" height="6"/><rect x="8" y="-15" width="11" height="6" transform="rotate(${w * 24} 13 -12)"/><rect x="8" y="9" width="11" height="6" transform="rotate(${w * 24} 13 12)"/></g><rect x="-26" y="-12" width="52" height="24" rx="8" fill="var(--rubric)"/><path d="M-12-8h22v16h-22z" fill="var(--white)"/><path d="M-3-8v16" /></g>`;
    s += `<g transform="translate(86 412) rotate(${w * 105})" fill="none" stroke="var(--ink)"><circle r="54" stroke-width="13"/><circle r="54" stroke="var(--white)" stroke-width="6"/><path d="M-50 0H50M0 0V50" stroke-width="11"/><circle r="13" fill="var(--rubric)" stroke-width="3.5"/></g>`;
    let g = ''; for (let i = 0; i <= 300; i++) g += `${i ? 'L' : 'M'}${190 + i * 1.3} ${462 - steer(how, i / 300) * 74}`;
    s += `<path d="M190 462H584" stroke="var(--ink)" stroke-width="1.5"/><path d="${g}" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/><circle cx="${190 + u * 390}" cy="${462 - w * 74}" r="9" fill="var(--rubric)" stroke="var(--white)" stroke-width="2.5"/><text x="190" y="362" font-size="19" font-style="italic">how far the wheel is turned</text>`;
    svg.innerHTML = s; tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.how === how));
    say.textContent = how === 'jerk' ? 'A straight road and a piece of a circle. The wheel would have to jump over in no time at all. Nobody can, so the car swings out.' : 'The bend tightens steadily, and so does your hand. You have driven his curve today without noticing.';
  }
  plate.addEventListener('click', e => { if (e.target.dataset.how) { how = e.target.dataset.how; draw(); } });
  dial.addEventListener('input', draw);
  draw();
}
