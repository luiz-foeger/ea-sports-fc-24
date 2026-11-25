import { gsap } from '../core/motion.js';
import { sfxTick } from '../core/audio.js';
import { buy, site } from '../content/index.js';
import { createGameBox } from '../three/game-box.js';

/** Seção de compra: edição + plataforma controlam o estojo 3D. */
export function initBuy(root, { webgl }) {
  const itemsEl = root.querySelector('.edition-items');
  const summary = root.querySelector('.buy-summary');
  const store = root.querySelector('[data-store]');
  const st = { edition: buy.editions[0], platform: buy.platforms[0] };
  const box = webgl ? createGameBox(root.querySelector('.buy-canvas'), { cover: buy.cover }) : null;

  function renderItems() {
    itemsEl.innerHTML = st.edition.items.map((t) => `<li><span class="check">✓</span>${t}</li>`).join('');
    gsap.from(itemsEl.children, { x: -20, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'expo.out' });
  }
  function update() {
    summary.textContent = `${st.edition.name} · ${st.platform.label}`;
    store.href = site.storeUrl;
    root.style.setProperty('--pc', st.platform.color);
  }

  root.querySelectorAll('[data-edition]').forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('is-active')) return;
    root.querySelectorAll('[data-edition]').forEach((x) => x.classList.toggle('is-active', x === b));
    st.edition = buy.editions.find((e) => e.id === b.dataset.edition);
    renderItems(); update(); sfxTick(1200);
    box?.set({ edition: st.edition.id });
  }));
  root.querySelectorAll('[data-platform]').forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('is-active')) return;
    root.querySelectorAll('[data-platform]').forEach((x) => x.classList.toggle('is-active', x === b));
    st.platform = buy.platforms.find((p) => p.id === b.dataset.platform);
    update(); sfxTick(1600);
    box?.set({ platform: st.platform });
  }));

  box?.set({ platform: st.platform, edition: st.edition.id });
  renderItems(); update();
}

/** Painéis de modos que expandem (hover/foco/toque). */
export function initModes(root) {
  const modes = [...root.querySelectorAll('.mode')];
  const open = (m) => {
    if (m.classList.contains('is-open')) return;
    modes.forEach((x) => x.classList.toggle('is-open', x === m));
    sfxTick(1000);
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
