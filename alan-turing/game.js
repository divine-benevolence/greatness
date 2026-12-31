// The machine got it wrong. He knew.
{
  const plate = document.getElementById('game'), button = plate.querySelector('button'), say = plate.querySelector('output');
  button.addEventListener('click', () => { const on = plate.classList.toggle('wrong'); button.textContent = on ? 'Read it again' : 'Check the sum'; say.textContent = on ? `34957 and 70764 make ${(34957 + 70764)}, not 105621. A machine that never slips would give itself away. He does not point it out.` : 'From “Computing Machinery and Intelligence”, Mind, 1950.'; });
}
