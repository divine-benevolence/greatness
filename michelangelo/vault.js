// Lying down, as in the film, or standing up, as he told his friend.
{
  const plate = document.getElementById('vault'), say = plate.querySelector('output'), buttons = [...plate.querySelectorAll('button')];
  const show = how => { plate.classList.toggle('legend', how === 'myth'); buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.how === how)); say.textContent = how === 'myth' ? 'A bishop who had not seen him at work wrote that he lay on his back. The films believed him.' : 'On his feet, on the bridge he designed. The holes for its beams are still in the walls.'; };
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.how)));
  show('was');
}
