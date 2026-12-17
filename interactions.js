const greetings = document.querySelector('.greetings');
const slides = [...greetings.querySelectorAll('.slide')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const smallScreen = matchMedia('(max-width: 600px)');
let current = 0;
let finishTransition = () => {};
let waitingForPhoto = false;

function prepareNextPhoto() {
  const next = (current + 1) % slides.length;
  slides[next].querySelector('img').loading = 'eager';
}

function waveEdge(front) {
  const shape = [0, -3, -5, -4, -1, 3, 5, 4, 1, -2, -3];
  const edge = shape.map((offset, index) => (front + offset) + '% ' + (index * 10) + '%');
  return 'polygon(-10% 0, ' + edge.join(', ') + ', -10% 100%)';
}

function transitionFrom(slide) {
  const media = slide.querySelector('.slide-media');
  if (reducedMotion.matches || typeof media.animate !== 'function') {
    slide.hidden = true;
    return;
  }

  slide.classList.add('is-leaving');
  slide.setAttribute('aria-hidden', 'true');
  const frames = CSS.supports('clip-path', waveEdge(50))
    ? [
        { clipPath: waveEdge(106), opacity: 1 },
        { clipPath: waveEdge(48), opacity: .88, offset: .6 },
        { clipPath: waveEdge(-6), opacity: 0 }
      ]
    : [{ opacity: 1 }, { opacity: 0 }];
  const animation = media.animate(frames, {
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
  current = next;
  incoming.hidden = false;
  incoming.classList.add('is-entering');
  transitionFrom(outgoing);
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
