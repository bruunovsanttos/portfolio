export function normalizeOptions(options = {}) {
  const duration = Number(options.duration ?? 700);
  if (!Number.isFinite(duration) || duration < 0 || duration > 10000) {
    throw new RangeError('duration deve ser finita entre 0 e 10000 ms.');
  }
  const value = Number(options.intensity ?? 1);
  return { ...options, duration, intensity: Number.isFinite(value) ? Math.min(2, Math.max(0, value)) : 1 };
}

export function createMotionContext(options = {}) {
  const config = normalizeOptions(options);
  const media = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const listeners = new Set();
  const changed = () => { for (const listener of listeners) listener(); };
  media?.addEventListener('change', changed);
  return {
    ...config,
    get reduced() { return config.motion === 'off' || Boolean(media?.matches); },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    destroy() { media?.removeEventListener('change', changed); listeners.clear(); },
  };
}

export function scope(root, options = {}) {
  if (!root?.querySelectorAll) throw new TypeError('Forneça um elemento DOM como raiz.');
  const config = normalizeOptions(options);
  const context = options.context ?? createMotionContext(config);
  const cleanup = [];
  const animations = new Set();
  let destroyed = false;
  const stop = () => {
    for (const animation of animations) animation.cancel?.();
    animations.clear();
  };
  const unsubscribe = context.subscribe(() => { if (context.reduced) stop(); });
  function animate(element, frames, settings = {}) {
    if (destroyed || context.reduced || config.duration === 0) return Promise.resolve();
    const duration = config.duration;
    if (context.gsap) {
      const originalStyle = element.getAttribute('style');
      try {
        let done, tween;
        const promise = new Promise(resolve => { done = resolve; });
        const handle = { cancel() { tween?.revert(); done(); } };
        tween = context.gsap.fromTo(element, frames[0], {
          ...frames.at(-1), duration: duration / 1000, delay: (settings.delay ?? 0) / 1000,
          ease: 'power3.out', onComplete: () => { tween?.revert(); animations.delete(handle); done(); },
        });
        animations.add(handle);
        return promise.finally(() => animations.delete(handle));
      } catch {
        originalStyle === null ? element.removeAttribute('style') : element.setAttribute('style', originalStyle);
        return Promise.resolve();
      }
    }
    if (!element.animate) return Promise.resolve();
    try {
      const animation = element.animate(frames, { duration, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both', ...settings });
      animations.add(animation);
      return animation.finished.catch(() => {}).finally(() => { animation.cancel(); animations.delete(animation); });
    } catch {
      return Promise.resolve(); // Falha do motor deixa o HTML original visível.
    }
  }
  function listen(target, event, callback, settings) {
    target.addEventListener(event, callback, settings);
    cleanup.push(() => target.removeEventListener(event, callback, settings));
  }
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    stop(); unsubscribe();
    cleanup.reverse().forEach(dispose => dispose());
    if (!options.context) context.destroy();
  }
  return { root, config, context, cleanup, animate, listen, stop, destroy };
}

export function reveal(root, options = {}, kind = 'text') {
  const s = scope(root, options);
  const targets = [...root.querySelectorAll('[data-reveal-item]')];
  const elements = targets.length ? targets : [root];
  const play = () => {
    s.stop();
    return Promise.all(elements.map((element, index) => {
      const from = kind === 'image'
        ? { clipPath: 'inset(0 0 100% 0)', transform: 'scale(1.04)', opacity: 1 }
        : { opacity: 0, transform: `translateY(${24 * s.config.intensity}px)` };
      return s.animate(element, [from, { opacity: 1, transform: 'none', clipPath: 'inset(0 0 0% 0)' }], { delay: index * Math.min(80, s.config.duration / 8) });
    }));
  };
  if (options.auto !== false) {
    if (globalThis.IntersectionObserver) {
      const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); play(); }
      }, { threshold: 0.12 });
      observer.observe(root); s.cleanup.push(() => observer.disconnect());
    } else play();
  }
  return { play, refresh() {}, destroy: s.destroy };
}

export function watchScroll(s, update) {
  let frame = 0;
  const tick = () => {
    frame = 0;
    const rect = s.root.getBoundingClientRect();
    const height = globalThis.innerHeight || 1;
    const progress = Math.max(0, Math.min(1, (height - rect.top) / (height + rect.height)));
    update(progress);
  };
  const request = () => { if (!frame) frame = requestAnimationFrame(tick); };
  s.listen(globalThis, 'scroll', request, { passive: true });
  s.listen(globalThis, 'resize', request);
  s.cleanup.push(s.context.subscribe(request), () => cancelAnimationFrame(frame));
  request();
  return request;
}

export function styled(root, options = {}, attribute, value) {
  const s = scope(root, options);
  const previous = root.getAttribute(attribute);
  root.setAttribute(attribute, value);
  s.cleanup.push(() => previous === null ? root.removeAttribute(attribute) : root.setAttribute(attribute, previous));
  return { play: () => Promise.resolve(), refresh() {}, destroy: s.destroy };
}
