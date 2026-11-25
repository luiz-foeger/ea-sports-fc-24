import { gsap, isTouch } from './motion.js';

/**
 * Cursor customizado: ponto + anel com lerp.
 * Elementos com [data-cursor="LABEL"] mostram um rótulo no anel;
 * links/botões aumentam o anel.
 */
let api = { setLabel: () => {} };
/** Define/limpa o rótulo do cursor manualmente (ex.: hover em objetos 3D). */
export const setCursorLabel = (text) => api.setLabel(text);

export function initCursor() {
  if (isTouch) return;
  document.documentElement.classList.add('has-cursor');
  const root = document.createElement('div');
  root.className = 'cursor';
  root.innerHTML = '<div class="cursor-ring"><span class="cursor-label"></span></div><div class="cursor-dot"></div>';
  document.body.appendChild(root);

  const ring = root.querySelector('.cursor-ring');
  const dot = root.querySelector('.cursor-dot');
  const label = root.querySelector('.cursor-label');
  let manual = null;
  api.setLabel = (text) => {
    manual = text;
    if (text) { label.textContent = text; root.classList.add('has-label'); }
    else root.classList.remove('has-label');
  };
  const pos = { x: innerWidth / 2, y: innerHeight / 2 };
  const ringPos = { ...pos };
  const setDot = { x: gsap.quickSetter(dot, 'x', 'px'), y: gsap.quickSetter(dot, 'y', 'px') };
  const setRing = { x: gsap.quickSetter(ring, 'x', 'px'), y: gsap.quickSetter(ring, 'y', 'px') };

  addEventListener('pointermove', (e) => {
    pos.x = e.clientX; pos.y = e.clientY;
    setDot.x(pos.x); setDot.y(pos.y);
  }, { passive: true });
  addEventListener('pointerdown', () => root.classList.add('is-down'));
  addEventListener('pointerup', () => root.classList.remove('is-down'));
  document.addEventListener('mouseleave', () => gsap.to(root, { opacity: 0, duration: 0.3 }));
  document.addEventListener('mouseenter', () => gsap.to(root, { opacity: 1, duration: 0.3 }));

  gsap.ticker.add(() => {
    ringPos.x += (pos.x - ringPos.x) * 0.18;
    ringPos.y += (pos.y - ringPos.y) * 0.18;
    setRing.x(ringPos.x); setRing.y(ringPos.y);
  });

  document.addEventListener('pointerover', (e) => {
    if (manual) return;
    const labeled = e.target.closest('[data-cursor]');
    if (labeled) {
      label.textContent = labeled.dataset.cursor;
      root.classList.add('has-label');
      root.classList.remove('is-hover');
      return;
    }
    root.classList.remove('has-label');
    root.classList.toggle('is-hover', !!e.target.closest('a, button, [data-hover]'));
  });
}

/** Botões magnéticos: [data-magnetic] seguem levemente o ponteiro. */
export function initMagnetic(scope = document) {
  if (isTouch) return;
  scope.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic) || 0.35;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}
