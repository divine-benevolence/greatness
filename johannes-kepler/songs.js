// The third law as a table, and the planets' voices. Pitch follows how fast each one moves round the Sun.
{
  const score = document.querySelector('#songs .score');
  //        name, distance, year, stretch of the orbit, octaves moved down
  const PLANETS = [['Saturn', 9.537, 29.45, .0565, -1], ['Jupiter', 5.203, 11.862, .0489, 0], ['Mars', 1.5237, 1.8808, .0934, 2], ['Earth', 1, 1, .0167, 2], ['Venus', .7233, .6152, .0068, 2], ['Mercury', .3871, .2408, .2056, 3]];
  const pace = (M, e) => { let E = M; for (let i = 0; i < 30; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return Math.sqrt(1 - e * e) / (1 - e * Math.cos(E)) ** 2; };
  const neat = v => v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v >= .1 ? v.toFixed(2) : v.toFixed(3);
  score.innerHTML = '<div><i></i><i></i><span>distance, cubed</span><span>year, squared</span></div>' + PLANETS.map(([n, a, T, e], i) => {
    let d = ''; for (let k = 0; k <= 60; k++) d += `${k ? 'L' : 'M'}${k * 4} ${(20 - 26 * Math.log2(pace(k / 30 * Math.PI + Math.PI, e))).toFixed(1)}`;
    return `<div><b>${n}</b><button type="button" data-i="${i}" aria-label="Hear ${n}">Sing<svg viewBox="0 0 240 40" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg></button><span>${neat(a ** 3)}</span><span>${neat(T ** 2)}</span></div>`;
  }).join('');
  let audio;
  score.addEventListener('click', ev => {
    const button = ev.target.closest('button'); if (!button) return;
    audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    const [, , T, e, down] = PLANETS[button.dataset.i], base = 55 * 29.45 / T / 2 ** down, start = audio.currentTime + .04, long = 3.6, curve = Float32Array.from({ length: 90 }, (_, k) => base * pace(k / 89 * 2 * Math.PI + Math.PI, e));
    const out = audio.createGain(); out.connect(audio.destination); out.gain.setValueAtTime(0, start); out.gain.linearRampToValueAtTime(.16, start + .3); out.gain.setValueAtTime(.16, start + long - .6); out.gain.linearRampToValueAtTime(0, start + long);
    for (const [times, loud] of [[1, 1], [2, .35], [3, .16], [4, .07]]) {                 // a plain organ pipe
      const pipe = audio.createOscillator(), g = audio.createGain(); g.gain.value = loud; pipe.connect(g).connect(out);
      pipe.frequency.setValueCurveAtTime(curve.map(f => f * times), start, long); pipe.start(start); pipe.stop(start + long + .05);
    }
    button.classList.add('on'); setTimeout(() => button.classList.remove('on'), long * 1000);
  });
}
