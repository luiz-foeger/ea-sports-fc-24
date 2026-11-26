import {
  site, hero, stats, reveal, tech, physics, idols, marquee, modes, euroTeaser, buy, media,
} from '../content/index.js';
import { btn, icons } from '../core/layout.js';

const lines = (arr, cls = '') => arr.map((l) => `<span class="line ${cls}"><span>${l}</span></span>`).join('');

const replayIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';

export const badgeSVG = (id, plus = false) => `
  <svg class="ps-badge ${plus ? 'is-plus' : ''}" viewBox="0 0 100 100" aria-hidden="true">
    <path class="ps-shape" d="M50 4 89 27v46L50 96 11 73V27Z"/>
    <path class="ps-inner" d="M50 14 80 32v36L50 86 20 68V32Z"/>
    <text x="50" y="58" text-anchor="middle">${id}</text>
    ${plus ? '<text class="ps-plus" x="78" y="26" text-anchor="middle">+</text>' : ''}
  </svg>`;

const ball = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><path d="m12 7 4 3-1.5 4.5h-5L8 10z" fill="currentColor"/><path d="M12 7V2M16 10l5-2M14.5 14.5 17 19M9.5 14.5 7 19M8 10 3 8"/></svg>';

function heroVideoTag(cls) {
  return `<video class="${cls}" autoplay muted loop playsinline preload="metadata" poster="${media.heroPoster}">
    <source src="${media.heroVideo.replace('.mp4', '-mobile.mp4')}" type="video/mp4" media="(max-width: 760px)" />
    <source src="${media.heroVideo}" type="video/mp4" />
  </video>`;
}

/** Hero cinematográfica limpa: motion 2.5D do Haaland chegando na bola + atmosfera WebGL. */
function heroHTML() {
  return `
  <section class="hero hero-a has-intro motion-intro" id="inicio" aria-label="Apresentação">
    <div class="hero-media-wrap">
      <img class="hero-plate" src="${media.heroPlate}" srcset="${media.heroPlateMobile} 960w, ${media.heroPlate} 1920w" sizes="100vw" alt="" />
      ${heroVideoTag('hero-video')}
      <canvas class="hero-fx-canvas" aria-hidden="true"></canvas>
      <div class="hero-haaland-rig" aria-hidden="true">
        <img class="hero-ghost g3" src="${media.heroCutout}" srcset="${media.heroCutoutMobile} 960w, ${media.heroCutout} 1920w" sizes="100vw" alt="" />
        <img class="hero-ghost g2" src="${media.heroCutout}" srcset="${media.heroCutoutMobile} 960w, ${media.heroCutout} 1920w" sizes="100vw" alt="" />
        <img class="hero-ghost g1" src="${media.heroCutout}" srcset="${media.heroCutoutMobile} 960w, ${media.heroCutout} 1920w" sizes="100vw" alt="" />
        <img class="hero-cutout" src="${media.heroCutout}" srcset="${media.heroCutoutMobile} 960w, ${media.heroCutout} 1920w" sizes="100vw" alt="" />
      </div>
    </div>
    <div class="hero-atmo webgl-only" aria-hidden="true"></div>
    <div class="hero-vignette"></div>
    <button class="icon-btn hero-rewatch" type="button" data-intro-replay aria-label="Rever entrada" title="Rever entrada" data-hover>${replayIcon}</button>
    <div class="hero-content">
      <img class="hero-lockup" src="${site.logoEA}" alt="EA SPORTS FC" />
      <span class="kicker hero-kicker">${hero.eyebrow}</span>
      <h1 class="display hero-title">${lines(hero.titleLines)}</h1>
      <p class="lead hero-lead">${hero.description}</p>
      <div class="hero-ctas">
        ${btn({ label: hero.primary.label, href: hero.primary.href })}
        ${btn({ label: hero.secondary.label, cls: 'btn-ghost', icon: icons.play, attrs: 'data-open-trailer' })}
      </div>
      <p class="hero-platforms mono">${hero.platforms}</p>
    </div>
    <div class="hero-hud">
      <div class="hud-scroll mono"><span>Role</span><i></i></div>
    </div>
  </section>`;
}

function statsHTML() {
  return `
  <section class="stats" id="jogo" aria-label="Números do jogo">
    ${stats.map((s) => `
      <div class="stat" data-reveal>
        <div class="stat-value"><span data-count="${s.value}">0</span><em>${s.suffix}</em></div>
        <div class="stat-label mono">${s.label}</div>
      </div>`).join('')}
  </section>`;
}

function revealHTML() {
  const chars = reveal.title.split('').map((c) => `<span class="rc">${c}</span>`).join('');
  return `
  <section class="reveal" aria-label="${reveal.title}">
    <div class="reveal-pin">
      <div class="reveal-media" data-cursor="PLAY" data-open-trailer>
        <video muted loop playsinline preload="none" data-lazy-video data-src="${reveal.video}" data-src-mobile="${reveal.video.replace('.mp4', '-mobile.mp4')}" poster="${reveal.poster}"></video>
        <div class="reveal-shade"></div>
      </div>
      <div class="reveal-title display" aria-hidden="true">${chars}</div>
      <div class="reveal-copy">
        <span class="kicker">${reveal.kicker}</span>
        <p class="lead">${reveal.text}</p>
      </div>
    </div>
  </section>`;
}

function techHTML() {
  return `
  <section class="tech section" aria-label="Tecnologia">
    <video class="tech-bg" muted loop playsinline preload="none" data-lazy-video data-src="${media.ambient}" poster="${media.ambient.replace('.mp4', '-poster.jpg')}"></video>
    <div class="tech-grid">
      ${tech.map((t) => `
        <article class="tech-card" data-tilt data-reveal>
          <span class="tech-n mono">${t.n}</span>
          <h3>${t.title}</h3>
          <p>${t.text}</p>
          <span class="tech-line"></span>
        </article>`).join('')}
    </div>
  </section>`;
}

/** Seção unificada: Física em Campo + melhores elementos dos Estilos de Jogo + Bola 3D. */
function physicsHTML() {
  const p0 = physics.presets[0];
  return `
  <section class="ball-lab" id="fisica" aria-label="Física em campo 3D" style="--lab-accent:${p0.color}">
    <div class="ball-lab-stage webgl-only"></div>
    <div class="ball-lab-vignette"></div>
    <div class="ball-lab-content">
      <span class="kicker">${physics.kicker}</span>
      <h2 class="display split-lines">${lines(physics.title)}</h2>
      <p class="lead">${physics.text}</p>
      <div class="lab-presets" role="group" aria-label="Assinatura de chute">
        ${physics.presets.map((p, i) => `
          <button class="lab-preset ${i === 0 ? 'is-active' : ''}" data-preset="${p.id}" style="--lc:${p.color}" data-hover>
            <i></i>${p.label}
          </button>`).join('')}
      </div>
      <div class="lab-card" data-lab-card>
        <button class="lab-card-badge" type="button" data-lab-badge aria-label="Testar assinatura na bola 3D" data-hover>
          ${badgeSVG(p0.id, false)}
        </button>
        <div class="lab-card-info">
          <div class="lab-card-top">
            <span class="lab-card-cat mono" data-lab-cat>${p0.cat}</span>
            <label class="ps-plus-toggle" data-hover>
              <input type="checkbox" data-lab-plus />
              <span class="toggle-track"><i></i></span>
              <span class="mono">Nível +</span>
            </label>
          </div>
          <h3 class="lab-card-title" data-lab-title>${p0.label}</h3>
          <p class="lab-card-desc" data-lab-desc>${p0.desc}</p>
        </div>
      </div>
    </div>
    <div class="ball-lab-hud">
      <div class="lab-telemetry">
        <div class="hud-kicks mono"><span class="hud-label">Chutes</span><strong data-kicks>00</strong></div>
        <div class="hud-kicks mono"><span class="hud-label">Rotação</span><strong data-rpm>035</strong><small>RPM</small></div>
      </div>
    </div>
  </section>`;
}

export const statLabels = { RIT: 'Ritmo', FIN: 'Finalização', PAS: 'Passe', DRI: 'Drible', DEF: 'Defesa', FIS: 'Físico' };

function cardHTML(p, i) {
  const s = Object.entries(p.stats);
  return `
  <div class="ut-card tier-gold" data-index="${i}" style="--focus:${p.focus}">
    <div class="ut-inner">
      <div class="ut-face ut-front">
        <div class="ut-photo" style="background-image:url(${p.img})"></div>
        <div class="ut-sheen"></div><div class="ut-holo"></div><div class="ut-glare"></div>
        <div class="ut-top">
          <div class="ut-rating">${p.rating}</div>
          <div class="ut-pos">${p.pos}</div>
        </div>
        <div class="ut-bottom">
          <div class="ut-name">${p.short}</div>
          <div class="ut-stats">${s.map(([k, v]) => `<span><b>${v}</b>${k}</span>`).join('')}</div>
          <div class="ut-meta mono">${p.club} · ${p.nation}</div>
        </div>
      </div>
      <div class="ut-face ut-back">
        <div class="ut-back-head"><span class="mono">${p.pos} · ${p.rating} OVR</span><strong>${p.name}</strong></div>
        <ul class="ut-bars">
          ${s.map(([k, v]) => `<li><span>${statLabels[k]}</span><i style="--v:${v}%"></i><b>${v}</b></li>`).join('')}
        </ul>
        <div class="ut-plus">
          <span class="mono">Destaques em campo</span>
          <div>${p.plus.map((item) => `<span class="ut-plus-item">${badgeSVG(item.id, item.name.endsWith('+'))}${item.name}</span>`).join('')}</div>
        </div>
      </div>
    </div>
  </div>`;
}

function idolsHTML() {
  return `
  <section class="idols section" id="idolos" aria-label="Seus ídolos">
    <div class="section-head center">
      <span class="kicker">${idols.kicker}</span>
      <h2 class="display split-lines">${lines(idols.title)}</h2>
    </div>
    <div class="ring-stage" data-cursor="ARRASTE">
      <div class="ring">${idols.players.map(cardHTML).join('')}</div>
    </div>
    <div class="ring-controls">
      <button class="icon-btn ring-prev" aria-label="Carta anterior">←</button>
      <div class="ring-info"><strong class="ring-name"></strong><span class="mono ring-sub"></span></div>
      <button class="icon-btn ring-next" aria-label="Próxima carta">→</button>
    </div>
    <p class="ring-hint mono">${idols.text}</p>
  </section>`;
}

function marqueeHTML(dir = 'left') {
  return `<div class="marquee" data-dir="${dir}" aria-hidden="true"><div class="marquee-track">${marquee.map((m) => `<span class="marquee-item">${m}${ball}</span>`).join('')}</div></div>`;
}

function modesHTML() {
  return `
  <section class="modes section" id="modos" aria-label="Modos de jogo">
    <div class="section-head">
      <span class="kicker">${modes.kicker}</span>
      <h2 class="display split-lines">${lines(modes.title)}</h2>
    </div>
    <div class="modes-list">
      ${modes.items.map((m, i) => `
        <article class="mode ${i === 0 ? 'is-open' : ''}" tabindex="0" data-hover>
          <div class="mode-img" style="background-image:url(${m.img});background-position:${m.focus}"></div>
          <div class="mode-shade"></div>
          <span class="mode-n mono">0${i + 1}</span>
          <h3 class="mode-title">${m.title}</h3>
          <div class="mode-body">
            <span class="mode-tag mono">${m.tag}</span>
            <p>${m.text}</p>
            ${m.href ? `<a class="mode-link mono" href="${m.href}">Explorar →</a>` : ''}
          </div>
        </article>`).join('')}
    </div>
  </section>`;
}

function euroHTML() {
  const t = euroTeaser;
  const stripes = ['#e8202a', '#ffd400', '#00a650', '#111214', '#ffffff', '#18a0fb', '#f47b20', '#e8202a', '#ffd400', '#00a650'];
  return `
  <section class="euro-teaser" aria-label="UEFA EURO 2024">
    <div class="euro-stripes" aria-hidden="true">
      ${stripes.map((c, i) => `<i style="--c:${c};--i:${i}"></i>`).join('')}
    </div>
    <div class="euro-teaser-inner">
      <img class="euro-logo" src="${t.logo}" alt="UEFA EURO 2024 Germany" loading="lazy" />
      <span class="kicker">${t.kicker}</span>
      <h2 class="display split-lines">${lines(t.title)}</h2>
      <p class="lead">${t.text}</p>
      ${btn({ label: t.cta.label, href: t.cta.href, cls: 'btn-euro' })}
    </div>
  </section>`;
}

function buyHTML() {
  return `
  <section class="buy section" id="comprar" aria-label="Comprar">
    <div class="buy-layout">
      <div class="buy-stage" data-cursor="GIRE">
        <div class="buy-canvas webgl-only"></div>
        <img class="buy-fallback" src="${buy.covers.standard}" alt="Capa EA SPORTS FC 24" loading="lazy" />
        <div class="buy-floor"></div>
      </div>
      <div class="buy-panel">
        <span class="kicker">${buy.kicker}</span>
        <h2 class="display split-lines">${lines(buy.title)}</h2>
        <div class="buy-group">
          <span class="buy-label mono">1 · Edição</span>
          <div class="edition-tabs" role="tablist">
            ${buy.editions.map((e, i) => `
              <button class="edition-tab ${i === 0 ? 'is-active' : ''}" role="tab" data-edition="${e.id}">
                <strong>${e.name}</strong><span>${e.tagline}</span>
              </button>`).join('')}
          </div>
          <ul class="edition-items"></ul>
        </div>
        <div class="buy-group">
          <span class="buy-label mono">2 · Plataforma</span>
          <div class="platforms">
            ${buy.platforms.map((p, i) => `
              <button class="platform ${i === 0 ? 'is-active' : ''}" data-platform="${p.id}" style="--pc:${p.color}" aria-label="${p.label}">
                <span class="platform-icons">
                  ${p.icons.map((ic) => `<img src="${ic.src}" alt="${ic.alt}" class="${ic.cls || ''}" />`).join('')}
                </span>
                <span class="platform-name">${p.label}</span>
              </button>`).join('')}
          </div>
        </div>
        <div class="buy-cta">
          <div class="buy-actions"></div>
          <span class="buy-summary mono"></span>
        </div>
      </div>
    </div>
  </section>`;
}

export function renderHome() {
  return `
    <main>
      ${heroHTML()}
      ${statsHTML()}
      ${revealHTML()}
      ${techHTML()}
      ${physicsHTML()}
      ${idolsHTML()}
      ${marqueeHTML()}
      ${modesHTML()}
      ${euroHTML()}
      ${marqueeHTML('right')}
      ${buyHTML()}
    </main>`;
}
