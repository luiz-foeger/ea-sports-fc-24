import './styles/base.css';
import './styles/home.css';
import { gsap, ScrollTrigger, initSmoothScroll, scrollToHash, reducedMotion, isTouch } from './core/motion.js';
import { initCursor, initMagnetic } from './core/cursor.js';
import {
  headerHTML, footerHTML, preloaderHTML, wipeHTML, initHeader, runPreloader,
  initPageTransitions, revealPageTransition,
  initVideoModal, initLazyVideos, initCounters, initMarquees, initReveals,
} from './core/layout.js';
import { initSplitHeadings, initTilt, initParallax } from './core/effects.js';
import { renderHome, badgeSVG } from './home/render.js';
import { initIdols } from './home/idols.js';
import { initBuy, initModes } from './home/buy-modes.js';
import { initHeroMotion } from './home/hero-motion.js';
import { hasWebGL } from './three/utils.js';
import { media, physics } from './content/index.js';

/* ── Render ─────────────────────────────────────────── */
const app = document.getElementById('app');
app.innerHTML = [
  preloaderHTML('EA SPORTS FC™ 24 · Bem-vindo ao Clube'),
  wipeHTML(),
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

/* ── Headline da hero (oculta até o impacto do chute) ── */
const heroEl = document.querySelector('.hero');
const headline = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
headline
  .from('.hero-lockup', { y: 20, opacity: 0, duration: 0.85 }, 0)
  .from('.hero-title .line > span', { yPercent: 140, rotate: 5, opacity: 0, duration: 1.3, stagger: 0.1 }, 0)
  .from('.hero-kicker', { x: -24, opacity: 0, duration: 0.9 }, 0.15)
  .from('.hero-lead, .hero-ctas, .hero-platforms', { y: 28, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.25)
  .from('.hero-hud > *', { opacity: 0, y: 18, duration: 0.9 }, 0.55);

const heroMotion = initHeroMotion(heroEl, { motion: 'intro', headline });

/* ── Toast para marcos de chutes ────────────────────── */
function onKickMilestone(n) {
  const msg = { 3: 'Hat-trick! ⚽', 10: 'Modo artilheiro desbloqueado', 25: 'Lenda do Ultimate Team' }[n];
  if (!msg) return;
  const t = document.createElement('div');
  t.className = 'toast mono';
  t.textContent = msg;
  document.body.appendChild(t);
  gsap.timeline({ onComplete: () => t.remove() })
    .fromTo(t, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out' })
    .to(t, { y: -20, opacity: 0, duration: 0.5, delay: 2 });
}

/* ── Hero: atmosfera WebGL + parallax suave no mouse ── */
const atmoReady = webgl
  ? import('./three/hero-atmosphere.js').then(({ createHeroAtmosphere }) => {
    const slot = heroEl.querySelector('.hero-atmo');
    if (slot) createHeroAtmosphere(slot, { interactionRoot: heroEl });
  }).catch((err) => console.warn('Atmosfera WebGL indisponível', err))
  : Promise.resolve();

if (!isTouch && !reducedMotion) {
  const mediaWrap = heroEl.querySelector('.hero-media-wrap');
  const xTo = gsap.quickTo(mediaWrap, 'x', { duration: 1.1, ease: 'power3.out' });
  const yTo = gsap.quickTo(mediaWrap, 'y', { duration: 1.1, ease: 'power3.out' });
  heroEl.addEventListener('pointermove', (e) => {
    const nx = e.clientX / innerWidth - 0.5;
    const ny = e.clientY / innerHeight - 0.5;
    xTo(-nx * 24); yTo(-ny * 16);
  }, { passive: true });
}

/* ── Seção unificada: Física em Campo 3D + Estilos ──── */
{
  const labEl = document.querySelector('.ball-lab');
  const kicksEl = labEl.querySelector('[data-kicks]');
  const rpmEl = labEl.querySelector('[data-rpm]');
  const cardEl = labEl.querySelector('[data-lab-card]');
  const badgeEl = labEl.querySelector('[data-lab-badge]');
  const catEl = labEl.querySelector('[data-lab-cat]');
  const titleEl = labEl.querySelector('[data-lab-title]');
  const descEl = labEl.querySelector('[data-lab-desc]');
  const plusInput = labEl.querySelector('[data-lab-plus]');

  let currentPreset = physics.presets[0];
  let isPlus = false;
  let labBall = null;

  const activeProfile = () => {
    const p = currentPreset;
    if (!isPlus) return p;
    return {
      ...p,
      color: '#e8c872',
      spin: p.spin.map((v) => v * 1.25),
      jump: Math.min(2.6, p.jump * 1.12),
      bloom: p.bloom + 0.35,
      glow: p.glow + 0.9,
    };
  };

  function applyPreset({ kick = true, flip = true } = {}) {
    const prof = activeProfile();
    labEl.style.setProperty('--lab-accent', prof.color);
    cardEl?.classList.toggle('is-plus', isPlus);
    if (catEl) catEl.textContent = isPlus ? `${currentPreset.cat} · Elite +` : currentPreset.cat;
    if (titleEl) titleEl.textContent = `${currentPreset.label}${isPlus ? '+' : ''}`;
    if (descEl) {
      descEl.textContent = currentPreset.desc;
      if (flip) gsap.fromTo(descEl, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'expo.out' });
    }
    if (badgeEl) {
      badgeEl.innerHTML = badgeSVG(currentPreset.id, isPlus);
      if (flip) {
        gsap.fromTo(badgeEl, { rotateY: -180, scale: 0.82 }, { rotateY: 0, scale: 1, duration: 0.72, ease: 'expo.out', transformPerspective: 600 });
      }
    }
    if (labBall) {
      labBall.setStyle(prof);
      if (kick) labBall.kick(prof);
    }
  }

  labEl.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
    labEl.querySelectorAll('[data-preset]').forEach((x) => x.classList.toggle('is-active', x === b));
    currentPreset = physics.presets.find((x) => x.id === b.dataset.preset) || physics.presets[0];
    applyPreset({ kick: true, flip: true });
  }));

  plusInput?.addEventListener('change', () => {
    isPlus = plusInput.checked;
    applyPreset({ kick: true, flip: true });
  });

  badgeEl?.addEventListener('click', () => {
    applyPreset({ kick: true, flip: true });
  });

  if (webgl) {
    import('./three/ball-scene.js').then(({ createBallScene }) => {
      labBall = createBallScene(labEl.querySelector('.ball-lab-stage'), {
        interactionRoot: labEl,
        mode: 'stage',
        autoIntro: true,
        onKick: (n) => {
          kicksEl.textContent = String(n).padStart(2, '0');
          gsap.fromTo(kicksEl, { scale: 1.5, color: activeProfile().color }, { scale: 1, color: '#ffffff', duration: 0.8, ease: 'elastic.out(1, 0.4)' });
          onKickMilestone(n);
        },
        onTelemetry: ({ rpm }) => {
          if (rpmEl) rpmEl.textContent = String(Math.min(999, rpm)).padStart(3, '0');
        },
      });
      labBall.setStyle(activeProfile());

      ScrollTrigger.create({
        trigger: labEl, start: 'top bottom', end: 'bottom top', scrub: true,
        onUpdate: (s) => labBall.setProgress((s.progress - 0.5) * 0.6),
      });
    }).catch((err) => console.warn('Cena 3D da bola indisponível', err));
  }
}

/* ── Demais seções ──────────────────────────────────── */
const trailer = initVideoModal(media.trailer, media.trailerPoster);
document.querySelectorAll('[data-open-trailer]').forEach((el) => el.addEventListener('click', trailer.open));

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
gsap.to('.hero-media-wrap', {
  scale: 1.14, yPercent: 12, ease: 'none',
  scrollTrigger: { trigger: heroEl, start: 'top top', end: 'bottom top', scrub: true },
});
gsap.to('.hero-content', {
  yPercent: -22, autoAlpha: 0, ease: 'none',
  scrollTrigger: { trigger: heroEl, start: 'top top', end: '80% top', scrub: true },
});
gsap.to('.hero-hud', {
  autoAlpha: 0, ease: 'none',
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
    .to('.reveal-title', { scale: 1.18, opacity: 0.12, duration: 0.6, ease: 'power1.in' }, 0.75)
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
const { fromTransition } = await runPreloader([
  document.fonts.ready,
  atmoReady,
  heroMotion.ready,
  firstImg('/media/brand/fc24-logo.webp'),
  firstImg(media.heroPoster),
]);

const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
intro.from('.hero-media-wrap', { scale: 1.08, duration: 1.85 }, 0);
heroMotion.start();

ScrollTrigger.refresh();
if (scrollToHash({ immediate: fromTransition }) && location.hash !== '#top' && location.hash !== '#inicio') {
  intro.progress(1);
  heroEl.classList.add('is-settled', 'is-looping');
  headline.progress(1);
}
revealPageTransition();
addEventListener('load', () => ScrollTrigger.refresh());
