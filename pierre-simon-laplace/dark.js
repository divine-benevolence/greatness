// The dark star of 1796. Light is treated as he treated it, as something thrown. The star is as dense as the Earth.
{
  const plate = document.getElementById('dark'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output'), X = 300, Y = 280;
  const LEAVE = suns => suns * 109.2 * 11.186 / 299792, R = 86;         // speed needed to leave, as a share of the speed of light
  function throwLight(ve) {                                             // follow each ray by small steps under an inverse-square pull
    const GM = ve * ve * R / 2; let d = ''; const heads = [];
    for (let k = 0; k < 30; k++) { const a = k * Math.PI / 15 + .05, tilt = k % 2 ? .3 : -.3; let x = R * Math.cos(a), y = R * Math.sin(a), vx = Math.cos(a + tilt), vy = Math.sin(a + tilt), s = `M${(X + x).toFixed(1)} ${(Y + y).toFixed(1)}`, out = true;
      for (let i = 1; i < 1400; i++) { const r = Math.hypot(x, y); if (r < R - .2 && i > 3) { out = false; break; } if (Math.abs(x) > 330 || Math.abs(y) > 310) break; const g = GM / r ** 3; vx -= g * x * .7; vy -= g * y * .7; x += vx * .7; y += vy * .7; if (i % 6 === 0) s += `L${(X + x).toFixed(1)} ${(Y + y).toFixed(1)}`; }
      d += s; heads.push(out); }
    return [d, heads];
  }
  function draw() {
    const suns = Math.max(1, +dial.value), ve = LEAVE(suns), [d] = throwLight(ve), dark = ve >= 1; let s = '<rect width="600" height="560" fill="var(--ink)"/>';
    for (let k = 0; k < 90; k++) s += `<circle cx="${(k * 131.7) % 600}" cy="${(k * 79.3 + k * k * 3.1) % 560}" r="${.8 + (k % 5) * .35}" fill="var(--white)" opacity=".7"/>`;
    s += `<circle cx="${X}" cy="${Y}" r="${R + 2}" fill="var(--ink)"/><path d="${d}" fill="none" stroke="#f0cf62" stroke-width="2.8" stroke-linejoin="round"/>`;
    s += `<circle cx="${X}" cy="${Y}" r="${R}" fill="${dark ? 'var(--ink)' : '#f0cf62'}" stroke="var(--${dark ? 'field' : 'white'})" stroke-width="${dark ? 1.5 : 3}"/>`; let h = ''; for (let k = -13; k <= 13; k++) { const v = k * 6.2, w = Math.sqrt(Math.max(0, R * R - v * v)); h += `M${X - w * (.1 + .3 * Math.sin(k))} ${Y + v}H${X + w}`; } s += `<path d="${h}" stroke="var(--${dark ? 'field' : 'ink'})" stroke-width="${dark ? .8 : 1.8}" opacity="${dark ? .5 : .85}"/>`;
    svg.innerHTML = s;
    say.textContent = `As dense as the Earth, and ${suns === 1 ? 'as wide as the Sun' : suns + ' times as wide as the Sun'}. ` + (dark ? 'Every ray falls back. It is there, and nobody far away will ever see it.' : ve > .8 ? `To get away you need ${Math.round(ve * 100)}% of the speed of light. The light only just manages.` : `To get away you need ${ve < .01 ? 'less than 1' : Math.round(ve * 100)}% of the speed of light.`);
  }
  dial.addEventListener('input', draw);
  draw();
}
