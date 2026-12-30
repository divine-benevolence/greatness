// The Golden Record, and how far away it is as you read this.
{
  const plate = document.getElementById('record'), svg = plate.querySelector('svg'), say = plate.querySelector('output');
  let s = '<circle r="292" fill="var(--ink)"/>', groove = '';
  for (let a = 0; a < 360 * 38; a += 6) {                                  // one spiral, trembling with sound
    const r = 280 - a / (360 * 38) * 178 + .9 * Math.sin(a * .73) * Math.sin(a * .011), t = a * Math.PI / 180; groove += `${a ? 'L' : 'M'}${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`;
  }
  s += `<path d="${groove}" fill="none" stroke="var(--field)" stroke-width="2.3"/>`;
  for (const [from, to] of [[-62, -34], [118, 146]]) for (let r = 108; r < 284; r += 4.7) { const p = a => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(1)).join(' '), squeeze = 5 * Math.sin(r * .21); s += `<path d="M${p(from + squeeze)}A${r} ${r} 0 0 1 ${p(to + squeeze)}" fill="none" stroke="var(--white)" stroke-width="1.7"/>`; }
  s += '<circle r="96" fill="var(--field)" stroke="var(--ink)" stroke-width="3"/><circle r="89" fill="none" stroke="var(--ink)" stroke-width="1.4"/><circle r="9" fill="var(--ink)"/>';
  s += '<path id="rim" d="M0 74A74 74 0 0 1 0-74A74 74 0 0 1 0 74" fill="none"/><text font-size="16" letter-spacing=".6"><textPath href="#rim" startOffset="50%" text-anchor="middle">THE SOUNDS OF EARTH</textPath></text>';
  s += '<text y="44" font-size="19" text-anchor="middle" font-style="italic">planet Earth</text>';
  svg.innerHTML = s;
  // One light-day (25.9 billion km) on 18 November 2026, and about 17 km further every second.
  const tell = () => {
    const km = 25.9e9 + 17 * (Date.now() - Date.UTC(2026, 10, 18)) / 1000, hours = km / 299792.458 / 3600;
    say.textContent = `Voyager 1 is about ${(km / 1e9).toFixed(2)} billion kilometres away today. If you said hello now, it would arrive in ${Math.floor(hours)} hours and ${Math.floor(hours % 1 * 60)} minutes.`;
  };
  tell();
}
