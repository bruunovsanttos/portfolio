const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-navigation');
const mobileViewport = window.matchMedia('(max-width: 700px)');

function closeMenu() {
    menuToggle.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
}

// Navigation remains visible when JavaScript is unavailable.
document.documentElement.classList.add('has-navigation');
menuToggle.hidden = false;

menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    navigation.classList.toggle('is-open', !isOpen);
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menuToggle.focus();
    }
});

navigation.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !mobileViewport.matches) return;

    closeMenu();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    }
});

mobileViewport.addEventListener('change', event => {
    const focusInNavigation = navigation.contains(document.activeElement);
    const focusOnToggle = document.activeElement === menuToggle;
    closeMenu();
    if (event.matches && focusInNavigation) {
        menuToggle.focus();
    } else if (!event.matches && focusOnToggle) {
        navigation.querySelector('a').focus();
    }
});
