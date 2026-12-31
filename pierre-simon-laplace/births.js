// Paris, 1745 to 1770: 251,527 boys and 241,945 girls. What do they say about the chance of a boy?
{
  const plate = document.getElementById('births'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output'), BOYS = 251527, ALL = 251527 + 241945, SHARE = BOYS / ALL, LO = .44, HI = .58, at = p => 20 + (p - LO) / (HI - LO) * 560, B = 340;
  const UP = [...'⁰¹²³⁴⁵⁶⁷⁸⁹'], tail = z => { if (z < 5) { let t = 0; for (let x = z; x < z + 9; x += .002) t += Math.exp(-x * x / 2) * .002; return t / Math.sqrt(2 * Math.PI); } return Math.exp(-z * z / 2) / (z * Math.sqrt(2 * Math.PI)) * (1 - 1 / z ** 2); };
  function draw() {
    const n = Math.round(Math.exp(Math.log(20) + (Math.log(ALL) - Math.log(20)) * dial.value / 1000)), sd = Math.sqrt(SHARE * (1 - SHARE) / n), tall = 60 + 230 * dial.value / 1000, y = p => B - tall * Math.exp(-(((p - SHARE) / sd) ** 2) / 2), curve = (a, b, m = 400) => { let d = ''; for (let k = 0; k <= m; k++) { const p = a + (b - a) * k / m; d += `L${at(p).toFixed(2)} ${y(p).toFixed(1)}`; } return d; };
    const lo = Math.max(LO, SHARE - 5 * sd), hi = Math.min(HI, SHARE + 5 * sd), wrong = tail((SHARE - .5) / sd); let s = '', h = '';
    s += `<path d="M${at(lo)} ${B}${curve(lo, hi)}L${at(hi)} ${B}z" fill="var(--white)"/>`; if (lo < .5) s += `<path d="M${at(lo)} ${B}${curve(lo, .5)}L${at(.5)} ${B}z" fill="var(--rubric)"/>`;
    for (let v = B - 6; v > B - tall; v -= 6) { const r = sd * Math.sqrt(-2 * Math.log((B - v) / tall)), a = Math.max(SHARE, .5), b = Math.min(HI, SHARE + r); if (b > a + .0006) h += `M${at(a + (b - a) * .3).toFixed(1)} ${v}L${at(b).toFixed(1)} ${v}`; }
    s += `<path d="${h}" stroke="var(--ink)" stroke-width="1.5"/><path d="M${at(LO)} ${B}${curve(LO, lo, 2)}${curve(lo, hi)}${curve(hi, HI, 2)}" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/><path d="M14 ${B}H586" stroke="var(--ink)" stroke-width="3"/><path d="M${at(.5)} ${B + 8}V26" stroke="var(--rubric)" stroke-width="3" stroke-dasharray="7 6"/><text x="${at(.5) - 9}" y="40" font-size="19" font-style="italic" text-anchor="end">equal chances</text>`;
    for (const p of [.45, .5, .55]) s += `<text x="${at(p)}" y="${B + 33}" font-size="19" text-anchor="middle">${Math.round(p * 100)}%</text>`; s += `<text x="580" y="${B + 66}" font-size="19" font-style="italic" text-anchor="end">chance that a child is a boy</text>`;
    svg.innerHTML = s; const e = Math.floor(Math.log10(wrong)), m = wrong / 10 ** e;
    say.textContent = `${n.toLocaleString('en-GB')} children. ` + (wrong > .01 ? `The chance that boys are no more likely than girls is still ${Math.round(wrong * 100)} in 100.` : `The chance that boys are no more likely than girls is ${wrong > 1e-4 ? '1 in ' + Math.round(1 / wrong).toLocaleString('en-GB') : m.toFixed(1) + ' × 10⁻' + [...String(-e)].map(c => UP[c]).join('')}.` + (dial.value === '1000' ? ' That is every child in the registers.' : ''));
  }
  dial.addEventListener('input', draw);
  draw();
}
