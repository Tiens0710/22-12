const greetings = document.querySelector('.greetings');
const slides = [...greetings.querySelectorAll('.slide')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const smallScreen = matchMedia('(max-width: 600px)');
let current = 0;
let finishFade = () => {};
let waitingForPhoto = false;

function prepareNextPhoto() {
  const next = (current + 1) % slides.length;
  slides[next].querySelector('img').loading = 'eager';
}

function fadePreviousSlide(slide) {
  const media = slide.querySelector('.slide-media');
  if (reducedMotion.matches || typeof media.animate !== 'function') {
    slide.hidden = true;
    return;
  }

  slide.classList.add('is-leaving');
  slide.setAttribute('aria-hidden', 'true');
  const animation = media.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: smallScreen.matches ? 320 : 420,
    easing: 'ease-out',
    fill: 'forwards'
  });

  finishFade = () => {
    slide.hidden = true;
    slide.classList.remove('is-leaving');
    slide.removeAttribute('aria-hidden');
    animation.cancel();
    finishFade = () => {};
  };
  animation.onfinish = finishFade;
}

async function advance() {
  if (waitingForPhoto) return;
  const next = (current + 1) % slides.length;
  const incoming = slides[next];
  const photo = incoming.querySelector('img');
  photo.loading = 'eager';
  if (!photo.complete && typeof photo.decode === 'function') {
    waitingForPhoto = true;
    try {
      await photo.decode();
    } catch {
      // A failed image still shows its alternative text and the greeting.
    } finally {
      waitingForPhoto = false;
    }
  }

  finishFade();
  const outgoing = slides[current];
  outgoing.classList.remove('is-entering');
  current = next;
  incoming.hidden = false;
  incoming.classList.add('is-entering');
  fadePreviousSlide(outgoing);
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
