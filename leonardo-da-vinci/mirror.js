// He wrote from right to left. A mirror puts it right.
{
  const plate = document.getElementById('mirror'), button = plate.querySelector('button'), note = plate.querySelector('figcaption');
  button.addEventListener('click', () => {
    const seen = plate.classList.toggle('seen'); button.textContent = seen ? 'Take it away' : 'Hold up a mirror';
    note.textContent = seen ? 'Writing about the kite so particularly seems to be my destiny. In my first memory of childhood, it seemed to me that as I lay in my cradle a kite came to me, and opened my mouth with its tail.' : 'The words are his. The page is imagined.';
  });
}
