// A thousand people, one test. Ten are ill; it finds nine of them and wrongly points at 89 others.
{
  const svg = document.querySelector('#crowd svg'), across = 40, w = 14.6;
  let s = '';
  for (let i = 0; i < 1000; i++) {
    const front = i >= 902, k = front ? i - 902 : i, row = Math.floor(k / across), col = k % across;
    const wide = front ? 20.4 : w, per = front ? 28 : across;
    const x = front ? 25 + (k % per) * wide : 15 + col * w, y = front ? 500 + Math.floor(k / per) * 35 : 10 + row * 20;
    const found = front && k % 11 === 5, missed = i === 517;       // nine of the 98; and the one it missed
    const size = front ? 1.5 : 1, fill = found ? 'var(--rubric)' : front ? 'var(--white)' : 'var(--ink)';
    s += `<path transform="translate(${x} ${y}) scale(${size})" d="M0 0a2.9 2.9 0 1 1 .01 0zM-4.2 9.6c0-5.6 1.4-8 4.2-8s4.2 2.4 4.2 8z" fill="${missed ? 'none' : fill}" stroke="${missed ? 'var(--rubric)' : 'var(--ink)'}" stroke-width="${front ? .9 : missed ? 1.6 : 0}"/>`;
  }
  svg.innerHTML = s;
}
