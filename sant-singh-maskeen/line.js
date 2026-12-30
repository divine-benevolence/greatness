// Four words of Japji Sahib, opened one at a time.
{
  const plate = document.getElementById('line'), words = [...plate.querySelectorAll('.tuk button')], say = plate.querySelector('output');
  const NOTES = [
    ['mani, the mind', 'Not only the part that thinks. The part that wants, fears, argues and is never quiet. The small curved mark before the last letter ties this word to the next one: once the mind is…'],
    ['jeetai, is won', 'Won, as a battle is won. But look for the enemy in this sentence and there is none outside.'],
    ['jagu, the world', 'All of it, as one thing. The mark beneath the last letter makes it single and whole.'],
    ['jeetu, is won', 'The same verb comes back, and now it needs no effort. The second victory is only the first, seen from the other side.']];
  const chosen = new Set();
  function show(i) {
    chosen.add(i); words.forEach((w, k) => w.setAttribute('aria-pressed', k === i));
    const b = document.createElement('b'); b.textContent = NOTES[i][0]; say.replaceChildren(b, NOTES[i][1]);
    if (chosen.size === 4) { const all = document.createElement('b'); all.textContent = 'Win your own mind, and you have won the world.'; say.append(all); }
  }
  words.forEach((w, i) => w.addEventListener('click', () => show(i)));
  show(0);
}
