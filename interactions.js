const viewer = document.querySelector('.art-viewer');
const figures = [...document.querySelectorAll('.gallery-grid figure')];

if (typeof viewer.showModal === 'function') {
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
    title.textContent = figure.querySelector('figcaption').textContent;
    count.textContent = `${activeIndex + 1} / ${figures.length}`;
  }

  figures.forEach((figure, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'open-art';
    button.textContent = 'Xem tranh';
    button.setAttribute('aria-label', `Xem tranh: ${figure.querySelector('figcaption').textContent}`);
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

const form = document.querySelector('.recipient-form');
const salutation = document.querySelector('.salutation');
const originalSalutation = salutation.textContent;
const submit = form.querySelector('[type="submit"]');
const reset = form.querySelector('[type="reset"]');
const status = form.querySelector('.form-status');

form.closest('details').hidden = false;
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  submit.disabled = true;
  reset.disabled = true;
  status.textContent = 'Đang tạo lời đề gửi…';
  try {
    const recipient = new FormData(form).get('recipient');
    const response = await fetch('/api/letter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipient }),
    });
    const result = await response.json();
    if (!response.ok) {
      status.textContent = result.error || 'Chưa thể tạo lời đề gửi. Bạn thử lại nhé.';
      return;
    }
    salutation.textContent = result.salutation;
    reset.hidden = false;
    status.textContent = 'Đã cập nhật lời đề gửi ở đầu thư.';
  } catch {
    status.textContent = 'Chưa thể kết nối. Bạn có thể tiếp tục đọc thư hoặc thử lại.';
  } finally {
    submit.disabled = false;
    reset.disabled = false;
  }
});
form.addEventListener('reset', () => {
  salutation.textContent = originalSalutation;
  reset.hidden = true;
  status.textContent = 'Đã dùng lại lời đề gửi chung.';
});

const invitation = document.querySelector('.invitation');
if (typeof invitation.showModal === 'function') {
  const openButton = invitation.querySelector('.invitation-open');
  const skipButton = invitation.querySelector('.invitation-skip');
  const letter = document.querySelector('#loi-chuc');
  const letterLink = document.querySelector('.letter-link');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let openingTimer;
  let seen = false;

  try { seen = sessionStorage.getItem('invitation-seen') === 'true'; } catch {
    // The invitation also works when session storage is unavailable.
  }

  function markSeen() {
    try { sessionStorage.setItem('invitation-seen', 'true'); } catch {
      // Session storage only controls the next visit.
    }
  }

  function showInvitation() {
    invitation.classList.remove('is-opening');
    openButton.disabled = false;
    invitation.querySelector('.invitation-lights').replaceChildren();
    invitation.showModal();
  }

  function openLetter() {
    invitation.close();
    letter.classList.remove('letter-unfolded');
    void letter.offsetWidth;
    letter.classList.add('letter-unfolded');
    history.replaceState(null, '', '#loi-chuc');
    letter.focus({ preventScroll: true });
    letter.scrollIntoView({ behavior: 'instant' });
  }

  openButton.addEventListener('click', () => {
    openButton.disabled = true;
    if (!motion.matches) {
      openLetter();
      return;
    }

    invitation.classList.add('is-opening');
    const lights = invitation.querySelector('.invitation-lights');
    for (let index = 0; index < 18; index += 1) {
      const light = document.createElement('span');
      light.style.setProperty('--x', `${(index * 37) % 100}%`);
      light.style.setProperty('--delay', `${index * 20}ms`);
      light.style.setProperty('--drift', `${(index % 5 - 2) * 18}px`);
      lights.appendChild(light);
    }
    openingTimer = window.setTimeout(openLetter, 1230);
  });

  skipButton.addEventListener('click', () => invitation.close());
  invitation.addEventListener('close', () => {
    clearTimeout(openingTimer);
    markSeen();
  });
  letterLink.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showInvitation();
  });

  if (!seen && !location.hash) showInvitation();
}
