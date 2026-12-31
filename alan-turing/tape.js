// Two Turing machines. A rule says: in this state, on this mark, write, move, and go to the next state.
{
  const plate = document.getElementById('tape'), svg = plate.querySelector('svg'), say = plate.querySelector('output'), run = plate.querySelector('[data-do=run]'), tabs = [...plate.querySelectorAll('[data-kind]')];
  const MACHINES = {
    count: { start: 'A', mark: { 0: '1' }, blank: ' ', rules: { 'A0': ['0', 1, 'A'], 'A1': ['1', 1, 'A'], 'A ': [' ', -1, 'B'], 'B1': ['0', -1, 'B'], 'B0': ['1', 1, 'A'], 'B ': ['1', 1, 'A'] },
      words: { 'A0': 'A 0 is there: go right', 'A1': 'A 1 is there: go right', 'A ': 'Empty: go left, and become B', 'B1': 'A 1 is there: make it 0, go left', 'B0': 'A 0 is there: make it 1, become A', 'B ': 'Empty: write 1, become A' } },
    busy: { start: 'A', mark: {}, blank: ' ', rules: { 'A ': ['1', 1, 'B'], 'A1': ['1', -1, 'B'], 'B ': ['1', -1, 'A'], 'B1': [' ', -1, 'C'], 'C ': ['1', 1, 'H'], 'C1': ['1', -1, 'D'], 'D ': ['1', 1, 'D'], 'D1': [' ', 1, 'A'] },
      words: { 'A ': 'Empty: write 1, go right, become B', 'A1': 'A 1 is there: go left, become B', 'B ': 'Empty: write 1, go left, become A', 'B1': 'A 1 is there: rub it out, left, C', 'C ': 'Empty: write 1, and stop', 'C1': 'A 1 is there: go left, become D', 'D ': 'Empty: write 1, go right', 'D1': 'A 1 is there: rub it out, right, A' } },
  };
  let kind, m, tape, at, state, steps, timer = 0, view;
  const read = () => tape[at] ?? m.blank, C = 46;
  function reset(k) { stop(); kind = k; m = MACHINES[k]; tape = { ...m.mark }; at = 0; state = m.start; steps = 0; view = 0; draw(); }
  function stop() { clearInterval(timer); timer = 0; run.textContent = 'Run'; }
  function step() { const r = m.rules[state + read()]; if (!r) { stop(); return; } tape[at] = r[0]; at += r[1]; state = r[2]; steps++; if (state === 'H') stop(); draw(); }
  function draw() {
    view += Math.max(0, Math.abs(at - view) - 4) * Math.sign(at - view);           // the strip follows only when the head nears its end
    let s = `<path d="M-10 60H610V${60 + C}H-10z" fill="var(--white)" stroke="var(--ink)" stroke-width="3"/>`;
    for (let i = -7; i <= 7; i++) { const x = 300 + (i - .5) * C, v = tape[i + view] ?? ' '; s += `<path d="M${x} 60v${C}" stroke="var(--ink)" stroke-width="1.5"/>` + (v !== ' ' ? `<text x="${x + C / 2}" y="94" font-size="31" text-anchor="middle">${v}</text>` : ''); }
    const x = 300 + (at - view) * C;
    s += `<rect x="${x - C / 2}" y="60" width="${C}" height="${C}" fill="none" stroke="var(--rubric)" stroke-width="6"/><path d="M${x} ${66 + C}l26 22v58h-52v-58z" fill="var(--ink)" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/><text x="${x}" y="${128 + C}" font-size="36" text-anchor="middle" style="fill:var(--white)">${state === 'H' ? '■' : state}</text>`;
    const now = state + read(), keys = Object.keys(m.rules), rows = keys.length, h = rows > 6 ? 29 : 36;
    keys.forEach((k, i) => { const y = 236 + i * h, on = k === now; s += `<g transform="translate(62 ${y})">${on ? `<rect x="-14" y="-3" width="504" height="${h - 2}" fill="var(--ink)"/>` : ''}<text y="${h * .62}" font-size="21"${on ? ' style="fill:var(--white)"' : ''}><tspan font-size="22">${k[0]}</tspan><tspan x="42">${m.words[k]}</tspan></text><path d="M-14 ${h - 3}H490" stroke="var(--ink)" stroke-width="1"/></g>`; });
    svg.innerHTML = s;
    tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === kind));
    plate.querySelector('[data-do=step]').disabled = run.disabled = state === 'H';
    const marks = Object.entries(tape).filter(e => e[1] !== ' ').sort((a, b) => a[0] - b[0]).map(e => e[1]).join('');
    say.textContent = kind === 'count' ? (state === 'A' && read() !== ' ' && steps === 0 ? 'Six rules, and it can count for ever, in ones and noughts.' : `Step ${steps}. The strip says ${marks}, which is ${parseInt(marks, 2)}.`) : state === 'H' ? `It stopped, after ${steps} steps, with ${marks.length} ones. No machine with four states that stops can write more.` : steps ? `Step ${steps}. Will it ever stop? There is no general way to know, except to wait. He proved that.` : 'Eight rules and an empty strip. Will it ever stop?';
  }
  plate.addEventListener('click', e => { const { kind: k, do: d } = e.target.dataset; if (k) reset(k); else if (d === 'step') { stop(); step(); } else if (d === 'run') { if (timer) stop(); else { run.textContent = 'Pause'; timer = setInterval(step, kind === 'busy' ? 130 : 330); } } });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && timer) stop(); }).observe(plate);
  reset('count');
}
