// Sagan's calendar: 13.8 billion years as one year. Each event finds its own date by arithmetic.
{
  const plate = document.getElementById('year'), svg = plate.querySelector('svg'), say = plate.querySelector('output');
  const AGE = 13.8e9, MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const EVENTS = [[13.8e9, 'Everything begins.'], [13e9, 'The first stars of our galaxy are burning.'], [4.57e9, 'The Sun lights up, and the Earth gathers beside it.'], [3.8e9, 'Something in the water is alive.'], [2.4e9, 'Tiny green cells fill the air with oxygen.'],
    [6e8, 'The first animals. Until now, nothing has ever moved to eat.'], [4.7e8, 'Plants come ashore.'], [2.3e8, 'The first dinosaurs, on Christmas Day.'], [6.6e7, 'A rock falls on Mexico. The dinosaurs are gone, except for the birds.'], [6e6, 'Our line parts from the chimpanzees’.'],
    [3e5, 'The first people like us.'], [1.2e4, 'Someone plants a seed on purpose.'], [5.2e3, 'Writing. All of recorded history starts here.'], [339, 'Newton publishes the laws of motion.'], [80, 'A long human life, all of it.']];
  let at = 7;
  const when = ago => {
    const day = 365 * (1 - ago / AGE); let d = Math.min(364.9999999999, day), m = 0; const n = Math.floor(d); while (d >= DAYS[m]) d -= DAYS[m++];
    const sec = (day - n) * 86400, h = Math.floor(sec / 3600), left = 86400 - sec;
    const clock = n < 364 ? '' : left > 3600 ? `, ${h % 12 || 12} ${h < 12 ? 'in the morning' : h < 18 ? 'in the afternoon' : 'in the evening'}` : left > 60 ? `, ${Math.round(left / 60)} minutes to midnight` : left > 2 ? `, ${Math.round(left)} seconds to midnight` : `, ${left.toFixed(1)} of a second to midnight`;
    return { n, text: `${Math.floor(d) + 1} ${MONTHS[m]}${clock}` };
  };
  function draw() {
    const now = when(EVENTS[at][0]), marks = new Set(EVENTS.map(e => when(e[0]).n)); let s = '', n = 0;
    MONTHS.forEach((name, m) => {
      const y = 22 + m * 38.5; s += `<text x="0" y="${y + 7}" font-size="20" font-style="italic">${name.slice(0, 3)}</text>`;
      for (let d = 0; d < DAYS[m]; d++, n++) {
        const x = 56 + d * 17.6;
        s += n === now.n ? `<circle cx="${x}" cy="${y}" r="13" fill="var(--rubric)" stroke="var(--white)" stroke-width="3"/>` : `<circle cx="${x}" cy="${y}" r="${marks.has(n) ? 7 : 5.4}" fill="${marks.has(n) ? 'var(--white)' : n < now.n ? 'var(--ink)' : 'none'}" stroke="var(--ink)" stroke-width="1.8"/>`;
      }
    });
    svg.innerHTML = s; say.textContent = '';
    const b = document.createElement('b'); b.textContent = now.text + '. '; say.append(b, EVENTS[at][1]);
    plate.querySelector('[data-step="-1"]').disabled = at === 0; plate.querySelector('[data-step="1"]').textContent = at === EVENTS.length - 1 ? 'Begin again' : 'What happens next';
  }
  plate.querySelector('.tools').addEventListener('click', e => { const step = +e.target.dataset.step; if (step) { at = (at + step + EVENTS.length) % EVENTS.length; draw(); } });
  draw();
}
