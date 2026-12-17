const greetings = document.querySelector('.greetings');
const slides = [...greetings.querySelectorAll('.slide')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let stopWave = () => {};

function prepareNextPhoto() {
  const next = (current + 1) % slides.length;
  slides[next].querySelector('img').loading = 'eager';
}

function makePhotoLayer(image, width, height) {
  const layer = document.createElement('canvas');
  layer.width = width;
  layer.height = height;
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

  const width = Math.min(960, Math.round(media.clientWidth * (window.devicePixelRatio || 1)));
  const height = Math.round(width * 2 / 3);
  if (!width || !height) return;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const before = makePhotoLayer(from, width, height);
  const after = makePhotoLayer(to, width, height);
  if (!context || !before || !after) return;

  canvas.className = 'wave-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  incoming.classList.add('has-water');
  media.append(canvas);

  const start = performance.now();
  const bandSize = Math.max(2, Math.round(height / 62));
  let frame;

  function cleanup() {
    cancelAnimationFrame(frame);
    canvas.remove();
  }
  stopWave = cleanup;

  function draw(now) {
    const progress = Math.max(0, (now - start) / 760);
    if (progress >= 1) {
      cleanup();
      return;
    }

    const eased = progress * progress * (3 - 2 * progress);
    const front = width * (1.17 - eased * 1.34);
    const strength = Math.sin(Math.PI * progress);

    for (let y = 0; y < height; y += bandSize) {
      const bandHeight = Math.min(bandSize, height - y);
      const phase = y / height * Math.PI * 4.3 - progress * 8;
      const edge = Math.round(front + Math.sin(phase) * width * .06 * strength);
      const shift = Math.round(Math.sin(phase + .9) * width * .035 * strength);
      const split = Math.max(0, Math.min(width, edge));

      context.drawImage(before, 0, y, width, bandHeight, Math.min(shift, 0), y, width + Math.abs(shift), bandHeight);

      if (split < width) {
        const region = width - split;
        const sourceX = Math.max(0, Math.min(width - region, split - shift));
        context.drawImage(after, sourceX, y, region, bandHeight, split, y, region, bandHeight);
      }
    }
    frame = requestAnimationFrame(draw);
  }

  draw(start);
}

function advance() {
  stopWave();
  const outgoing = slides[current];
  outgoing.classList.remove('is-entering', 'has-water');
  outgoing.hidden = true;
  current = (current + 1) % slides.length;
  const incoming = slides[current];
  const photo = incoming.querySelector('img');
  photo.loading = 'eager';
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
