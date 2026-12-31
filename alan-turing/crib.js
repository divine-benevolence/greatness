// Dragging a crib. No letter can stand for itself, so any match rules that place out.
{
  const plate = document.getElementById('crib'), svg = plate.querySelector('svg'), dial = plate.querySelector('input'), say = plate.querySelector('output');
  const CODE = svg.dataset.cipher, GUESS = 'WETTERBERICHT', C = 20.6, X0 = (600 - CODE.length * C) / 2, places = CODE.length - GUESS.length + 1, tried = new Set();
  const clash = k => [...GUESS].map((g, i) => g === CODE[k + i]), good = k => !clash(k).includes(true);
  const strip = (text, x, y, hits = []) => `<rect x="${x - 5}" y="${y}" width="${text.length * C + 10}" height="42" fill="var(--white)" stroke="var(--ink)" stroke-width="2.5"/>` + [...text].map((t, i) => (hits[i] ? `<rect x="${x + i * C}" y="${y + 3}" width="${C}" height="36" fill="var(--rubric)"/>` : '') + `<text x="${x + (i + .5) * C}" y="${y + 28}" font-size="20" text-anchor="middle"${hits[i] ? ' style="fill:var(--white)"' : ''}>${t}</text>`).join('');
  function draw() {
    const k = +dial.value, hit = clash(k), wide = []; hit.forEach((h, i) => { wide[k + i] = h; }); tried.add(k);
    let s = strip(CODE, X0, 40, wide) + strip(GUESS, X0 + k * C, 104, hit) + hit.map((h, i) => h ? `<path d="M${X0 + (k + i + .5) * C} 82v22" stroke="var(--rubric)" stroke-width="5"/>` : '').join('');
    s += '<text x="300" y="214" font-size="19" font-style="italic" text-anchor="middle">places tried</text>';
    for (let i = 0; i < places; i++) { const x = 300 + (i - (places - 1) / 2) * 32, y = 258, t = tried.has(i); s += `<circle cx="${x}" cy="${y}" r="${i === k ? 13 : 10}" fill="${t && good(i) ? 'var(--ink)' : 'none'}" stroke="var(--ink)" stroke-width="2.5"/>` + (t && !good(i) ? `<path d="M${x - 9} ${y - 9}L${x + 9} ${y + 9}M${x + 9} ${y - 9}L${x - 9} ${y + 9}" stroke="var(--rubric)" stroke-width="4"/>` : ''); }
    svg.innerHTML = s;
    const c = hit.filter(Boolean).length, left = [...tried].filter(good).length;
    say.textContent = tried.size === places ? `${places} places, and only ${left} can be right. That is what goes to the machine.` : c ? `${c === 1 ? 'One letter stands for itself.' : c + ' letters stand for themselves.'} It cannot be here.` : 'No clash. It could be here.';
  }
  dial.addEventListener('input', draw);
  draw();
}
