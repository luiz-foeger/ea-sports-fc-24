import { gsap } from '../core/motion.js';
import { btn } from '../core/layout.js';
import { initMagnetic } from '../core/cursor.js';
import { buy } from '../content/index.js';
import { createGameBox } from '../three/game-box.js';

/** Seção de compra: edição + plataforma controlam o estojo 3D e os links reais das lojas. */
export function initBuy(root, { webgl }) {
  const itemsEl = root.querySelector('.edition-items');
  const summary = root.querySelector('.buy-summary');
  const actions = root.querySelector('.buy-actions');
  const fallback = root.querySelector('.buy-fallback');
  const st = { edition: buy.editions[0], platform: buy.platforms[0] };
  const box = webgl ? createGameBox(root.querySelector('.buy-canvas'), { covers: buy.covers, logo: buy.logo, platforms: buy.platforms }) : null;

  function renderItems() {
    itemsEl.innerHTML = st.edition.items.map((t) => `<li><span class="check">✓</span>${t}</li>`).join('');
    gsap.from(itemsEl.children, { x: -20, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'expo.out' });
    if (fallback) fallback.src = buy.covers[st.edition.id] || buy.covers.standard;
  }

  function renderStores() {
    actions.classList.toggle('is-dual', st.platform.stores.length > 1);
    actions.innerHTML = st.platform.stores.map((s) => btn({
      label: s.label,
      href: s.url,
      cls: s.secondary ? 'btn-ghost' : 'btn-primary',
      attrs: 'target="_blank" rel="noopener"',
    })).join('');
    initMagnetic(actions);
  }

  function update() {
    summary.textContent = `${st.edition.name} · ${st.platform.label}`;
    root.style.setProperty('--pc', st.platform.color);
    renderStores();
  }

  root.querySelectorAll('[data-edition]').forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('is-active')) return;
    root.querySelectorAll('[data-edition]').forEach((x) => x.classList.toggle('is-active', x === b));
    st.edition = buy.editions.find((e) => e.id === b.dataset.edition);
    renderItems(); update();
    box?.set({ edition: st.edition.id });
  }));

  root.querySelectorAll('[data-platform]').forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('is-active')) return;
    root.querySelectorAll('[data-platform]').forEach((x) => x.classList.toggle('is-active', x === b));
    st.platform = buy.platforms.find((p) => p.id === b.dataset.platform);
    update();
    box?.set({ platform: st.platform });
  }));

  box?.set({ platform: st.platform, edition: st.edition.id });
  renderItems();
  update();
}

/** Painéis de modos que expandem (hover/foco/toque). */
export function initModes(root) {
  const modes = [...root.querySelectorAll('.mode')];
  const open = (m) => {
    if (m.classList.contains('is-open')) return;
    modes.forEach((x) => x.classList.toggle('is-open', x === m));
  };
  modes.forEach((m) => {
    m.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(m); });
    m.addEventListener('click', () => open(m));
    m.addEventListener('focus', () => open(m));
  });
  gsap.from(modes, {
    y: 120, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out',
    scrollTrigger: { trigger: root.querySelector('.modes-list'), start: 'top 80%' },
  });
}
