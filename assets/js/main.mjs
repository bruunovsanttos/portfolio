import { PremiumNavigation } from './premium/components/PremiumNavigation.mjs';

const navigation = document.querySelector('#navigation');
PremiumNavigation(navigation, { breakpoint: '(max-width: 900px)' });
navigation.dataset.enhanced = '';

// Keep navigation independent from optional visual enhancements.
import('./experience.mjs').then(({ enhanceExperience }) => enhanceExperience());
