import { shouldShowContactHint } from './scroll-state.mjs';

const hint = document.querySelector('.whatsapp-hint');
let framePending = false;

function updateHint() {
    hint.hidden = !shouldShowContactHint(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight,
    );
    framePending = false;
}

function scheduleUpdate() {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(updateHint);
}

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('pageshow', scheduleUpdate);
new ResizeObserver(scheduleUpdate).observe(document.body);
updateHint();
