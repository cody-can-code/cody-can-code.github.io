const revealButton = document.querySelector('.reveal-button');
const answer = document.querySelector('#clue-answer');

if (revealButton && answer) {
  revealButton.addEventListener('click', () => {
    const isExpanded = revealButton.getAttribute('aria-expanded') === 'true';
    revealButton.setAttribute('aria-expanded', String(!isExpanded));
    answer.hidden = isExpanded;
    revealButton.innerHTML = isExpanded
      ? 'Reveal answer <span aria-hidden="true">+</span>'
      : 'Hide answer <span aria-hidden="true">−</span>';
  });
}
