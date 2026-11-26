import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
export const isMobile = window.matchMedia('(max-width: 760px)').matches;

let lenis = null;

export const normalizePath = (p) => p.replace(/\.html$/, '').replace(/\/index$/, '') || '/';

/** Scroll suave (Lenis) sincronizado ao ticker do GSAP/ScrollTrigger. */
export function initSmoothScroll() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  if (!reducedMotion) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }

  // Âncoras na mesma página (#secao ou /#secao) com scroll suave
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || a.hasAttribute('data-top') || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !url.hash || url.hash.length < 2) return;
    if (normalizePath(url.pathname) !== normalizePath(location.pathname)) return;
    const el = document.querySelector(url.hash);
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 });
    else el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    history.replaceState(null, '', url.hash);
  });
  return lenis;
}

/** Rola para o #hash da URL atual (ex.: ao vir de outra página via /#comprar). */
export function scrollToHash({ immediate = false } = {}) {
  if (!location.hash || location.hash.length < 2) return false;
  let el = null;
  try { el = document.querySelector(location.hash); } catch { return false; }
  if (!el) return false;

  if (lenis) {
    lenis.scrollTo(el, immediate ? { offset: 0, immediate: true } : { offset: 0, duration: 1.4 });
  } else {
    el.scrollIntoView({ behavior: immediate || reducedMotion ? 'auto' : 'smooth' });
  }
  ScrollTrigger.update();
  // Evita que o header fique oculto após um salto programático para baixo
  requestAnimationFrame(() => {
    ScrollTrigger.update();
    document.querySelector('.site-header')?.classList.remove('is-hidden');
  });
  return true;
}

export const getLenis = () => lenis;
export const startScroll = () => { lenis?.start(); document.body.classList.remove('is-loading'); };
export const stopScroll = () => lenis?.stop();

/** Velocidade de scroll normalizada (usada em marquees/skew). */
export function scrollVelocity() {
  return lenis ? lenis.velocity : 0;
}

export { gsap, ScrollTrigger, SplitText };
