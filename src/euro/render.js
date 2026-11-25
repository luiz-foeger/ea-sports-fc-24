import {
  teams, groups, euroHero, euroIntro, euroModes, stadiums, featured, champion,
} from '../content/euro24.js';
import { btn, icons } from '../core/layout.js';

const lines = (arr) => arr.map((l) => `<span class="line"><span>${l}</span></span>`).join('');

function heroHTML() {
  const h = euroHero;
  return `
  <section class="e-hero" aria-label="UEFA EURO 2024">
    <div class="e-hero-bg" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="e-hero-stage webgl-only"></div>
    <img class="e-hero-fallback" src="${h.banner}" alt="" />
    <div class="e-tooltip"><strong></strong><span class="mono"></span></div>
    <div class="e-hero-content">
      <img class="e-hero-logo" src="${h.logo}" alt="UEFA EURO 2024 Germany" />
      <span class="kicker">${h.eyebrow}</span>
      <h1 class="display e-hero-title">${lines(h.titleLines)}</h1>
      <p class="lead">${h.text}</p>
      <div class="hero-ctas">
        ${btn({ label: 'Ver os grupos', href: '#grupos', cls: 'btn-euro' })}
        ${btn({ label: 'Voltar ao FC 24', href: '/', cls: 'btn-ghost', icon: '' })}
      </div>
    </div>
    <div class="hero-hud"><div class="hud-hint mono webgl-only"><span class="hud-dot"></span>${h.hint}</div><div class="hud-scroll mono"><span>Role</span><i></i></div></div>
  </section>`;
}

function introHTML() {
  const words = euroIntro.quote.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ');
  return `
  <section class="e-intro section" aria-label="Experiencie a EURO 2024">
    <span class="kicker">${euroIntro.kicker}</span>
    <p class="e-quote">${words}</p>
    <figure class="e-keyart">
      <img src="${euroIntro.keyArt}" srcset="${euroIntro.keyArt.replace('.webp', '-sm.webp')} 800w, ${euroIntro.keyArt} 1920w" sizes="100vw" alt="Estrelas da EURO 2024 no EA SPORTS FC 24" loading="lazy" />
    </figure>
  </section>`;
}

function modesHTML() {
  return `
  <section class="e-modes" aria-label="Modos da EURO">
    <div class="e-modes-pin">
      <div class="e-modes-track">
        <div class="e-modes-head">
          <span class="kicker">Modos de jogo</span>
          <h2 class="display">COMO<br/>VOCÊ<br/>JOGA?</h2>
        </div>
        ${euroModes.map((m, i) => `
          <article class="e-mode" data-tilt style="--c:${['#e8202a', '#ffd400', '#00a650', '#18a0fb'][i]}">
            <span class="e-mode-n">${m.n}</span>
            <h3>${m.title}</h3>
            <p>${m.text}</p>
          </article>`).join('')}
      </div>
    </div>
  </section>`;
}

function groupsHTML() {
  return `
  <section class="e-groups section" id="grupos" aria-label="Grupos">
    <div class="section-head">
      <span class="kicker">24 seleções · 6 grupos</span>
      <h2 class="display split-lines">${lines(['FASE DE', 'GRUPOS'])}</h2>
    </div>
    <div class="e-group-tabs" role="tablist">
      ${groups.map((g, i) => `<button class="e-group-tab ${i === 0 ? 'is-active' : ''}" role="tab" data-group="${g.id}"><span class="mono">Grupo</span>${g.id}</button>`).join('')}
    </div>
    <div class="e-group-cards"></div>
  </section>`;
}

export function groupCards(id) {
  const g = groups.find((x) => x.id === id);
  return g.teams.map((tid, i) => {
    const t = teams[tid];
    return `
    <article class="e-team" data-tilt style="--tc:${t.color}">
      <span class="e-team-pos mono">${id}${i + 1}</span>
      <img src="${t.img}" alt="${t.name}" loading="lazy" />
      <div class="e-team-info"><strong>${t.name}</strong><span class="mono">${t.code}</span></div>
    </article>`;
  }).join('');
}

function stadiumsHTML() {
  return `
  <section class="e-stadiums section" aria-label="Estádios">
    <div class="section-head">
      <span class="kicker">Alemanha 2024</span>
      <h2 class="display split-lines">${lines(['10 ESTÁDIOS', 'OFICIAIS'])}</h2>
    </div>
    <ul class="e-stadium-list">
      ${stadiums.map((s, i) => `
        <li class="e-stadium" data-img="${i % 3}">
          <span class="e-st-n mono">${String(i + 1).padStart(2, '0')}</span>
          <span class="e-st-city">${s.city}</span>
          <span class="e-st-name">${s.name}</span>
          <span class="e-st-cap mono"><b data-count="${s.cap}">0</b> lugares</span>
          ${s.note ? `<span class="e-st-note mono">${s.note}</span>` : '<span></span>'}
        </li>`).join('')}
    </ul>
    <div class="e-stadium-preview" aria-hidden="true">
      <img src="/media/scenes/stadium-2.webp" alt="" /><img src="/media/euro/euro-hero.webp" alt="" /><img src="/media/scenes/stadium-1.webp" alt="" />
    </div>
  </section>`;
}

function featuredHTML() {
  const f = featured;
  return `
  <section class="e-featured section" aria-label="${f.kicker}">
    <div class="section-head center">
      <span class="kicker">${f.kicker}</span>
      <h2 class="display split-lines">${lines(f.title)}</h2>
    </div>
    <div class="e-cards">
      ${f.players.map((p, i) => `
        <div class="e-card" data-tilt style="--i:${i}" aria-label="${p}">
          <div class="e-card-img" style="background-image:url(${f.sprite});background-position:${i * 20}% 50%"></div>
          <div class="e-card-holo"></div>
        </div>`).join('')}
    </div>
  </section>`;
}

function championHTML() {
  const c = champion;
  return `
  <section class="e-champion" aria-label="Campeã">
    <canvas class="e-confetti"></canvas>
    <div class="e-champ-inner">
      <span class="kicker">${c.kicker}</span>
      <div class="e-score mono">
        <span>${c.score.home}</span><b data-score="${c.score.h}">0</b><i>–</i><b data-score="${c.score.a}">0</b><span>${c.score.away}</span>
      </div>
      <h2 class="display e-champ-title">${c.title.split('').map((ch) => `<span class="cc">${ch}</span>`).join('')}</h2>
      <p class="e-champ-sub">${c.sub}</p>
      <p class="lead">${c.text}</p>
      ${btn({ label: 'Jogar a EURO no FC 24', href: '/#comprar', cls: 'btn-euro' })}
    </div>
  </section>`;
}

export function renderEuro() {
  return `<main>${heroHTML()}${introHTML()}${modesHTML()}${groupsHTML()}${stadiumsHTML()}${featuredHTML()}${championHTML()}</main>`;
}

export { icons };
