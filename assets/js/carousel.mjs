import { getCarouselState } from './scroll-state.mjs';

const rail = document.querySelector('#project-rail');
const controls = document.querySelector('.carousel-controls');
const previous = controls.querySelector('[data-direction="previous"]');
const next = controls.querySelector('[data-direction="next"]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateControls() {
    const { atStart, atEnd } = getCarouselState(rail.scrollLeft, rail.scrollWidth, rail.clientWidth);
    previous.disabled = atStart;
    next.disabled = atEnd;
}

function moveCarousel(direction) {
    const card = rail.querySelector('.project-card');
    const gap = parseFloat(getComputedStyle(rail.querySelector('ul')).columnGap) || 0;
    rail.scrollBy({
        left: direction * (card.getBoundingClientRect().width + gap),
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
}

previous.addEventListener('click', () => moveCarousel(-1));
next.addEventListener('click', () => moveCarousel(1));
rail.addEventListener('scroll', updateControls, { passive: true });
rail.addEventListener('keydown', event => {
    if (event.target !== rail) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        moveCarousel(event.key === 'ArrowLeft' ? -1 : 1);
    } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        rail.scrollTo({ left: event.key === 'Home' ? 0 : rail.scrollWidth, behavior: 'instant' });
    }
});

new ResizeObserver(updateControls).observe(rail);
controls.hidden = false;
updateControls();
