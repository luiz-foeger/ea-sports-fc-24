import { gsap, ScrollTrigger, getLenis, startScroll, reducedMotion, normalizePath } from './motion.js';
import { toggleSound, onSoundChange, sfxTick } from './audio.js';
import { site, nav } from '../content/index.js';

const arrow = '<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
export const icons = {
  arrow,
  play: '<svg class="btn-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  external: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.6 6.9L22 9.3l-5.8 4.6 2 7.1L12 17l-6.2 4 2-7.1L2 9.3l7.4-.4z"/></svg>',
};

/** Botão com rótulo que "rola" no hover. */
export const btn = ({ label, href, cls = 'btn-primary', icon = arrow, attrs = '' }) => {
  const tag = href ? 'a' : 'button';
  const h = href ? ` href="${href}"` : ' type="button"';
  return `<${tag} class="btn ${cls}"${h} data-magnetic="0.25" ${attrs}>
    <span class="btn-label"><span>${label}</span><span>${label}</span></span>${icon}
  </${tag}>`;
};

export function headerHTML({ base = '' } = {}) {
  const links = nav.map((n) => {
    const href = n.href.startsWith('#') ? `${base}${n.href}` : n.href;
    return `<a href="${href}" class="${n.highlight ? 'is-highlight' : ''}" data-nav>${n.highlight ? '<span class="dot"></span>' : ''}${n.label}</a>`;
  }).join('');
  return `
  <header class="site-header" id="top">
    <a class="brand" href="/" aria-label="${site.name} — início">
      <img src="${site.logo}" alt="${site.name}" width="120" height="26" />
    </a>
    <nav class="nav" aria-label="Principal">${links}
      <a href="${site.supportUrl}" target="_blank" rel="noopener">Suporte ${icons.external}</a>
    </nav>
    <div class="header-actions">
      <button class="icon-btn sound-toggle" aria-label="Desativar som do chute" aria-pressed="true" data-hover>
        <span class="sound-bars"><i></i><i></i><i></i><i></i></span>
      </button>
      ${btn({ label: 'Comprar', href: `${base}#comprar`, cls: 'btn-primary btn-sm' })}
      <button class="icon-btn menu-toggle" aria-label="Abrir menu"><span></span></button>
    </div>
  </header>`;
}

export function footerHTML() {
  const word = 'FC 24'.split('').map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  return `
  <footer class="site-footer">
    <div class="footer-big" aria-hidden="true">EA SPORTS ${word}</div>
    <div class="footer-grid">
      <div>
        <img src="${site.logo}" alt="${site.name}" style="height:30px;width:auto;margin-bottom:18px" />
        <p class="footer-note">Projeto conceitual de portfólio, sem fins comerciais e sem afiliação com a Electronic Arts ou a UEFA. Marcas e imagens pertencem aos seus donos.</p>
      </div>
      <div><h4>Navegar</h4><ul>
        <li><a href="/#jogo">O Jogo</a></li><li><a href="/#fisica">Física 3D</a></li>
        <li><a href="/#idolos">Ídolos</a></li><li><a href="/#modos">Modos</a></li>
        <li><a href="/euro.html">EURO 2024</a></li></ul></div>
      <div><h4>Suporte</h4><ul>
        <li><a href="${site.supportUrl}" target="_blank" rel="noopener">Central de ajuda</a></li>
        <li><a href="${site.storeUrl}" target="_blank" rel="noopener">Site oficial EA</a></li>
        <li><a href="/#comprar">Edições e lojas</a></li></ul></div>
      <div><h4>Autor</h4><ul>
        <li><a href="${site.author.linkedin}" target="_blank" rel="noopener">LinkedIn</a></li>
        <li><a href="${site.author.instagram}" target="_blank" rel="noopener">Instagram</a></li></ul></div>
    </div>
    <div class="footer-bottom">
      <span>© ${new Date().getFullYear()} · ${site.author.name}</span>
      <a href="#top" data-top>Voltar ao topo ↑</a>
    </div>
  </footer>`;
}

export function preloaderHTML(tip) {
  return `
  <div class="preloader" aria-hidden="true">
    <div class="preloader-panel top"></div><div class="preloader-panel bottom"></div>
    <div class="preloader-inner">
      <img class="preloader-logo" src="${site.logo}" alt="" />
      <div class="preloader-bar"><i></i></div>
    </div>
    <div class="preloader-tip">${tip}</div>
    <div class="preloader-count"><span>0</span><small>%</small></div>
  </div>`;
}

export const WIPE_COLORS = ['#e8202a', '#ffd400', '#00a650', '#2552a8', '#111214'];
export const wipeHTML = (colors = WIPE_COLORS) => `<div class="page-wipe" aria-hidden="true">${colors.map((c) => `<i style="background:${c}"></i>`).join('')}</div>`;

/** Comportamento do header: esconde ao descer, mostra ao subir, menu mobile, som. */
export function initHeader() {
  const header = document.querySelector('.site-header');
  let last = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      header.classList.toggle('is-scrolled', y > 40);
      if (!document.body.classList.contains('is-menu-open')) header.classList.toggle('is-hidden', y > last && y > 400);
      last = y;
    },
  });

  const menuBtn = header.querySelector('.menu-toggle');
  menuBtn.addEventListener('click', () => {
    const open = document.body.classList.toggle('is-menu-open');
    open ? getLenis()?.stop() : getLenis()?.start();
  });
  header.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => {
    document.body.classList.remove('is-menu-open'); getLenis()?.start();
  }));

  const soundBtn = header.querySelector('.sound-toggle');
  soundBtn.addEventListener('click', () => toggleSound());
  onSoundChange((on) => {
    document.body.classList.toggle('is-sound-on', on);
    soundBtn.setAttribute('aria-pressed', on);
    soundBtn.setAttribute('aria-label', on ? 'Desativar som do chute' : 'Ativar som do chute');
  });

  document.querySelectorAll('[data-top]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); getLenis() ? getLenis().scrollTo(0, { duration: 2 }) : scrollTo(0, 0);
  }));

  // Blip sonoro em hovers de navegação
  header.querySelectorAll('.nav a').forEach((a) => a.addEventListener('pointerenter', () => sfxTick(1800)));
}

let fromPageTransition = false;

/**
 * Preloader com progresso real (promises de assets) + mínimo de tempo.
 * Quando viemos de uma transição interna entre páginas, pula o preloader
 * e aguarda apenas as tasks essenciais sob as faixas coloridas.
 */
export async function runPreloader(tasks = [], { minTime = 1400 } = {}) {
  const el = document.querySelector('.preloader');
  const skip = sessionStorage.getItem('fc-skip-preload') === '1';
  if (skip) sessionStorage.removeItem('fc-skip-preload');

  if (fromPageTransition || skip) {
    el?.remove();
    await Promise.all(tasks.map((t) => Promise.resolve(t).catch(() => {})));
    startScroll();
    return { fromTransition: fromPageTransition };
  }

  const count = el.querySelector('.preloader-count span');
  const bar = el.querySelector('.preloader-bar i');
  const state = { p: 0 };
  let done = 0;
  const total = Math.max(tasks.length, 1);
  const target = { v: 0 };

  const render = () => {
    state.p += (target.v - state.p) * 0.12;
    count.textContent = Math.round(state.p);
    bar.style.transform = `scaleX(${state.p / 100})`;
  };
  gsap.ticker.add(render);

  const t0 = performance.now();
  await Promise.all(tasks.map((t) => Promise.resolve(t).catch(() => {}).then(() => {
    done++; target.v = (done / total) * 92;
  })));
  const wait = Math.max(0, minTime - (performance.now() - t0));
  await new Promise((r) => setTimeout(r, wait));
  target.v = 100;
  await new Promise((r) => setTimeout(r, 450));
  gsap.ticker.remove(render);
  count.textContent = '100'; bar.style.transform = 'scaleX(1)';

  return new Promise((resolve) => {
    const tl = gsap.timeline({ onComplete: () => { el.remove(); } });
    tl.to(el.querySelectorAll('.preloader-inner, .preloader-tip, .preloader-count'), { opacity: 0, y: -30, duration: 0.5, ease: 'power3.in', stagger: 0.05 })
      .to(el.querySelector('.top'), { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=0.1')
      .to(el.querySelector('.bottom'), { yPercent: 100, duration: 1.1, ease: 'expo.inOut' }, '<')
      .add(() => { el.style.pointerEvents = 'none'; startScroll(); resolve({ fromTransition: false }); }, '-=0.75');
  });
}

/** Transição entre páginas com faixas coloridas. */
export function initPageTransitions() {
  const wipe = document.querySelector('.page-wipe');
  if (!wipe) return;
  const bars = wipe.querySelectorAll('i');

  // Mantém as faixas cobrindo a tela até a nova página posicionar e revelar
  if (sessionStorage.getItem('fc-wipe')) {
    sessionStorage.removeItem('fc-wipe');
    fromPageTransition = true;
    document.querySelector('.preloader')?.remove();
    gsap.set(bars, { scaleY: 1, transformOrigin: 'top' });
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (normalizePath(url.pathname) === normalizePath(location.pathname)) return;
    e.preventDefault();
    if (reducedMotion) { location.href = a.href; return; }
    sessionStorage.setItem('fc-wipe', '1');
    gsap.set(bars, { transformOrigin: 'bottom' });
    gsap.to(bars, { scaleY: 1, duration: 0.7, ease: 'expo.inOut', stagger: 0.05, onComplete: () => { location.href = a.href; } });
  });
}

/** Levanta as faixas coloridas após uma transição interna entre páginas. */
export function revealPageTransition() {
  if (!fromPageTransition) return;
  fromPageTransition = false;
  const bars = document.querySelectorAll('.page-wipe i');
  if (!bars.length) return;
  gsap.to(bars, { scaleY: 0, duration: 0.85, ease: 'expo.inOut', stagger: 0.045, delay: 0.05 });
}

/** Modal de vídeo — o arquivo só é baixado ao abrir. */
export function initVideoModal(src, poster) {
  const modal = document.createElement('div');
  modal.className = 'video-modal';
  modal.innerHTML = `<button class="close" aria-label="Fechar vídeo" data-hover>✕</button><video playsinline controls loop preload="none" poster="${poster}"></video>`;
  document.body.appendChild(modal);
  const video = modal.querySelector('video');

  const open = () => {
    if (!video.src) video.src = src;
    getLenis()?.stop();
    gsap.to(modal, { autoAlpha: 1, duration: 0.5 });
    gsap.fromTo(video, { scale: 0.85, y: 40 }, { scale: 1, y: 0, duration: 0.9, ease: 'expo.out' });
    video.play().catch(() => {});
  };
  const close = () => {
    video.pause();
    getLenis()?.start();
    gsap.to(modal, { autoAlpha: 0, duration: 0.4 });
  };
  modal.querySelector('.close').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  return { open, close };
}

/** Vídeos [data-lazy-video]: só carregam/tocam quando visíveis. */
export function initLazyVideos(scope = document) {
  const mobile = matchMedia('(max-width: 760px)').matches;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target: v }) => {
      if (isIntersecting) {
        if (!v.src) v.src = (mobile && v.dataset.srcMobile) || v.dataset.src;
        v.play().catch(() => {});
      } else if (v.src) v.pause();
    });
  }, { rootMargin: '200px 0px' });
  scope.querySelectorAll('video[data-lazy-video]').forEach((v) => io.observe(v));
}

/** Contadores numéricos animados [data-count]. */
export function initCounters(scope = document) {
  scope.querySelectorAll('[data-count]').forEach((el) => {
    const end = +el.dataset.count;
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(obj, {
        v: end, duration: 2.2, ease: 'power3.out',
        onUpdate: () => { el.textContent = Math.round(obj.v).toLocaleString('pt-BR'); },
      }),
    });
  });
}

/** Marquee infinito que acelera e inclina com a velocidade de scroll. */
export function initMarquees(scope = document) {
  scope.querySelectorAll('.marquee').forEach((m) => {
    const track = m.querySelector('.marquee-track');
    track.innerHTML += track.innerHTML; // duplica para loop
    const dir = m.dataset.dir === 'right' ? 1 : -1;
    let x = 0; let skew = 0;
    const setX = gsap.quickSetter(track, 'x', 'px');
    const setSkew = gsap.quickSetter(track, 'skewX', 'deg');
    gsap.ticker.add((_, dt) => {
      const vel = getLenis()?.velocity ?? 0;
      const half = track.scrollWidth / 2;
      x += dir * (0.06 * dt + Math.abs(vel) * 0.35);
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      setX(x);
      skew += (Math.max(-12, Math.min(12, vel * 0.6)) - skew) * 0.1;
      setSkew(skew * -dir);
    });
  });
}

/** Revela elementos [data-reveal] ao entrar na tela. */
export function initReveals(scope = document) {
  scope.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 60, opacity: 0, duration: 1.2, ease: 'expo.out',
      delay: parseFloat(el.dataset.delay) || 0,
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });
}
