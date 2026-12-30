// Ages of the living keep counting.
for (const el of document.querySelectorAll('[data-born]')) {
  const born = new Date(el.dataset.born + 'T00:00'), now = new Date();
  const had = now.getMonth() > born.getMonth() || (now.getMonth() === born.getMonth() && now.getDate() >= born.getDate());
  el.textContent = now.getFullYear() - born.getFullYear() - (had ? 0 : 1);
}
