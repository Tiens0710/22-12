const greetings = document.querySelector('.greetings');
const slides = [...greetings.querySelectorAll('.slide')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const smallScreen = matchMedia('(max-width: 600px)');
let current = 0;
let finishTransition = () => {};
let waitingForPhoto = false;

window.addEventListener('resize', () => finishTransition());
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) finishTransition();
});

function prepareNextPhoto() {
  const next = (current + 1) % slides.length;
  slides[next].querySelector('img').loading = 'eager';
}

function transitionFrom(slide, incoming) {
  const media = slide.querySelector('.slide-media');
  if (reducedMotion.matches || typeof media.animate !== 'function') {
    slide.hidden = true;
    return;
  }

  const wave = playPhotoWave(
    media.querySelector('img'),
    incoming.querySelector('img'),
    incoming.querySelector('.slide-media'),
    smallScreen.matches
  );
  if (wave) {
    incoming.style.setProperty('--wish-delay', wave.duration + 'ms');
    slide.hidden = true;
    finishTransition = wave.stop;
    return;
  }

  slide.classList.add('is-leaving');
  slide.setAttribute('aria-hidden', 'true');
  const animation = media.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: smallScreen.matches ? 460 : 550,
    easing: 'cubic-bezier(.35, .15, .25, 1)',
    fill: 'forwards'
  });

  finishTransition = () => {
    slide.hidden = true;
    slide.classList.remove('is-leaving');
    slide.removeAttribute('aria-hidden');
    animation.cancel();
    finishTransition = () => {};
  };
  animation.onfinish = finishTransition;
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

  finishTransition();
  const outgoing = slides[current];
  outgoing.classList.remove('is-entering');
  outgoing.style.removeProperty('--wish-delay');
  current = next;
  incoming.hidden = false;
  incoming.classList.add('is-entering');
  transitionFrom(outgoing, incoming);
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
