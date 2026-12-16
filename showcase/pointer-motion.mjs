import { gsap } from 'gsap';

// Tilt the media inside its section so it never competes with scroll transforms.
export function createPointerMotion({ preference, paused }) {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const listeners = [], resets = [];
  const enabled = () => fine.matches && !preference.matches && !paused();
  const bind = (node, type, fn) => { node.addEventListener(type, fn, { passive: true }); listeners.push(() => node.removeEventListener(type, fn)); };
  const settle = (node, vars) => {
    gsap.killTweensOf(node, Object.keys(vars).join(','));
    if (!enabled()) { gsap.set(node, vars); node.style.willChange = ''; return; }
    gsap.to(node, { ...vars, duration: .55, ease: 'power3.out', overwrite: 'auto', onComplete: () => { node.style.willChange = ''; } });
  };
  const tilt = (surface, target, strength) => {
    const reset = () => settle(target, { rotationX: 0, rotationY: 0, x: 0, y: 0 }); resets.push(reset);
    bind(surface, 'pointermove', event => {
      if (!enabled()) return;
      const r = surface.getBoundingClientRect(); const x = (event.clientX - r.left) / r.width - .5, y = (event.clientY - r.top) / r.height - .5;
      target.style.willChange = 'transform';
      gsap.to(target, { rotationX: -y * strength, rotationY: x * strength, transformPerspective: 1200, duration: .65, ease: 'power3.out', overwrite: 'auto' });
    });
    bind(surface, 'pointerleave', reset);
  };
  const product = document.querySelector('.product-window');
  tilt(product, product, 5);
  document.querySelectorAll('.study').forEach(study => tilt(study, study.querySelector('img'), 8));
  const film = document.querySelector('.film-player'); tilt(film, film.querySelector('video'), 3);
  const closing = document.querySelector('.closing'), mark = closing.querySelector('img');
  tilt(closing, mark, 14);
  document.querySelectorAll('.launch,.collection-link').forEach(button => {
    const reset = () => settle(button, { x: 0, y: 0 }); resets.push(reset);
    bind(button, 'pointermove', event => {
      if (!enabled()) return;
      const r = button.getBoundingClientRect();
      gsap.to(button, { x: ((event.clientX - r.left) / r.width - .5) * 5, y: ((event.clientY - r.top) / r.height - .5) * 4, duration: .3, ease: 'power3.out', overwrite: true });
    });
    bind(button, 'pointerleave', reset);
  });
  const reset = () => resets.forEach(fn => fn());
  fine.addEventListener('change', reset);
  return { reset, dispose() { listeners.forEach(fn => fn()); fine.removeEventListener('change', reset); resets.forEach(fn => fn()); } };
}
