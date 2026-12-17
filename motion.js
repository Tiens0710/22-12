const motionPreference = matchMedia('(prefers-reduced-motion: no-preference)');

if (motionPreference.matches) {
  let scrollTicking = false;
  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    document.documentElement.style.setProperty('--page-progress', String(Math.min(1, Math.max(0, progress))));
    scrollTicking = false;
  };
  const onScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateProgress);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('has-motion');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    const observeGallery = () => {
      const gallery = document.querySelector('#bo-tranh');
      if (!gallery || gallery.hidden) return;
      document.querySelectorAll('[data-reveal]:not(.is-observed)').forEach((element, index) => {
        element.classList.add('is-observed');
        element.style.setProperty('--reveal-delay', (index * 90) + 'ms');
        observer.observe(element);
      });
    };
    observeGallery();
    document.addEventListener('gallery:shown', observeGallery);
  }
}
