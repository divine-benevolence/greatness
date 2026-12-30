// Why high voltage wins. One megawatt is sent down a wire of ten ohms; what the wire keeps is P²R / V².
{
  const plate = document.getElementById('line'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  const POWER = 1e6, WIRE = 10;
  function draw() {
    const volts = 3400 * Math.pow(110000 / 3400, dial.value / 100), lost = Math.min(1, POWER * WIRE / volts ** 2), lit = Math.round(100 * (1 - lost)), amps = POWER / volts;
    const heat = 2 + 13 * Math.sqrt(lost); let s = '';
    for (const y of [0, 26]) for (let k = 0; k < 2; k++)                                                  // the wires, fatter as they waste more
      s += `<path d="M${20 + k * 270} ${70 + y}Q${155 + k * 270} ${104 + y} ${290 + k * 270} ${70 + y}" fill="none" stroke="var(--spark)" stroke-width="${heat.toFixed(1)}"/><path d="M${20 + k * 270} ${70 + y}Q${155 + k * 270} ${104 + y} ${290 + k * 270} ${70 + y}" fill="none" stroke="var(--ink)" stroke-width="2.4"/>`;
    for (const x of [20, 290, 560]) s += `<path d="M${x} 50V212M${x - 16} 70H${x + 16}M${x - 16} 96H${x + 16}M${x} 120L${x - 15} 212M${x} 120L${x + 15} 212M${x - 9} 170H${x + 9}" stroke="var(--ink)" stroke-width="4.5" fill="none"/>`;
    s += '<path d="M0 213H600" stroke="var(--ink)" stroke-width="3"/>';
    for (let i = 0; i < 100; i++) {
      const x = 42 + (i % 20) * 27.2, y = 262 + Math.floor(i / 20) * 58, on = i < lit;
      if (on) for (let r = 0; r < 8; r++) s += `<path d="M${x} ${y - 14}V${y - 19}" transform="rotate(${r * 45} ${x} ${y})" stroke="var(--white)" stroke-width="2"/>`;
      s += `<path d="M${x - 5} ${y + 9}h10v7h-10z" fill="var(--ink)"/><circle cx="${x}" cy="${y}" r="9.5" fill="${on ? 'var(--white)' : 'none'}" stroke="var(--ink)" stroke-width="2"/>`;
    }
    svg.innerHTML = s;
    say.textContent = `At ${(Math.round(volts / 100) * 100).toLocaleString('en-GB')} volts, ${lit} lamps in every hundred light. ${lost > .3 ? 'The rest of the power is warming the wire.' : lost > .01 ? 'The wire keeps a little.' : 'Almost nothing is lost on the way.'}`;
  }
  dial.addEventListener('input', draw);
  draw();
}
