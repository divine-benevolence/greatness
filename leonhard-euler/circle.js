// e to the power i times x, added up one term at a time. Every arrow is a quarter turn from the last.
{
  const plate = document.getElementById('circle'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output'), U = 84, X = 392, Y = 300;
  function draw() {
    const x = dial.value / 100 * Math.PI, at = (a, b) => `${(X + a * U).toFixed(1)} ${(Y - b * U).toFixed(1)}`; let s = '';
    for (let k = -4; k <= 2; k++) s += `<path d="M${at(k, -2.3)}L${at(k, 3.45)}" stroke="var(--ink)" stroke-width=".8" opacity=".35"/>`; for (let k = -2; k <= 3; k++) s += `<path d="M${at(-4.5, k)}L${at(2.3, k)}" stroke="var(--ink)" stroke-width=".8" opacity=".35"/>`;
    s += `<path d="M${at(-4.5, 0)}L${at(2.3, 0)}M${at(0, -2.3)}L${at(0, 3.45)}" stroke="var(--ink)" stroke-width="1.6"/><circle cx="${X}" cy="${Y}" r="${U}" fill="var(--white)" fill-opacity=".55" stroke="var(--ink)" stroke-width="4"/>`;
    s += `<path d="M${at(1, 0)}` + Array.from({ length: 40 }, (_, k) => `L${at(Math.cos(x * (k + 1) / 40), Math.sin(x * (k + 1) / 40))}`).join('') + '" fill="none" stroke="var(--rubric)" stroke-width="9"/>';
    let a = 0, b = 0, len = 1;
    for (let n = 0; n < 18; n++) {
      if (n) len *= x / n; const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][n % 4], a1 = a + dx * len, b1 = b + dy * len;
      if (len * U > 1.5) { const h = Math.min(13, len * U * .4), px = X + a1 * U, py = Y - b1 * U, w = Math.max(1.6, 5 - n * .35); s += `<path d="M${at(a, b)}L${at(a1, b1)}" stroke="var(--ink)" stroke-width="${w}"/><path d="M${px} ${py}l${-dx * h - dy * h * .5} ${dy * h - dx * h * .5}l${dy * h} ${dx * h}z" fill="var(--ink)"/>`; }
      a = a1; b = b1;
    }
    s += `<circle cx="${X + a * U}" cy="${Y - b * U}" r="10" fill="var(--rubric)" stroke="var(--white)" stroke-width="3"/><g font-size="20"><text x="${X + U + 9}" y="${Y + 25}">1</text><text x="${X - U - 32}" y="${Y + 25}">−1</text><text x="${X + 9}" y="${Y - U - 9}" font-style="italic">i</text></g>`;
    svg.innerHTML = s; const p = +dial.value;
    say.innerHTML = p === 0 ? '<i>e</i> to the power of nothing is one.' : p === 100 ? 'Half way round: π. The arrows wander far away, come back, and land on minus one.' : `Round the circle by ${x.toFixed(2)}. Every arrow is at a right angle to the last, and they end on the circle.`;
  }
  dial.addEventListener('input', draw);
  draw();
}
