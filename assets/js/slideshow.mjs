const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const hoverAvailable = window.matchMedia('(hover: hover)');

document.querySelectorAll('[data-slideshow]').forEach(root => {
    const viewport = root.querySelector('.slides-viewport');
    const slides = [...root.querySelectorAll('.slide')];
    const controls = root.querySelector('.slideshow-controls');
    const indicators = [...controls.querySelectorAll('[data-slide]')];
    const status = root.querySelector('[data-slide-status]');
    const autoplayDelay = Number(root.dataset.autoplay) || 0;
    const playbackToggle = root.querySelector('[data-playback]');
    const itemLabel = root.dataset.itemLabel || 'Captura';
    let current = 0;
    let scrollTimer;
    let playbackTimer;
    let explicitlyPaused = false;
    let pointerActive = false;
    let wheelActive = false;
    let wheelTimer;

    function update(index, announce = true) {
        current = index;
        slides.forEach((slide, i) => {
            slide.inert = i !== index;
            slide.setAttribute('aria-hidden', String(i !== index));
        });
        indicators.forEach((button, i) => {
            if (i === index) button.setAttribute('aria-current', 'true');
            else button.removeAttribute('aria-current');
        });
        if (status) {
            status.setAttribute('aria-live', announce ? 'polite' : 'off');
            status.textContent = `${itemLabel} ${index + 1} de ${slides.length}`;
        }
    }

    function syncPlayback() {
        clearTimeout(playbackTimer);
        if (!autoplayDelay) return;
        playbackToggle.disabled = reducedMotion.matches;
        playbackToggle.textContent = reducedMotion.matches
            ? 'Pausado'
            : explicitlyPaused ? 'Retomar' : 'Pausar';
        const playbackLabel = reducedMotion.matches
            ? 'Avanço automático desativado pela preferência de movimento reduzido'
            : explicitlyPaused ? 'Retomar avanço automático' : 'Pausar avanço automático';
        playbackToggle.setAttribute('aria-label', playbackLabel);
        playbackToggle.title = playbackLabel;
        const keyboardFocus = root.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
        const reading = (hoverAvailable.matches && root.matches(':hover')) || keyboardFocus || pointerActive || wheelActive;
        if (!explicitlyPaused && !reducedMotion.matches && !reading && !document.hidden) {
            playbackTimer = setTimeout(() => select(current + 1, false), autoplayDelay);
        }
    }

    function select(index, manual = true) {
        const next = (index + slides.length) % slides.length;
        update(next, manual);
        viewport.scrollTo({ left: next * viewport.clientWidth, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
        syncPlayback();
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
        scrollTimer = setTimeout(() => {
            const index = Math.min(slides.length - 1, Math.max(0, Math.round(viewport.scrollLeft / viewport.clientWidth)));
            if (index !== current) update(index, !autoplayDelay || explicitlyPaused || pointerActive);
        }, 120);
    }, { passive: true });
    if (autoplayDelay) {
        playbackToggle.addEventListener('click', () => { explicitlyPaused = !explicitlyPaused; syncPlayback(); });
        root.addEventListener('pointerdown', () => { pointerActive = true; syncPlayback(); });
        const endPointerInteraction = () => {
            if (!pointerActive) return;
            pointerActive = false;
            syncPlayback();
        };
        window.addEventListener('pointerup', endPointerInteraction);
        window.addEventListener('pointercancel', endPointerInteraction);
        viewport.addEventListener('wheel', event => {
            if (!event.deltaX) return;
            wheelActive = true;
            syncPlayback();
            clearTimeout(wheelTimer);
            wheelTimer = setTimeout(() => { wheelActive = false; syncPlayback(); }, 200);
        }, { passive: true });
        root.addEventListener('mouseenter', syncPlayback);
        root.addEventListener('mouseleave', syncPlayback);
        root.addEventListener('focusin', syncPlayback);
        root.addEventListener('focusout', () => queueMicrotask(syncPlayback));
        document.addEventListener('visibilitychange', syncPlayback);
        reducedMotion.addEventListener('change', syncPlayback);
    }
    new ResizeObserver(() => viewport.scrollTo({ left: current * viewport.clientWidth, behavior: 'instant' })).observe(viewport);
    controls.hidden = false;
    update(0, false);
    syncPlayback();
});
