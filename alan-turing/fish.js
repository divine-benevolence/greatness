// Two chemicals, U and V. V feeds on U and makes more V; U spreads faster. This is the Gray-Scott form, from the 1980s.
{
  const plate = document.getElementById('fish'), canvas = plate.querySelector('canvas'), ink = canvas.getContext('2d'), dial = plate.querySelector('input'), wipe = plate.querySelector('button');
  const W = 192, H = 160, K = canvas.width / W, small = document.createElement('canvas'); small.width = W; small.height = H; const sheet = small.getContext('2d'), image = sheet.createImageData(W, H), css = getComputedStyle(document.documentElement), hex = v => { const c = css.getPropertyValue(v).trim(); return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); }, INK = hex('--ink'), SKIN = hex('--white');
  let U, V, U2, V2, frame = 0, seen = false;
  const body = new Path2D('M70 420C150 250 330 170 520 190C620 200 690 270 740 350C790 330 850 250 910 220C890 330 880 400 884 440C888 510 900 590 920 660C850 620 790 550 742 510C680 600 600 660 500 664C320 668 160 580 70 420z'), top = new Path2D('M300 226C380 110 560 70 690 120C650 150 640 200 652 252C560 180 420 170 300 226z'), low = new Path2D('M330 628C400 720 520 770 640 740C600 710 590 670 600 636C520 672 420 672 330 628z');
  const blot = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) { const k = ((y + j + H) % H) * W + (x + i + W) % W; V[k] = .5; U[k] = .25; } };
  function seed() { U = new Float32Array(W * H).fill(1); V = new Float32Array(W * H); U2 = U.slice(); V2 = V.slice(); for (let i = 0; i < 90; i++) blot(Math.random() * W | 0, Math.random() * H | 0, 3); }
  function step() {
    const t = dial.value / 100, f = .030 + .008 * t, k = .0625 - .0022 * t;
    for (let y = 0; y < H; y++) { const up = (y ? y - 1 : H - 1) * W, dn = (y < H - 1 ? y + 1 : 0) * W, r = y * W;
      for (let x = 0; x < W; x++) { const l = x ? x - 1 : W - 1, q = x < W - 1 ? x + 1 : 0, i = r + x, u = U[i], v = V[i], uvv = u * v * v;
        U2[i] = u + .2097 * (.2 * (U[r + l] + U[r + q] + U[up + x] + U[dn + x]) + .05 * (U[up + l] + U[up + q] + U[dn + l] + U[dn + q]) - u) * 4.2 - uvv + f * (1 - u);
        V2[i] = v + .105 * (.2 * (V[r + l] + V[r + q] + V[up + x] + V[dn + x]) + .05 * (V[up + l] + V[up + q] + V[dn + l] + V[dn + q]) - v) * 4.2 + uvv - (f + k) * v; } }
    [U, U2] = [U2, U]; [V, V2] = [V2, V];
  }
  function draw() {
    for (let i = 0; i < W * H; i++) { const a = Math.min(1, Math.max(0, (V[i] - .18) * 14)); for (let c = 0; c < 3; c++) image.data[i * 4 + c] = SKIN[c] + (INK[c] - SKIN[c]) * a; image.data[i * 4 + 3] = 255; }
    sheet.putImageData(image, 0, 0); ink.clearRect(0, 0, canvas.width, canvas.height); ink.lineJoin = ink.lineCap = 'round'; ink.strokeStyle = css.getPropertyValue('--ink'); ink.imageSmoothingQuality = 'high';
    for (const p of [top, low, body]) { ink.save(); ink.clip(p); ink.drawImage(small, 0, 0, W * K, H * K); ink.restore(); ink.lineWidth = 7; ink.stroke(p); }
    ink.lineWidth = 3; for (let i = 0; i < 9; i++) { ink.beginPath(); ink.moveTo(360 + i * 34, 206 - Math.min(i, 4) * 5); ink.lineTo(400 + i * 32, 142 - i * 3); ink.moveTo(780 + i * 8, 372 + i * 16); ink.lineTo(880, 280 + i * 36); ink.stroke(); }
    ink.fillStyle = css.getPropertyValue('--white'); ink.beginPath(); ink.arc(196, 372, 33, 0, 7); ink.fill(); ink.lineWidth = 7; ink.stroke(); ink.fillStyle = css.getPropertyValue('--ink'); ink.beginPath(); ink.arc(191, 370, 16, 0, 7); ink.fill();
    ink.beginPath(); ink.moveTo(290, 300); ink.quadraticCurveTo(340, 420, 280, 540); ink.moveTo(74, 424); ink.quadraticCurveTo(110, 440, 142, 436); ink.stroke();
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, grow = n => { for (let i = 0; i < n; i++) step(); };
  let young = 40;                                       // it grows quickly at first, then slows to a pace you can watch
  function tick() { grow(young-- > 0 ? 30 : 12); draw(); frame = seen && !calm ? requestAnimationFrame(tick) : 0; }
  const wake = () => { if (calm) grow(1200); if (!frame) frame = requestAnimationFrame(tick); };
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) { const r = canvas.getBoundingClientRect(), s = Math.min(r.width / canvas.width, r.height / canvas.height), ox = (r.width - canvas.width * s) / 2, oy = (r.height - canvas.height * s) / 2; blot(((e.clientX - r.left - ox) / s / K | 0), ((e.clientY - r.top - oy) / s / K | 0), 3); } });
  dial.addEventListener('input', () => { if (calm) wake(); }); wipe.addEventListener('click', () => { seed(); young = 20; wake(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(plate);
  seed(); draw();
}
