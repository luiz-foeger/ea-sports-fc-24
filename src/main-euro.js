import './styles/base.css';
import './styles/home.css';
import './styles/euro.css';
import { gsap, ScrollTrigger, initSmoothScroll, scrollToHash, reducedMotion, isTouch, getLenis } from './core/motion.js';
import { initCursor, initMagnetic } from './core/cursor.js';
import {
  headerHTML, footerHTML, preloaderHTML, wipeHTML, initHeader, runPreloader,
  initPageTransitions, revealPageTransition, initCounters, initReveals,
} from './core/layout.js';
import { initSplitHeadings, initTilt } from './core/effects.js';
import { sfxTick, sfxWhistle } from './core/audio.js';
import { renderEuro, groupCards } from './euro/render.js';
import { teams, euroPalette } from './content/euro24.js';
import { hasWebGL } from './three/utils.js';

/* ── Render ─────────────────────────────────────────── */
document.getElementById('app').innerHTML = [
  preloaderHTML('Carregando 24 seleções e 10 estádios'),
  wipeHTML(),
  headerHTML({ base: '/' }),
  renderEuro(),
  footerHTML(),
].join('');

const webgl = hasWebGL();
if (!webgl) document.documentElement.classList.add('no-webgl');
initSmoothScroll();
initCursor();
initHeader();
initPageTransitions();
document.querySelector('.nav a.is-highlight')?.classList.add('is-active');

/* ── Grupos ─────────────────────────────────────────── */
const cardsWrap = document.querySelector('.e-group-cards');
function showGroup(id, animate = true) {
  document.querySelectorAll('.e-group-tab').forEach((b) => b.classList.toggle('is-active', b.dataset.group === id));
  cardsWrap.innerHTML = groupCards(id);
  initTilt(cardsWrap);
  if (animate) {
    gsap.fromTo(cardsWrap.children, { rotateY: -90, opacity: 0, y: 40 }, { rotateY: 0, opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'expo.out', transformPerspective: 900 });
  }
}
document.querySelectorAll('.e-group-tab').forEach((b) => b.addEventListener('click', () => { showGroup(b.dataset.group); sfxTick(1300); }));
showGroup('A', false);

/* ── Hero 3D ────────────────────────────────────────── */
const heroEl = document.querySelector('.e-hero');
let scene = null;
const sceneReady = webgl
  ? import('./three/euro-scene.js').then(({ createEuroScene }) => {
    scene = createEuroScene(heroEl.querySelector('.e-hero-stage'), {
      teams,
      tooltip: heroEl.querySelector('.e-tooltip'),
      onTeam: (id) => {
        scene.focusTeam(id);
        showGroup(teams[id].group);
        sfxWhistle();
        const target = document.querySelector('#grupos');
        getLenis() ? getLenis().scrollTo(target, { duration: 1.8 }) : target.scrollIntoView({ behavior: 'smooth' });
      },
    });
  }).catch((e) => { console.warn(e); document.documentElement.classList.add('no-webgl'); })
  : Promise.resolve();

ScrollTrigger.create({ trigger: heroEl, start: 'top top', end: 'bottom top', scrub: true, onUpdate: (s) => scene?.setProgress(s.progress) });
gsap.to('.e-hero-content', { yPercent: -20, opacity: 0, ease: 'none', scrollTrigger: { trigger: heroEl, start: 'top top', end: '75% top', scrub: true } });

/* ── Intro: palavras acendem com o scroll ───────────── */
gsap.fromTo('.e-quote .w', { opacity: 0.12 }, {
  opacity: 1, stagger: 0.1, ease: 'none',
  scrollTrigger: { trigger: '.e-quote', start: 'top 80%', end: 'bottom 45%', scrub: true },
});
gsap.fromTo('.e-keyart', { clipPath: 'inset(18% 12% 18% 12% round 30px)' }, {
  clipPath: 'inset(0% 0% 0% 0% round 18px)', ease: 'none',
  scrollTrigger: { trigger: '.e-keyart', start: 'top 90%', end: 'center 55%', scrub: true },
});
gsap.fromTo('.e-keyart img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.e-keyart', start: 'top bottom', end: 'bottom top', scrub: true } });

/* ── Modos: scroll horizontal fixado ────────────────── */
const track = document.querySelector('.e-modes-track');
const mm = gsap.matchMedia();
mm.add('(min-width: 901px)', () => {
  if (reducedMotion) return;
  const dist = () => Math.max(0, track.scrollWidth - (innerWidth - track.getBoundingClientRect().left) + 80);
  gsap.to(track, {
    x: () => -dist(),
    ease: 'none',
    scrollTrigger: { trigger: '.e-modes', start: 'top top', end: () => `+=${dist() + innerHeight * 0.3}`, scrub: 1, pin: '.e-modes-pin', invalidateOnRefresh: true },
  });
});
gsap.from('.e-mode', { y: 100, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.e-modes', start: 'top 70%' } });

/* ── Estádios: prévia segue o cursor ────────────────── */
const preview = document.querySelector('.e-stadium-preview');
const imgs = preview.querySelectorAll('img');
if (!isTouch) {
  const xTo = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3.out' });
  const yTo = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3.out' });
  const rTo = gsap.quickTo(preview, 'rotation', { duration: 0.8, ease: 'power3.out' });
  let lastX = 0;
  const list = document.querySelector('.e-stadium-list');
  list.addEventListener('pointermove', (e) => {
    const r = list.parentElement.getBoundingClientRect();
    xTo(e.clientX - r.left); yTo(e.clientY - r.top);
    rTo(Math.max(-12, Math.min(12, (e.clientX - lastX) * 0.6))); lastX = e.clientX;
  });
  document.querySelectorAll('.e-stadium').forEach((row) => row.addEventListener('pointerenter', () => {
    imgs.forEach((im, i) => im.classList.toggle('is-on', i === +row.dataset.img));
    sfxTick(1700);
  }));
  list.addEventListener('pointerenter', () => gsap.to(preview, { scale: 1, opacity: 1, duration: 0.5, ease: 'expo.out' }));
  list.addEventListener('pointerleave', () => gsap.to(preview, { scale: 0.6, opacity: 0, duration: 0.4 }));
}
gsap.from('.e-stadium', { y: 50, opacity: 0, duration: 1, stagger: 0.05, ease: 'expo.out', scrollTrigger: { trigger: '.e-stadium-list', start: 'top 80%' } });

/* ── Cartas especiais: leque que se abre ────────────── */
gsap.from('.e-card', {
  y: 200, rotate: (i) => (i - 2.5) * 14, opacity: 0, duration: 1.4, stagger: 0.07, ease: 'expo.out',
  scrollTrigger: { trigger: '.e-cards', start: 'top 80%' },
});
document.querySelectorAll('.e-card').forEach((c) => {
  c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    c.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  });
});

/* ── Campeã: placar + confete ───────────────────────── */
function confetti(canvas) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = canvas.offsetWidth * dpr; canvas.height = canvas.offsetHeight * dpr;
  const parts = Array.from({ length: 220 }, () => ({
    x: canvas.width / 2 + (Math.random() - 0.5) * 200 * dpr, y: canvas.height * 0.55,
    vx: (Math.random() - 0.5) * 26 * dpr, vy: (-Math.random() * 26 - 10) * dpr,
    r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
    w: (6 + Math.random() * 8) * dpr, h: (3 + Math.random() * 5) * dpr,
    c: euroPalette[Math.floor(Math.random() * euroPalette.length)],
  }));
  let frames = 0;
  (function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts.forEach((p) => {
      p.vy += 0.55 * dpr; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.scale(1, Math.cos(p.r * 3));
      ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (++frames < 360) requestAnimationFrame(tick); else ctx.clearRect(0, 0, canvas.width, canvas.height);
  })();
}
ScrollTrigger.create({
  trigger: '.e-champion', start: 'top 55%', once: true,
  onEnter: () => {
    const tl = gsap.timeline();
    document.querySelectorAll('[data-score]').forEach((b, i) => {
      const o = { v: 0 };
      tl.to(o, { v: +b.dataset.score, duration: 0.8, ease: 'power2.out', onUpdate: () => { b.textContent = Math.round(o.v); } }, i * 0.2);
    });
    tl.from('.e-champ-title .cc', { yPercent: 120, rotate: 8, duration: 1.2, stagger: 0.05, ease: 'expo.out' }, 0.3)
      .add(() => { if (!reducedMotion) confetti(document.querySelector('.e-confetti')); sfxWhistle(); }, 0.6)
      .from('.e-champ-sub, .e-champion .lead, .e-champion .btn', { y: 30, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }, 0.8);
  },
});

initCounters();
initReveals();
initSplitHeadings();
initTilt();
initMagnetic();

/* ── Preloader → intro ──────────────────────────────── */
const img = (src) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = src; });
const { fromTransition } = await runPreloader(
  [document.fonts.ready, sceneReady, img('/media/euro/logo-side.webp'), ...Object.values(teams).slice(0, 8).map((t) => img(t.img))],
  { minTime: 1100 },
);

const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
intro
  .from('.e-hero-bg i', { scaleX: 0, duration: 1.6, stagger: 0.1 }, 0)
  .from('.e-hero-logo', { scale: 0.6, opacity: 0, duration: 1.2 }, 0.2)
  .from('.e-hero-title .line > span', { yPercent: 115, rotate: 6, duration: 1.4, stagger: 0.1 }, 0.25)
  .from('.e-hero-content .kicker, .e-hero-content .lead, .e-hero-content .hero-ctas', { y: 30, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.5)
  .from('.e-hero .hero-hud > *', { opacity: 0, duration: 1 }, 1);
if (scene) intro.add(scene.intro(), 0.1);

ScrollTrigger.refresh();
if (scrollToHash({ immediate: fromTransition }) && location.hash !== '#top') {
  intro.progress(1);
}
revealPageTransition();
addEventListener('load', () => ScrollTrigger.refresh());
