import { PremiumNavigation } from './premium/components/PremiumNavigation.mjs';
import { enableProjectCarousel } from './project-carousel.mjs';

enableProjectCarousel(document.querySelector('[data-project-carousel]'));

const navigation = document.querySelector('#navigation');
PremiumNavigation(navigation, { breakpoint: '(max-width: 900px)' });
navigation.dataset.enhanced = '';

// Keep navigation independent from optional visual enhancements.
import('./experience.mjs').then(({ enhanceExperience }) => enhanceExperience());
