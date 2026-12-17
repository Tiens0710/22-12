const greetings = document.querySelector('.greetings');
const slides = [...greetings.querySelectorAll('.slide')];
let current = 0;

function prepareNextPhoto() {
  const next = (current + 1) % slides.length;
  slides[next].querySelector('img').loading = 'eager';
}

function advance(event) {
  const outgoing = slides[current];
  const bounds = outgoing.querySelector('.slide-media').getBoundingClientRect();
  const tappedPhoto = event?.type === 'click' && event.detail > 0 &&
    event.clientX >= bounds.left && event.clientX <= bounds.right &&
    event.clientY >= bounds.top && event.clientY <= bounds.bottom;
  const x = tappedPhoto ? (event.clientX - bounds.left) / bounds.width * 100 : 50;
  const y = tappedPhoto ? (event.clientY - bounds.top) / bounds.height * 100 : 50;

  outgoing.classList.remove('is-entering', 'is-rippling');
  outgoing.hidden = true;
  current = (current + 1) % slides.length;
  const incoming = slides[current];
  incoming.style.setProperty('--ripple-x', x + '%');
  incoming.style.setProperty('--ripple-y', y + '%');
  incoming.hidden = false;
  incoming.classList.add('is-entering', 'is-rippling');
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
