/** Progressive motion: the document stays readable before and without this module. */
export function enhanceExperience() {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 901px) and (pointer: fine)');
  const animations = new Set();
  const progress = document.querySelector('.reading-progress span');
  const header = document.querySelector('.header');
  const hero = document.querySelector('.hero');
  const scene = document.querySelector('.stage-scene');
  const stage = document.querySelector('.stage');
  const links = [...document.querySelectorAll('.navlinks a')];
  let sections = [];
  let maxScroll = 1;
  let heroHeight = 0;
  let frame = 0;
  let activeHash;

  function animate(element, keyframes, duration) {
    if (!element?.animate || motion.matches) return;
    const animation = element.animate(keyframes, {
      duration,
      easing: 'cubic-bezier(.2,.7,.2,1)',
      fill: 'none',
    });
    animations.add(animation);
    animation.finished.catch(() => {}).finally(() => {
      animation.cancel();
      animations.delete(animation);
    });
  }

  function update() {
    frame = 0;
    const y = Math.max(0, scrollY);
    progress.style.transform = `scaleX(${Math.min(1, y / maxScroll)})`;
    header.toggleAttribute('data-scrolled', y > 24);
    const active = sections.findLast(section => section.top <= y + 160);
    if (activeHash !== active?.hash) {
      activeHash = active?.hash;
      links.forEach(link => {
        if (activeHash === link.hash) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    if (y <= heroHeight && !motion.matches && wide.matches) {
      scene.style.setProperty('--hero-shift', `${Math.min(18, y * .045)}px`);
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function measure() {
    maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    heroHeight = hero.offsetTop + hero.offsetHeight;
    sections = links.map(link => ({ hash: link.hash, top: document.querySelector(link.hash).getBoundingClientRect().top + scrollY }));
    schedule();
  }

  function reduce() {
    if (motion.matches) animations.forEach(animation => animation.cancel());
    if (motion.matches || !wide.matches) scene.style.removeProperty('--hero-shift');
    schedule();
  }

  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      reveal.unobserve(entry.target);
      if (entry.target.matches('.work-image')) {
        animate(entry.target, [{ transform: 'scale(.985)', clipPath: 'inset(0 0 7% 0)' }, { transform: 'none', clipPath: 'inset(0)' }], 650);
      } else {
        animate(entry.target, [{ transform: 'translateY(14px)' }, { transform: 'none' }], 500);
      }
    });
  }, { threshold: .14 });
  document.querySelectorAll('[data-chapter-reveal]').forEach(element => reveal.observe(element));

  document.querySelectorAll('.work-image img, .stage .browser img').forEach(image => {
    const container = image.closest('.work-image') || stage;
    function settled() {
      const ready = image.naturalWidth > 0;
      container.dataset.mediaState = ready ? 'ready' : 'error';
      if (ready && container === stage) animate(stage, [{ transform: 'translateY(16px) scale(.985)' }, { transform: 'none' }], 650);
    }
    if (image.complete) settled();
    else {
      image.addEventListener('load', settled, { once: true });
      image.addEventListener('error', settled, { once: true });
    }
  });

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', measure, { passive: true });
  addEventListener('pageshow', measure);
  motion.addEventListener('change', reduce);
  wide.addEventListener('change', reduce);
  // FAQ, image decode and font swap can change the document height after startup.
  const size = new ResizeObserver(measure);
  size.observe(document.body);
  document.fonts.ready.then(measure);
  document.addEventListener('focusin', event => {
    animations.forEach(animation => {
      if (animation.effect?.target.contains(event.target)) animation.cancel();
    });
  });
  animate(document.querySelector('.monogram'), [{ transform: 'scale(.85) rotate(-12deg)' }, { transform: 'none' }], 380);
  animate(document.querySelector('h1'), [{ transform: 'translateY(8px)' }, { transform: 'none' }], 450);
  measure();
  document.documentElement.dataset.experienceReady = 'true';
}
