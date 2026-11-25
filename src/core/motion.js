import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
export const isMobile = window.matchMedia('(max-width: 760px)').matches;

let lenis = null;

/** Scroll suave (Lenis) sincronizado ao ticker do GSAP/ScrollTrigger. */
export function initSmoothScroll() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  if (reducedMotion) return null;
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();

  // Âncoras internas com scroll suave
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    lenis.scrollTo(el, { offset: 0, duration: 1.6 });
  });
  return lenis;
}

export const getLenis = () => lenis;
export const startScroll = () => { lenis?.start(); document.body.classList.remove('is-loading'); };
export const stopScroll = () => lenis?.stop();

/** Velocidade de scroll normalizada (usada em marquees/skew). */
export function scrollVelocity() {
  return lenis ? lenis.velocity : 0;
}

export { gsap, ScrollTrigger, SplitText };
