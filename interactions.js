const greetings = document.querySelector('.greetings');
const slides = [...greetings.querySelectorAll('.slide')];
const controls = greetings.querySelector('.slide-controls');
const previousButton = controls.querySelector('[data-prev]');
const nextButton = controls.querySelector('[data-next]');
const count = controls.querySelector('.slide-count');
let current = 0;

function showSlide(index) {
  slides[current].classList.remove('is-entering');
  slides[current].hidden = true;
  current = index;
  slides[current].hidden = false;
  slides[current].classList.add('is-entering');
  const atEnd = index === slides.length - 1;
  previousButton.setAttribute('aria-disabled', String(index === 0));
  nextButton.textContent = atEnd ? '↻ Xem lại' : 'Tiếp theo →';
  count.textContent = (index + 1) + ' / ' + slides.length;
}

previousButton.addEventListener('click', () => {
  if (current > 0) showSlide(current - 1);
});
nextButton.addEventListener('click', () => {
  showSlide((current + 1) % slides.length);
});

slides.slice(1).forEach((slide) => { slide.hidden = true; });
showSlide(0);
controls.hidden = false;
