// The boat in the pool. Each order goes out as a ring of radio, and the boat obeys when the ring reaches it.
{
  const plate = document.getElementById('boat'), svg = plate.querySelector('svg'), say = plate.querySelector('output'), go = plate.querySelector('[data-do=go]'), BOX = [300, 486], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x = 210, y = 250, heading = -.5, rudder = 0, running = false, flash = 0, last, frame = 0; const rings = [], wake = [];
  let water = '<rect x="16" y="14" width="568" height="420" rx="26" fill="var(--ink)"/><rect x="28" y="26" width="544" height="396" rx="18" fill="var(--field)" stroke="var(--white)" stroke-width="2.500"/>';
  for (let k = 0; k < 46; k++) { const yy = 40 + k * 8.2; water += `<path d="M38 ${yy}` + Array.from({ length: 9 }, (_, i) => `q15 ${(k + i) % 2 ? 3 : -3} 29 0t29 0`).join('') + `" fill="none" stroke="var(--ink)" stroke-width=".9" opacity=".45"/>`; }
  const box = `<g stroke="var(--ink)" stroke-width="3"><path d="M${BOX[0] - 46} ${BOX[1] - 16}h92v42h-92z" fill="var(--white)"/><path d="M${BOX[0] + 30} ${BOX[1] - 16}v-34" stroke-width="4"/><circle cx="${BOX[0] + 30}" cy="${BOX[1] - 53}" r="5" fill="var(--rubric)"/></g>`;
  function draw() {
    const lit = flash > 0 && Math.floor(flash) % 2 === 1, deg = heading * 180 / Math.PI;
    let s = water + rings.map(r => `<circle cx="${BOX[0] + 30}" cy="${BOX[1] - 53}" r="${r.r}" fill="none" stroke="var(--spark)" stroke-width="${Math.max(1, 6 - r.r / 90)}" opacity="${Math.max(0, 1 - r.r / 620)}"/>`).join('');
    s += wake.map((w, i) => `<circle cx="${w[0]}" cy="${w[1]}" r="${4 + (wake.length - i) * .55}" fill="none" stroke="var(--white)" stroke-width="2" opacity="${(i / wake.length * .8).toFixed(2)}"/>`).join('');
    s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)})" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"><path d="M-49 0L-64 0" transform="rotate(${rudder * -32} -49 0)" stroke-width="6"/><path d="M58 0Q32-22-22-21Q-44-19-50-10V10Q-44 19-22 21Q32 22 58 0z" fill="var(--white)"/><path d="M40 0Q22-12-20-12H-38V12H-20Q22 12 40 0z" fill="var(--field)"/><path d="M-10 0H22" stroke-width="2"/>`;
    for (const lx of [-26, 16]) s += (lit ? Array.from({ length: 8 }, (_, k) => `<path d="M${lx} -10v-9" transform="rotate(${k * 45} ${lx} 0)" stroke="var(--spark)" stroke-width="4"/>`).join('') : '') + `<circle cx="${lx}" r="7.500" fill="var(--${lit ? 'spark' : 'ink'})"/>`;
    svg.innerHTML = s + '</g>' + box;
  }
  const far = () => Math.hypot(x - BOX[0] - 30, y - BOX[1] + 53);
  const orders = { left: () => { rudder = Math.max(-1, rudder - .5); say.textContent = rudder < 0 ? 'The rudder goes over to the left.' : 'The rudder comes back to the middle.'; }, right: () => { rudder = Math.min(1, rudder + .5); say.textContent = rudder > 0 ? 'The rudder goes over to the right.' : 'The rudder comes back to the middle.'; },
    go: () => { running = !running; go.textContent = running ? 'Stop' : 'Go'; say.textContent = running ? 'The screw turns. Steer it.' : 'It stops, and waits.'; }, ask: () => { flash = 8; say.textContent = 'Its lamps flash: one, two, three, four.'; } };
  function step(t) {
    const dt = Math.min(.05, (t - (last ?? t)) / 1000); last = t;
    for (const r of rings) { r.r += dt * 700; if (r.order && r.r > far()) { orders[r.order](); r.order = null; } }
    while (rings.length && rings[0].r > 640) rings.shift();
    if (running) {
      heading += rudder * dt * 1.15; x += Math.cos(heading) * 72 * dt; y += Math.sin(heading) * 72 * dt;
      const nx = Math.max(92, Math.min(508, x)), ny = Math.max(84, Math.min(364, y)); if (nx !== x || ny !== y) { heading += dt * 2.6 * (rudder || 1); x = nx; y = ny; }     // it bumps along the side of the pool
      if (!wake.length || Math.hypot(wake[wake.length - 1][0] - x, wake[wake.length - 1][1] - y) > 9) wake.push([x - Math.cos(heading) * 58, y - Math.sin(heading) * 58]); if (wake.length > 26) wake.shift();
    } else if (wake.length && Math.random() < .3) wake.shift();
    if (flash > 0) flash = Math.max(0, flash - dt * 4.4);
    draw(); frame = running || rings.length || flash > 0 || wake.length ? requestAnimationFrame(step) : (last = undefined, 0);
  }
  plate.querySelector('.tools').addEventListener('click', e => { const order = e.target.dataset.do; if (!order) return; if (calm) { orders[order](); if (order !== 'ask') { x = Math.max(92, Math.min(508, x + Math.cos(heading) * 30)); y = Math.max(84, Math.min(364, y + Math.sin(heading) * 30)); heading += rudder * .4; } running = false; draw(); return; } rings.push({ r: 4, order }, { r: -26 }, { r: -56 }); rings.forEach(r => { r.r = Math.max(0, r.r); }); if (!frame) frame = requestAnimationFrame(step); });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && running) { running = false; go.textContent = 'Go'; } }).observe(plate);
  draw();
}
