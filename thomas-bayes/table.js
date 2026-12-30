// Bayes's table. A hidden line, balls thrown at random, and what you may believe about the line.
{
  const plate = document.getElementById('table'), svg = plate.querySelector('svg'), say = plate.querySelector('output');
  const X = 24, Y = 14, S = 552;                       // the table, left, top and side
  let line, balls, seen;

  // After L balls to the left and R to the right, belief in x goes as x^L (1-x)^R.
  function belief(L, R, n = 400) {
    const xs = Array.from({ length: n }, (_, i) => (i + .5) / n);
    const logs = xs.map(x => L * Math.log(x) + R * Math.log(1 - x)), top = Math.max(...logs);
    const p = logs.map(l => Math.exp(l - top)), sum = p.reduce((a, b) => a + b);
    return p.map(v => v * n / sum);                    // density: 1 everywhere means no idea
  }

  function between(p, share) {                         // the middle stretch holding this share of belief
    let run = 0, lo = 0, hi = 1; const n = p.length, cut = (1 - share) / 2;
    p.forEach((v, i) => { const was = run; run += v / n; if (was < cut && run >= cut) lo = i / n; if (was < 1 - cut && run >= 1 - cut) hi = (i + 1) / n; });
    return [lo, hi];
  }

  function draw() {
    const left = balls.filter(b => b.x < line).length, right = balls.length - left;
    const p = belief(left, right), peak = Math.max(...p), tall = Math.min(105, 500 / peak);
    let s = `<rect x="${X}" y="${Y}" width="${S}" height="${S}" fill="none" stroke="var(--ink)" stroke-width="7"/>
      <rect x="${X + 9}" y="${Y + 9}" width="${S - 18}" height="${S - 18}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`;
    if (!seen) for (let i = 0; i < 88; i++) {          // the veil: you are not looking
      const y = Y + 14 + i * 6.02;
      s += `<path d="M${X + 13} ${y}H${X + S - 13}" stroke="var(--ink)" stroke-width="${1.1 + .7 * Math.sin(i * .37)}" opacity=".5"/>`;
    }
    let hill = '';
    for (let i = 2; i < 92; i++) {                     // the hill of belief, line by line
      const u = (i - 1.5) / 91, h = p[Math.floor(u * p.length)] * tall;
      if (h > 1) hill += `M${X + 20 + u * (S - 40)} ${Y + S - 13}v${-h}`;
    }
    s += `<path d="${hill}" stroke="var(--white)" stroke-width="4.1"/>`;
    if (seen) {
      const x = X + 20 + line * (S - 40);
      for (const b of balls) s += `<circle cx="${X + 20 + b.x * (S - 40)}" cy="${Y + b.y * S}" r="8" fill="${b.x < line ? 'var(--white)' : 'var(--ink)'}" stroke="var(--ink)" stroke-width="2"/>`;
      s += `<path d="M${x} ${Y}V${Y + S}" stroke="var(--rubric)" stroke-width="4"/><circle cx="${x}" cy="${Y + S * .3}" r="11" fill="var(--rubric)" stroke="var(--white)" stroke-width="2"/>`;
    }
    const gap = Math.min(15, 250 / Math.max(left, right, 1));
    for (let i = 0; i < left; i++) s += `<circle cx="${X + 9 + i * gap}" cy="592" r="7" fill="var(--white)" stroke="var(--ink)" stroke-width="2"/>`;
    for (let i = 0; i < right; i++) s += `<circle cx="${X + S - 9 - i * gap}" cy="592" r="7" fill="var(--ink)" stroke="var(--ink)" stroke-width="2"/>`;
    s += `<text x="${X}" y="632" font-size="22">${left} to the left</text><text x="${X + S}" y="632" font-size="22" text-anchor="end">${right} to the right</text>`;
    svg.innerHTML = s;

    const [lo, hi] = between(p, .9), pc = v => Math.round(v * 100);
    say.textContent = seen
      ? `There it is, ${pc(line)} hundredths of the way across. ${line > lo && line < hi ? 'Your belief had it covered.' : 'It lay outside where you were nine-tenths sure. One time in ten, it will.'}`
      : balls.length ? `After ${balls.length} ${balls.length === 1 ? 'ball' : 'balls'} you can be nine-tenths sure the line is between ${pc(lo)} and ${pc(hi)} hundredths of the way across.`
      : 'No balls yet. The line could be anywhere, so your belief lies flat.';
    plate.querySelector('[data-do=look]').textContent = seen ? 'Turn away again' : 'Turn and look';
  }

  const toss = n => { while (n--) balls.push({ x: Math.random(), y: .04 + .92 * Math.random() }); };
  const start = () => { line = .08 + .84 * Math.random(); balls = []; seen = false; };
  plate.querySelector('.tools').addEventListener('click', e => {
    const what = e.target.dataset.do;
    if (what === 'one') toss(1);
    if (what === 'ten') toss(10);
    if (what === 'look') seen = !seen;
    if (what === 'again') start();
    if (what) draw();
  });
  start(); line = .68; balls = [.31, .12, .81, .55, .44, .93, .62].map((x, i) => ({ x, y: .15 + (i * .37) % .75 }));
  draw();
}
