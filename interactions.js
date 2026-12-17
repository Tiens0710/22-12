const coverStage = document.querySelector('#cover-stage');
const transitionStage = document.querySelector('#transition-stage');
const envelopeStage = document.querySelector('#envelope-stage');
const letterStage = document.querySelector('#letter-stage');
const gallery = document.querySelector('#bo-tranh');
const pageFooter = document.querySelector('#page-footer');
const coverButton = document.querySelector('[data-open-experience]');
const envelopeButton = document.querySelector('[data-open-letter]');
const closeLetterButton = document.querySelector('[data-close-letter]');
const replayButton = document.querySelector('[data-replay-cover]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let sequenceTimer;
let letterTimer;

function focusWithoutScroll(element) {
  if (!element) return;
  element.focus({ preventScroll: true });
}

function showEnvelope() {
  coverStage.hidden = true;
  transitionStage.hidden = true;
  envelopeStage.hidden = false;
  envelopeStage.classList.add('is-entering');
  focusWithoutScroll(envelopeButton);
}

function startGreeting() {
  if (coverButton.disabled) return;
  coverButton.disabled = true;

  if (reducedMotion) {
    showEnvelope();
    return;
  }

  coverStage.classList.add('is-leaving');
  transitionStage.hidden = false;
  sequenceTimer = window.setTimeout(showEnvelope, 1450);
}

function animateSalutation() {
  const salutation = document.querySelector('#letter-salutation');
  const paragraphs = [...document.querySelectorAll('[data-letter-paragraph]')];
  if (!salutation) return;

  const originalText = salutation.textContent.trim();
  paragraphs.forEach((paragraph, index) => {
    paragraph.style.setProperty('--paragraph-delay', (680 + index * 220) + 'ms');
  });

  if (reducedMotion) {
    salutation.textContent = originalText;
    return;
  }

  const fragment = document.createDocumentFragment();
  const characters = Array.from(originalText.normalize('NFC'));
  characters.forEach((character, index) => {
    if (character === ' ') {
      fragment.appendChild(document.createTextNode(' '));
      return;
    }
    const span = document.createElement('span');
    span.className = 'letter-character';
    span.textContent = character;
    span.style.setProperty('--character-delay', (index * 18) + 'ms');
    fragment.appendChild(span);
  });
  salutation.replaceChildren(fragment);
}

function openLetter() {
  if (envelopeButton.disabled) return;
  envelopeButton.disabled = true;
  envelopeButton.setAttribute('aria-expanded', 'true');
  envelopeStage.classList.add('is-opening');

  letterTimer = window.setTimeout(() => {
    envelopeStage.hidden = true;
    letterStage.hidden = false;
    gallery.hidden = false;
    pageFooter.hidden = false;
    animateSalutation();
    document.dispatchEvent(new CustomEvent('gallery:shown'));
    letterStage.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    focusWithoutScroll(document.querySelector('#letter-salutation'));
  }, reducedMotion ? 0 : 850);
}

function closeLetter() {
  window.clearTimeout(letterTimer);
  letterStage.hidden = true;
  gallery.hidden = true;
  pageFooter.hidden = true;
  envelopeStage.hidden = false;
  envelopeStage.classList.remove('is-opening');
  envelopeButton.disabled = false;
  envelopeButton.setAttribute('aria-expanded', 'false');
  envelopeStage.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  focusWithoutScroll(envelopeButton);
}

function replayCover() {
  window.clearTimeout(sequenceTimer);
  window.clearTimeout(letterTimer);
  letterStage.hidden = true;
  gallery.hidden = true;
  pageFooter.hidden = true;
  transitionStage.hidden = true;
  envelopeStage.hidden = true;
  envelopeStage.classList.remove('is-opening', 'is-entering');
  coverStage.classList.remove('is-leaving');
  coverStage.hidden = false;
  coverButton.disabled = false;
  envelopeButton.disabled = false;
  envelopeButton.setAttribute('aria-expanded', 'false');
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  focusWithoutScroll(coverButton);
}

coverButton?.addEventListener('click', startGreeting);
envelopeButton?.addEventListener('click', openLetter);
closeLetterButton?.addEventListener('click', closeLetter);
replayButton?.addEventListener('click', replayCover);

const viewer = document.querySelector('.art-viewer');
const figures = [...document.querySelectorAll('.gallery-grid figure')];

if (viewer && typeof viewer.showModal === 'function') {
  const image = viewer.querySelector('.viewer-image');
  const title = viewer.querySelector('#art-title');
  const count = viewer.querySelector('.viewer-count');
  let activeIndex = 0;
  let opener;

  function showArtwork(index) {
    activeIndex = (index + figures.length) % figures.length;
    const figure = figures[activeIndex];
    const thumbnail = figure.querySelector('img');
    image.src = thumbnail.currentSrc || thumbnail.src;
    image.alt = thumbnail.alt;
    title.textContent = figure.querySelector('.photo-title').textContent;
    count.textContent = (activeIndex + 1) + ' / ' + figures.length;
  }

  figures.forEach((figure, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'open-art';
    button.textContent = 'Phóng to ảnh';
    button.setAttribute('aria-label', 'Phóng to ảnh: ' + figure.querySelector('.photo-title').textContent);
    button.addEventListener('click', () => {
      opener = button;
      showArtwork(index);
      viewer.showModal();
    });
    figure.append(button);
  });

  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => opener?.focus());
  viewer.querySelectorAll('[data-step]').forEach((button) => {
    button.addEventListener('click', () => showArtwork(activeIndex + Number(button.dataset.step)));
  });
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showArtwork(activeIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
}
