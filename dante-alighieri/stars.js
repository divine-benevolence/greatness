// The last line, going round.
{
  const svg = document.querySelector('#stars svg'), LINE = 'l’amor che move il sole e l’altre stelle'; let s = '';
  for (let k = 0; k < 48; k++) s += `<path d="M0 -${44}L${k % 2 ? 3 : 5} -56L0 -${k % 2 ? 68 : 86}L-${k % 2 ? 3 : 5} -56z" transform="rotate(${k * 7.5})" fill="var(--${k % 2 ? 'white' : 'gold'})"/>`;
  s += '<circle r="42" fill="var(--gold)" stroke="var(--ink)" stroke-width="4"/>';
  [[126, 25, 1], [190, 31, 1], [262, 36, 1]].forEach(([r, size], i) => {
    s += `<g><path id="orb${i}" d="M0 ${r}A${r} ${r} 0 0 1 0 -${r}A${r} ${r} 0 0 1 0 ${r}" fill="none"/><text font-size="${size}" style="font-family:var(--title);fill:var(--${i === 1 ? 'white' : 'ink'})"><textPath href="#orb${i}" textLength="${(2 * Math.PI * r - size * .9).toFixed(0)}">${LINE} ✦ ${i ? LINE + ' ✦' : ''}</textPath></text></g>`;
    s += `<circle r="${r - 12 + size * .1}" fill="none" stroke="var(--ink)" stroke-width="1.2"/>`;
  });
  for (let k = 0; k < 34; k++) { const a = k * 2.399, r = 104 + (k * 61) % 190, z = 3 + k % 4; s += `<path d="M0 -${z * 1.7}L${z * .4} -${z * .4}L${z * 1.7} 0L${z * .4} ${z * .4}L0 ${z * 1.7}L-${z * .4} ${z * .4}L-${z * 1.7} 0L-${z * .4} -${z * .4}z" transform="translate(${r * Math.cos(a)} ${r * Math.sin(a)})" fill="var(--gold)" opacity=".85"/>`; }
  svg.innerHTML = s;
}
