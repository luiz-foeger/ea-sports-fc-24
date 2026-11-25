import { gsap, ScrollTrigger, isTouch, reducedMotion } from './motion.js';

/** Títulos .split-lines: cada linha sobe de dentro da máscara. */
export function initSplitHeadings(scope = document) {
  scope.querySelectorAll('.split-lines').forEach((h) => {
    gsap.from(h.querySelectorAll('.line > span'), {
      yPercent: 115, rotate: 4, duration: 1.3, ease: 'expo.out', stagger: 0.09,
      scrollTrigger: { trigger: h, start: 'top 85%' },
    });
  });
}

/** Tilt 3D genérico para [data-tilt]. */
export function initTilt(scope = document) {
  if (isTouch || reducedMotion) return;
  scope.querySelectorAll('[data-tilt]').forEach((el) => {
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
    gsap.set(el, { transformPerspective: 900 });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      rx((0.5 - y) * 12); ry((x - 0.5) * 14);
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}

/** Parallax simples: [data-speed="0.2"]. */
export function initParallax(scope = document) {
  if (reducedMotion) return;
  scope.querySelectorAll('[data-speed]').forEach((el) => {
    const s = parseFloat(el.dataset.speed);
    gsap.fromTo(el, { yPercent: -s * 50 }, {
      yPercent: s * 50, ease: 'none',
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

export { ScrollTrigger };
