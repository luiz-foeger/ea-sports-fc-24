import './styles/base.css';
import './styles/home.css';
import { gsap, ScrollTrigger, initSmoothScroll, reducedMotion } from './core/motion.js';
import { initCursor, initMagnetic } from './core/cursor.js';
import {
  headerHTML, footerHTML, preloaderHTML, wipeHTML, initHeader, runPreloader, initPageTransitions,
  initVideoModal, initLazyVideos, initCounters, initMarquees, initReveals,
} from './core/layout.js';
import { initSplitHeadings, initTilt, initParallax } from './core/effects.js';
import { renderHome } from './home/render.js';
import { initPlaystyles } from './home/playstyles.js';
import { initIdols } from './home/idols.js';
import { initBuy, initModes } from './home/buy-modes.js';
import { hasWebGL } from './three/utils.js';
import { media } from './content/index.js';

const EURO_COLORS = ['#e8202a', '#ffd400', '#00a650', '#2552a8', '#111214'];

/* ── Render ─────────────────────────────────────────── */
const app = document.getElementById('app');
app.innerHTML = [
  preloaderHTML('Dica · arraste a bola e clique para chutar'),
  wipeHTML(EURO_COLORS),
  headerHTML(),
  renderHome(),
  footerHTML(),
].join('');

const webgl = hasWebGL();
if (!webgl) document.documentElement.classList.add('no-webgl');

initSmoothScroll();
initCursor();
initHeader();
initPageTransitions();

/* ── Hero 3D (carregado sob demanda) ────────────────── */
const heroEl = document.querySelector('.hero');
const kicksEl = document.querySelector('[data-kicks]');
let hero = null;
const heroReady = webgl
  ? import('./three/hero-scene.js').then(({ createHeroScene }) => {
    hero = createHeroScene(heroEl.querySelector('.hero-stage'), { interactionRoot: heroEl, onKick });
  }).catch((err) => { console.warn('WebGL indisponível', err); document.documentElement.classList.add('no-webgl'); })
  : Promise.resolve();

function onKick(n) {
  kicksEl.textContent = String(n).padStart(2, '0');
  gsap.fromTo(kicksEl, { scale: 1.6, color: '#07f468' }, { scale: 1, color: '#ffffff', duration: 0.8, ease: 'elastic.out(1, 0.4)' });
  const msg = { 3: 'Hat-trick! ⚽', 10: 'Modo artilheiro desbloqueado', 25: 'Lenda do Ultimate Team' }[n];
  if (msg) toast(msg);
}

function toast(text) {
  const t = document.createElement('div');
  t.className = 'toast mono';
  t.textContent = text;
  document.body.appendChild(t);
  gsap.timeline({ onComplete: () => t.remove() })
    .fromTo(t, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out' })
    .to(t, { y: -20, opacity: 0, duration: 0.5, delay: 2 });
}

/* ── Seções ─────────────────────────────────────────── */
const trailer = initVideoModal(media.trailer, media.trailerPoster);
document.querySelectorAll('[data-open-trailer]').forEach((el) => el.addEventListener('click', trailer.open));

initPlaystyles(document.querySelector('.playstyles'));
initIdols(document.querySelector('.idols'));
initModes(document.querySelector('.modes'));
initBuy(document.querySelector('.buy'), { webgl });
initLazyVideos();
initCounters();
initMarquees();
initReveals();
initSplitHeadings();
initTilt();
initParallax();
initMagnetic();

/* ── Motion: hero no scroll ─────────────────────────── */
ScrollTrigger.create({
  trigger: heroEl, start: 'top top', end: 'bottom top', scrub: true,
  onUpdate: (s) => hero?.setProgress(s.progress),
});
gsap.to('.hero-content', {
  yPercent: -25, opacity: 0, ease: 'none',
  scrollTrigger: { trigger: heroEl, start: 'top top', end: '80% top', scrub: true },
});
gsap.to('.hero-hud', {
  opacity: 0, ease: 'none',
  scrollTrigger: { trigger: heroEl, start: 'top top', end: '30% top', scrub: true },
});

/* ── Motion: revelação do vídeo (pin) ───────────────── */
if (!reducedMotion) {
  const tl = gsap.timeline({
    scrollTrigger: { trigger: '.reveal', start: 'top top', end: '+=170%', scrub: 1, pin: '.reveal-pin' },
  });
  tl.fromTo('.reveal-media', { clipPath: 'inset(32% 34% 32% 34% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 })
    .fromTo('.reveal-media video', { scale: 1.4 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
    .fromTo('.reveal-title .rc', { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.03, duration: 0.4, ease: 'expo.out' }, 0.05)
    .to('.reveal-title', { scale: 1.25, opacity: 0.12, duration: 0.6, ease: 'power1.in' }, 0.75)
    .fromTo('.reveal-copy', { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'expo.out' }, 0.9)
    .to({}, { duration: 0.3 });
}

/* ── Motion: faixas da EURO ─────────────────────────── */
gsap.fromTo('.euro-stripes i', { scaleX: 0 }, {
  scaleX: 1, ease: 'expo.out', duration: 1.6, stagger: 0.06,
  scrollTrigger: { trigger: '.euro-teaser', start: 'top 70%' },
});
gsap.to('.euro-stripes', {
  rotate: -8, yPercent: -10, ease: 'none',
  scrollTrigger: { trigger: '.euro-teaser', start: 'top bottom', end: 'bottom top', scrub: true },
});

/* ── Rodapé: letras saltam ──────────────────────────── */
gsap.from('.footer-big', {
  yPercent: 60, opacity: 0, duration: 1.4, ease: 'expo.out',
  scrollTrigger: { trigger: '.site-footer', start: 'top 85%' },
});

/* ── Preloader → intro ──────────────────────────────── */
const firstImg = (src) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = src; });
await runPreloader([
  document.fonts.ready,
  heroReady,
  firstImg('/media/brand/fc24-logo.webp'),
  firstImg(media.heroPoster),
  new Promise((r) => setTimeout(r, 300)),
]);

const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
intro
  .from('.hero-title .line > span', { yPercent: 115, rotate: 6, duration: 1.4, stagger: 0.1 }, 0.1)
  .from('.hero-kicker', { x: -30, opacity: 0, duration: 1 }, 0.4)
  .from('.hero-lead, .hero-ctas, .hero-platforms', { y: 30, opacity: 0, duration: 1.2, stagger: 0.08 }, 0.5)
  .from('.hero-hud > *', { opacity: 0, y: 20, duration: 1, stagger: 0.1 }, 1.0);
if (hero) intro.add(hero.intro(), 0);

ScrollTrigger.refresh();
addEventListener('load', () => ScrollTrigger.refresh());
