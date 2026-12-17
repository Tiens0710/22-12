const greetings = document.querySelector('.greetings');
const slides = [...greetings.querySelectorAll('.slide')];
let current = 0;

for (const wish of greetings.querySelectorAll('.slide p')) {
  const phrases = wish.textContent.trim().split(/\s+/).join(' ').match(/\S+(?: \S+){0,3}/g);
  const content = document.createDocumentFragment();

  phrases.forEach((phrase, index) => {
    if (index > 0) content.append(' ');
    const line = document.createElement('span');
    line.className = 'wish-phrase';
    line.style.setProperty('--phrase-delay', (160 + index * 75) + 'ms');
    line.textContent = phrase;
    content.append(line);
  });

  wish.replaceChildren(content);
}

function prepareNextPhoto() {
  const next = (current + 1) % slides.length;
  slides[next].querySelector('img').loading = 'eager';
}

function advance() {
  slides[current].classList.remove('is-entering');
  slides[current].hidden = true;
  current = (current + 1) % slides.length;
  slides[current].hidden = false;
  slides[current].classList.add('is-entering');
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
