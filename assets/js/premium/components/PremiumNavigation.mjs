import { scope } from '../core.mjs';
export function PremiumNavigation(root, options = {}) {
  const s = scope(root, options);
  const toggle = root.querySelector('[data-nav-toggle]');
  const panel = root.querySelector('[data-nav-panel]');
  if (!toggle || !panel || !panel.id) { s.destroy(); throw new TypeError('Navegação requer botão, painel e id único.'); }
  const media = matchMedia(options.breakpoint ?? '(max-width: 48rem)');
  const original = { toggle: toggle.hidden, panel: panel.hidden, expanded: toggle.getAttribute('aria-expanded'), controls: toggle.getAttribute('aria-controls') };
  let open = false;
  const render = () => {
    toggle.hidden = !media.matches;
    panel.hidden = media.matches && !open;
    toggle.setAttribute('aria-expanded', String(media.matches && open));
  };
  const close = (focus = false) => {
    const restoreFocus = focus && panel.contains(document.activeElement);
    open = false; render();
    if (restoreFocus && !toggle.hidden) toggle.focus();
  };
  toggle.setAttribute('aria-controls', panel.id);
  s.listen(toggle, 'click', () => { open = !open; render(); });
  s.listen(root, 'keydown', event => {
    if (event.key === 'Escape' && open) { close(true); toggle.focus(); }
  });
  s.listen(panel, 'click', event => { if (event.target.closest('a')) close(); });
  s.listen(document, 'click', event => { if (open && !root.contains(event.target)) close(); });
  s.listen(media, 'change', () => close(media.matches));
  s.cleanup.push(() => {
    toggle.hidden = original.toggle; panel.hidden = original.panel;
    for (const [attribute, value] of [['aria-expanded', original.expanded], ['aria-controls', original.controls]]) {
      value === null ? toggle.removeAttribute(attribute) : toggle.setAttribute(attribute, value);
    }
  });
  render();
  return { open() { open = true; render(); }, close, play: () => Promise.resolve(), refresh: render, destroy: s.destroy };
}

