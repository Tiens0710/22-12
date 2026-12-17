const greetings = document.querySelector('.greetings');
const slides = [...greetings.querySelectorAll('.slide')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const smallScreen = matchMedia('(max-width: 600px)');
let current = 0;
let stopWave = () => {};
let waitingForPhoto = false;

function prepareNextPhoto() {
  const next = (current + 1) % slides.length;
  slides[next].querySelector('img').loading = 'eager';
}

function makeLayer(width, height) {
  const layer = document.createElement('canvas');
  layer.width = width;
  layer.height = height;
  return layer;
}

function makePhotoLayer(image, width, height) {
  const layer = makeLayer(width, height);
  const context = layer.getContext('2d');
  if (!context) return null;

  const cover = !image.classList.contains('slide-poster');
  const fit = cover ? Math.max : Math.min;
  const scale = fit(width / image.naturalWidth, height / image.naturalHeight);
  const imageWidth = image.naturalWidth * scale;
  const imageHeight = image.naturalHeight * scale;
  context.fillStyle = getComputedStyle(document.documentElement).backgroundColor;
  context.fillRect(0, 0, width, height);
  context.drawImage(image, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
  return layer;
}

function playWave(outgoing, incoming) {
  const media = incoming.querySelector('.slide-media');
  const from = outgoing.querySelector('img');
  const to = media.querySelector('img');
  if (reducedMotion.matches || !from.complete || !to.complete || !from.naturalWidth || !to.naturalWidth) return;

  const compact = smallScreen.matches;
  const width = Math.min(compact ? 560 : 960, Math.round(media.clientWidth * (window.devicePixelRatio || 1)));
  const height = Math.round(width * 2 / 3);
  if (!width || !height) return;
  const canvas = makeLayer(width, height);
  const context = canvas.getContext('2d');
  const before = makePhotoLayer(from, width, height);
  const after = makePhotoLayer(to, width, height);
  const mask = makeLayer(width, height);
  const maskContext = mask.getContext('2d');
  const blend = makeLayer(width, height);
  const blendContext = blend.getContext('2d');
  if (!context || !before || !after || !maskContext || !blendContext) return;

  canvas.className = 'wave-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  incoming.classList.add('has-water');
  media.append(canvas);

  const start = performance.now();
  const bandSize = Math.max(2, Math.round(height / (compact ? 32 : 48)));
  const feather = width * .16;
  let frame;

  function cleanup() {
    cancelAnimationFrame(frame);
    canvas.remove();
  }
  stopWave = cleanup;

  function draw(now) {
    const progress = Math.max(0, (now - start) / (compact ? 560 : 700));
    if (progress >= 1) {
      cleanup();
      return;
    }

    const eased = progress * progress * (3 - 2 * progress);
    const front = width + feather - eased * (width + feather * 2);
    const strength = Math.sin(Math.PI * progress);

    maskContext.clearRect(0, 0, width, height);
    for (let y = 0; y < height; y += bandSize) {
      const phase = y / height * Math.PI * 2 - progress * 4;
      const edge = front + Math.sin(phase) * width * .035 * strength;
      const gradient = maskContext.createLinearGradient(edge - feather, 0, edge + feather, 0);
      gradient.addColorStop(0, 'transparent');
      gradient.addColorStop(.5, 'rgb(0 0 0 / .5)');
      gradient.addColorStop(1, 'black');
      maskContext.fillStyle = gradient;
      maskContext.fillRect(0, y, width, Math.min(bandSize, height - y));
    }

    blendContext.globalCompositeOperation = 'source-over';
    blendContext.clearRect(0, 0, width, height);
    blendContext.drawImage(after, 0, 0);
    blendContext.globalCompositeOperation = 'destination-in';
    blendContext.drawImage(mask, 0, 0);

    context.drawImage(before, 0, 0);
    context.drawImage(blend, 0, 0);
    frame = requestAnimationFrame(draw);
  }

  draw(start);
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

  stopWave();
  const outgoing = slides[current];
  outgoing.classList.remove('is-entering', 'has-water');
  outgoing.hidden = true;
  current = next;
  incoming.hidden = false;
  incoming.classList.add('is-entering');
  playWave(outgoing, incoming);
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
