// The self-supporting bridge. Poles run over one beam and under the next, and their own weight locks them.
{
  const plate = document.getElementById('bridge'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  const N = 7, R = 392, CX = 262, CY = 668, OUT = [74, -34], HALF = 6.4;          // beams lie on an arch; OUT is the way into the picture
  const beam = i => { const a = -Math.PI / 2 + (i - (N + 1) / 2) * .158; return [CX + R * Math.cos(a), CY + R * Math.sin(a) + 32]; };
  const pole = (p, q, w) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = [-u[1] * w, u[0] * w], a = [p[0] - u[0] * 15, p[1] - u[1] * 15], b = [q[0] + u[0] * 15, q[1] + u[1] * 15]; let h = '';
    for (const k of [.1, .45, .75]) h += `M${a[0] + n[0] * k + u[0] * 6} ${a[1] + n[1] * k + u[1] * 6}L${b[0] + n[0] * k - u[0] * (6 + 14 * k)} ${b[1] + n[1] * k - u[1] * (6 + 14 * k)}`;
    return `<path d="M${a[0] - n[0]} ${a[1] - n[1]}L${b[0] - n[0]} ${b[1] - n[1]}L${b[0] + n[0]} ${b[1] + n[1]}L${a[0] + n[0]} ${a[1] + n[1]}z" fill="var(--white)" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round"/><path d="${h}" stroke="var(--ink)" stroke-width="1.2"/>`; };
  const shift = (p, k) => [p[0] + OUT[0] * k, p[1] + OUT[1] * k];
  function draw() {
    const laid = +dial.value; let s = '';
    for (let k = 0; k < 11; k++) s += `<path d="M${30 + (k * 53) % 90} ${404 + k * 6}Q${200 + k * 12} ${398 + k * 6 + 5 * Math.sin(k)} ${548 - (k * 31) % 70} ${404 + k * 6}" fill="none" stroke="var(--ink)" stroke-width="${1 + k * .12}" opacity=".7"/>`;
    s += '<path d="M0 392H40L128 350H0zM508 392H600V350H594z" fill="var(--field)" stroke="var(--ink)" stroke-width="2.4"/><path d="M0 392H40Q56 394 60 410L70 470H0zM600 392H508Q492 394 488 410L478 470H600z" fill="var(--field)" stroke="var(--ink)" stroke-width="3.5"/>' + Array.from({ length: 9 }, (_, k) => `<path d="M${4 + k * 2} ${402 + k * 7}h${22 + k % 3 * 7}M${520 + k * 3} ${402 + k * 7}h${46 - k % 3 * 8}" stroke="var(--ink)" stroke-width="1.4"/>`).join('');
    const on = i => i <= laid;                          // pole i has its middle under beam i, its ends over beams i-1 and i+1
    const low = i => [beam(i)[0], beam(i)[1]], rail = (i, k) => pole(shift([beam(i - 1)[0], beam(i - 1)[1] - 8], k), shift([beam(i + 1)[0], beam(i + 1)[1] - 8], k), HALF);
    const cross = i => { const a = shift(low(i), -.24), b = shift(low(i), 1.24), n = [3.2, 7]; return `<path d="M${a[0] - n[0]} ${a[1] - n[1]}L${b[0] - n[0]} ${b[1] - n[1]}L${b[0] + n[0]} ${b[1] + n[1]}L${a[0] + n[0]} ${a[1] + n[1]}z" fill="var(--field)" stroke="var(--ink)" stroke-width="2.6"/><path d="M${a[0]} ${a[1] + 3}L${b[0]} ${b[1] + 3}M${a[0] + 1} ${a[1] + 5.4}L${b[0] + 1} ${b[1] + 5.4}" stroke="var(--ink)" stroke-width="1.6"/><ellipse cx="${a[0]}" cy="${a[1]}" rx="5" ry="7.8" fill="var(--rubric)" stroke="var(--ink)" stroke-width="2.4"/>`; };
    for (const k of [1, 0]) {                           // far side first
      for (let i = 1; i <= N; i += 2) if (on(i)) s += rail(i, k + .1);
      if (k) for (let i = 1; i <= N; i++) if (on(i) || on(i - 1) || on(i + 1)) if (laid) s += cross(i);
      for (let i = 2; i <= N; i += 2) if (on(i)) s += rail(i, k - .1);
    }
    if (laid === N) { const t = beam(4); s += `<g transform="translate(${t[0] + OUT[0] * .5} ${t[1] + OUT[1] * .5 - 12})" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round" fill="var(--white)"><path d="M-3-26L-10 0M3-26L10-1" stroke-width="5.5"/><path d="M-8-52Q0-57 8-52L7-23H-7z" fill="var(--rubric)"/><path d="M-6-49L-17-36M7-49L19-40" stroke-width="4"/><circle cy="-63" r="7.5"/><path d="M-9-66q9-13 18 0z" fill="var(--ink)"/></g>`; }
    svg.innerHTML = s;
    say.textContent = laid === N ? 'Now walk on it. Every step pushes the poles harder against each other.' : laid ? `${laid} of ${N} pairs of poles. Until the last one is in, someone has to hold it up.` : 'A stream, and a cart of poles.';
  }
  dial.addEventListener('input', draw);
  draw();
}
