const greetings = document.querySelector('.greetings');
const slides = [...greetings.querySelectorAll('.slide')];
let current = 0;

function prepareNextPhoto() {
  const next = (current + 1) % slides.length;
  slides[next].querySelector('img').loading = 'eager';
}

function advance() {
  const outgoing = slides[current];
  outgoing.classList.remove('is-entering', 'is-pulsing');
  outgoing.hidden = true;

  current = (current + 1) % slides.length;
  const incoming = slides[current];
  incoming.querySelector('img').loading = 'eager';
  incoming.hidden = false;
  incoming.classList.add('is-entering', 'is-pulsing');
  prepareNextPhoto();
}

slides.slice(1).forEach((slide) => { slide.hidden = true; });
slides[0].classList.add('is-entering');
prepareNextPhoto();
greetings.tabIndex = 0;
greetings.classList.add('is-interactive');
greetings.setAttribute('aria-label', 'Lời chúc ngày 22/12. Nhấn Enter hoặc phím cách để xem tiếp.');
greetings.setAttribute('aria-live', 'polite');
greetings.addEventListener('click', advance);
greetings.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  if (!event.repeat) advance();
});
