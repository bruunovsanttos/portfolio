const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('[data-slideshow]').forEach(root => {
    const viewport = root.querySelector('.slides-viewport');
    const slides = [...root.querySelectorAll('.slide')];
    const controls = root.querySelector('.slideshow-controls');
    const indicators = [...controls.querySelectorAll('[data-slide]')];
    const status = root.querySelector('[data-slide-status]');
    let current = 0;
    let scrollTimer;

    function update(index) {
        current = index;
        slides.forEach((slide, i) => {
            slide.inert = i !== index;
            slide.setAttribute('aria-hidden', String(i !== index));
        });
        indicators.forEach((button, i) => {
            if (i === index) button.setAttribute('aria-current', 'true');
            else button.removeAttribute('aria-current');
        });
        if (status) status.textContent = `Captura ${index + 1} de ${slides.length}`;
    }

    function select(index) {
        const next = (index + slides.length) % slides.length;
        update(next);
        viewport.scrollTo({ left: next * viewport.clientWidth, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }

    controls.querySelector('[data-previous]').addEventListener('click', () => select(current - 1));
    controls.querySelector('[data-next]').addEventListener('click', () => select(current + 1));
    indicators.forEach(button => button.addEventListener('click', () => select(Number(button.dataset.slide))));
    root.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        if (event.key === 'Home') select(0);
        else if (event.key === 'End') select(slides.length - 1);
        else select(current + (event.key === 'ArrowRight' ? 1 : -1));
    });
    viewport.addEventListener('scroll', () => {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => update(Math.min(slides.length - 1, Math.round(viewport.scrollLeft / viewport.clientWidth))), 120);
    }, { passive: true });
    new ResizeObserver(() => viewport.scrollTo({ left: current * viewport.clientWidth, behavior: 'instant' })).observe(viewport);
    controls.hidden = false;
    update(0);
});
