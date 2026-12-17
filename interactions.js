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
    title.textContent = figure.querySelector('.photo-title').textContent;
    count.textContent = `${activeIndex + 1} / ${figures.length}`;
  }

  figures.forEach((figure, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'open-art';
    button.textContent = 'Phóng to ảnh';
    button.setAttribute('aria-label', `Phóng to ảnh: ${figure.querySelector('.photo-title').textContent}`);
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
