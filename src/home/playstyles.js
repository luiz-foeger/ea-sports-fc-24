import { gsap } from '../core/motion.js';
import { Flip } from 'gsap/Flip';
import { sfxTick } from '../core/audio.js';
import { playstyles } from '../content/index.js';
import { badgeSVG } from './render.js';

gsap.registerPlugin(Flip);

/** Grade de Estilos de Jogo com filtro animado (GSAP Flip) e painel de detalhe. */
export function initPlaystyles(root) {
  const items = [...root.querySelectorAll('.ps-item')];
  const filters = [...root.querySelectorAll('.ps-filter')];
  const detail = root.querySelector('.ps-detail');
  const badgeEl = detail.querySelector('.ps-detail-badge');
  const catEl = detail.querySelector('.ps-detail-cat');
  const nameEl = detail.querySelector('.ps-detail-name');
  const descEl = detail.querySelector('.ps-detail-desc');
  const plusInput = detail.querySelector('input');
  let current = null;

  function select(id, animate = true) {
    const it = playstyles.items.find((x) => x.id === id);
    if (!it) return;
    current = it;
    root.querySelectorAll('[data-ps]').forEach((b) => b.classList.toggle('is-selected', b.dataset.ps === id));
    badgeEl.innerHTML = badgeSVG(it.id, plusInput.checked);
    catEl.textContent = it.cat;
    nameEl.textContent = `${it.name}${plusInput.checked ? '+' : ''}`;
    descEl.textContent = plusInput.checked ? `${it.desc} No nível +, o efeito é de elite.` : it.desc;
    if (animate) {
      gsap.fromTo(badgeEl.firstElementChild, { rotateY: -180, scale: 0.6 }, { rotateY: 0, scale: 1, duration: 0.9, ease: 'expo.out' });
      gsap.fromTo([catEl, nameEl, descEl], { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
    }
  }

  root.querySelectorAll('[data-ps]').forEach((b) => {
    b.addEventListener('click', () => { select(b.dataset.ps); sfxTick(1500); });
    b.addEventListener('pointerenter', () => sfxTick(2200));
  });
  plusInput.addEventListener('change', () => current && select(current.id));

  filters.forEach((f) => f.addEventListener('click', () => {
    filters.forEach((x) => x.classList.toggle('is-active', x === f));
    const cat = f.dataset.cat;
    const state = Flip.getState(items);
    items.forEach((it) => { it.style.display = cat === 'Todos' || it.dataset.cat === cat ? '' : 'none'; });
    Flip.from(state, {
      duration: 0.7, ease: 'expo.out', scale: true, absolute: true, stagger: 0.012,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.6, stagger: 0.02 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.4, duration: 0.4 }),
    });
    const first = items.find((it) => it.style.display !== 'none');
    if (first) select(first.querySelector('[data-ps]').dataset.ps);
    sfxTick(900);
  }));

  // Entrada em onda
  gsap.from(items, {
    opacity: 0, scale: 0.5, y: 30, duration: 0.8, ease: 'expo.out',
    stagger: { each: 0.02, grid: 'auto', from: 'start' },
    scrollTrigger: { trigger: root.querySelector('.ps-grid'), start: 'top 80%' },
  });

  select(playstyles.items[0].id, false);
}
