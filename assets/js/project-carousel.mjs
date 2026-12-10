export function enableProjectCarousel(root) {
  if (!root) return;
  const slides = [...root.querySelectorAll('[data-project-slide]')];
  if (slides.length < 2) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 5000;
  let current = 0;
  let timer;
  let inView = !('IntersectionObserver' in window);
  let transition;

  function show(index) {
    const changed = index !== current;
    const outgoing = slides[current].querySelector('.visual-card > img');
    current = index;
    root.dataset.currentProject = slides[index].id;
    slides.forEach((slide, position) => {
      slide.hidden = position !== index;
    });
    if (changed) {
      transition?.cancel();
      const card = slides[index].querySelector('.visual-card');
      if (!reducedMotion.matches && outgoing.naturalWidth && card.firstElementChild.naturalWidth) {
        const overlay = document.createElement('img');
        overlay.className = 'hero-project-overlay';
        overlay.alt = '';
        overlay.setAttribute('aria-hidden', 'true');
        overlay.src = outgoing.currentSrc;
        card.append(overlay);
        transition = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 950,
          easing: 'cubic-bezier(.4, 0, .2, 1)',
        });
        transition.finished.then(() => overlay.remove(), () => overlay.remove());
      }
    }
  }

  function scheduleRotation() {
    clearTimeout(timer);
    if (reducedMotion.matches || !inView || document.hidden || slides[current].contains(document.activeElement)) return;
    timer = setTimeout(() => {
      show((current + 1) % slides.length);
      scheduleRotation();
    }, interval);
  }

  function syncMotion() {
    if (reducedMotion.matches) {
      transition?.cancel();
      delete root.dataset.currentProject;
      slides.forEach(slide => { slide.hidden = false; });
    } else {
      const focused = slides.findIndex(slide => slide.contains(document.activeElement));
      show(focused === -1 ? current : focused);
    }
    scheduleRotation();
  }

  root.addEventListener('focusin', scheduleRotation);
  root.addEventListener('focusout', () => queueMicrotask(scheduleRotation));
  document.addEventListener('visibilitychange', scheduleRotation);
  reducedMotion.addEventListener('change', syncMotion);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .25;
      scheduleRotation();
    }, { threshold: .25 });
    observer.observe(root);
  }
  syncMotion();
}
