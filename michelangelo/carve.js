// The block and the figure in it. Each step of the slider lowers the stone; whatever stands higher is uncovered.
{
  const plate = document.getElementById('carve'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  let seed = 1501; const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647, X0 = 62, X1 = 976, Y0 = 112, Y1 = 1168;
  let rough = '';                                       // the marks of the claw chisel, in patches that lie this way and that
  for (let y = Y0 + 14; y < Y1 - 8; y += 40) for (let x = X0 + 12; x < X1 - 20; x += 52) { const a = -.95 + rnd() * .55 + (Math.floor(x / 160) + Math.floor(y / 150)) % 2 * .95, u = [Math.cos(a), Math.sin(a)]; for (let k = 0; k < 5; k++) { const px = x + rnd() * 16 + k * 8 * -u[1], py = y + rnd() * 12 + k * 8 * Math.abs(u[0]), l = 15 + rnd() * 26, w = 1 + rnd() * 2.4; rough += `<path d="M${px.toFixed(0)} ${py.toFixed(0)}l${(u[0] * l).toFixed(0)} ${(u[1] * l).toFixed(0)}" stroke="var(--${rnd() < .52 ? 'white' : 'ink'})" stroke-width="${w.toFixed(1)}"/>`; } }
  const edge = (() => { let d = `M${X0} ${Y0}`; const go = (x0, y0, x1, y1) => { for (let k = 1; k <= 14; k++) d += `L${(x0 + (x1 - x0) * k / 14 + (rnd() - .5) * 11).toFixed(0)} ${(y0 + (y1 - y0) * k / 14 + (rnd() - .5) * 11).toFixed(0)}`; }; go(X0, Y0, X1, Y0); go(X1, Y0, X1, Y1); go(X1, Y1, X0, Y1); go(X0, Y1, X0, Y0); return d + 'z'; })();
  svg.innerHTML = `<defs><clipPath id="stone"><path d="${edge}"/></clipPath><clipPath id="bare"><path/></clipPath></defs><path d="${edge}" fill="var(--field)" stroke="var(--ink)" stroke-width="7"/><g clip-path="url(#stone)" stroke-linecap="round" class="rough">${rough}</g><g clip-path="url(#stone)"><path class="lip" fill="var(--field)" stroke="var(--ink)" stroke-width="7" stroke-linejoin="round"/><path class="shine" fill="none" stroke="var(--white)" stroke-width="3" transform="translate(-5 -5)"/><image href="../assets/plates/david.svg" width="1000" height="1250" clip-path="url(#bare)"/></g>`;
  const hole = svg.querySelector('#bare path'), lip = svg.querySelector('.lip'), shine = svg.querySelector('.shine'), marks = svg.querySelector('.rough');
  function draw() {
    const v = dial.value / 100, i = Math.round(v * DAVID.length) - 1, d = i < 0 ? '' : DAVID[i];
    hole.setAttribute('d', d); lip.setAttribute('d', d); shine.setAttribute('d', d); lip.setAttribute('stroke-width', v > .97 ? 0 : 7); shine.setAttribute('stroke-width', v > .97 ? 0 : 3); marks.setAttribute('opacity', v > .86 ? Math.max(0, (1 - v) / .14) : 1);
    say.textContent = v < .03 ? 'The Giant, as he found it.' : v < .32 ? 'The hand that holds the sling comes up first.' : v < .62 ? 'Then the nose, the brow, the curls.' : v < .97 ? 'The water goes on sinking.' : 'He was there all the time.';
  }
  dial.addEventListener('input', draw);
  draw();
}
