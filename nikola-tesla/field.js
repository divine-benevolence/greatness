// Tesla's rotating field: two currents a quarter turn apart, two pairs of coils, one steady turning pull.
{
  const plate = document.getElementById('field'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), go = plate.querySelector('button');
  const C = 300, coil = (turn, amount) => {
    let s = `<g transform="rotate(${turn} ${C} ${C})"><path d="M262 34H338L350 128H250z" fill="var(--ink)"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M${258 - i * .9} ${46 + i * 9}Q300 ${54 + i * 9} ${342 + i * .9} ${46 + i * 9}" stroke="${amount > 0 ? 'var(--spark)' : 'var(--white)'}" stroke-width="${(1.4 + 5 * Math.abs(amount)).toFixed(1)}" fill="none"/>`;
    return s + '</g>';
  };
  const arrow = (x, y, w, colour) => {
    const l = Math.hypot(x, y); if (l < 9) return '';
    const u = [x / l, y / l], h = Math.min(w * 2.6, l * .7), b = [C + x - u[0] * h, C + y - u[1] * h], n = [-u[1] * w * 1.4, u[0] * w * 1.4];
    return `<path d="M${C} ${C}L${b.join(' ')}" stroke="${colour}" stroke-width="${w}"/><path d="M${C + x} ${C + y}L${b[0] + n[0]} ${b[1] + n[1]}L${b[0] - n[0]} ${b[1] - n[1]}z" fill="${colour}"/>`;
  };
  function draw() {
    const a = dial.value * Math.PI / 180, one = Math.cos(a), two = Math.sin(a), R = 132;
    let s = `<circle cx="${C}" cy="${C}" r="282" fill="none" stroke="var(--ink)" stroke-width="16"/>`;
    for (let i = 0; i < 72; i++) s += `<path d="M${C} 26V30" transform="rotate(${i * 5} ${C} ${C})" stroke="var(--ink)" stroke-width="2"/>`;
    s += coil(0, two) + coil(180, -two) + coil(90, one) + coil(270, -one);
    s += `<circle cx="${C}" cy="${C}" r="158" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/>`;
    s += `<path d="M${C + one * R} ${C}V${C - two * R}H${C}" fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="5 5"/>`;
    s += arrow(one * R, 0, 9, 'var(--ink)') + arrow(0, -two * R, 9, 'var(--ink)') + arrow(one * R, -two * R, 17, 'var(--rubric)');
    svg.innerHTML = s + `<circle cx="${C}" cy="${C}" r="13" fill="var(--white)" stroke="var(--ink)" stroke-width="4"/>`;
  }
  let running = false, last;
  const step = t => { if (!running) return; dial.value = (+dial.value + (t - (last ?? t)) * .11) % 720; last = t; draw(); requestAnimationFrame(step); };
  const stop = () => { running = false; go.textContent = 'Let it run'; };
  go.addEventListener('click', () => { if (running) return stop(); running = true; last = undefined; go.textContent = 'Stop'; requestAnimationFrame(step); });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) stop(); }).observe(plate);
  dial.addEventListener('input', () => { stop(); draw(); });
  dial.step = 'any'; draw();
}
