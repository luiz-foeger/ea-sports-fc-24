import { gsap, isTouch } from '../core/motion.js';
import { sfxTick, sfxWhistle } from '../core/audio.js';
import { idols } from '../content/index.js';

/**
 * Carrossel 3D em anel (CSS 3D) com:
 *  - arraste com inércia e snap
 *  - tilt + brilho holográfico seguindo o ponteiro
 *  - flip da carta ativa para ver atributos
 */
export function initIdols(root) {
  const stage = root.querySelector('.ring-stage');
  const ring = root.querySelector('.ring');
  const cards = [...ring.querySelectorAll('.ut-card')];
  const nameEl = root.querySelector('.ring-name');
  const subEl = root.querySelector('.ring-sub');
  const N = cards.length;
  const STEP = 360 / N;
  const st = { rot: 0, vel: 0, dragging: false, lastX: 0, moved: 0, active: -1, radius: 400 };

  function measure() {
    const w = cards[0].offsetWidth;
    st.radius = Math.round(w / 2 / Math.tan(Math.PI / N) + w * 0.28);
    cards.forEach((c, i) => { c.style.transform = `rotateY(${i * STEP}deg) translateZ(${st.radius}px)`; });
    ring.style.setProperty('--r', `${st.radius}px`);
  }

  function apply() {
    ring.style.transform = `translateZ(${-st.radius}px) rotateY(${-st.rot}deg)`;
    cards.forEach((c, i) => {
      let rel = ((i * STEP - st.rot) % 360 + 540) % 360 - 180; // -180..180
      const facing = Math.cos((rel * Math.PI) / 180);
      c.style.setProperty('--facing', facing.toFixed(3));
      c.style.zIndex = Math.round(facing * 100) + 100;
    });
    const idx = ((Math.round(st.rot / STEP) % N) + N) % N;
    if (idx !== st.active) setActive(idx);
  }

  function setActive(idx) {
    if (st.active >= 0) {
      cards[st.active].classList.remove('is-active', 'is-flipped');
      resetTilt(cards[st.active]);
    }
    st.active = idx;
    cards[idx].classList.add('is-active');
    const p = idols.players[idx];
    nameEl.textContent = p.name;
    subEl.textContent = `${p.special ? p.special + ' · ' : ''}${p.pos} · ${p.rating} · ${p.club}`;
    gsap.fromTo([nameEl, subEl], { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'expo.out' });
    sfxTick(1100);
  }

  const snapTo = (target) => {
    gsap.to(st, { rot: target, duration: 1, ease: 'expo.out', onUpdate: apply });
  };
  const snap = () => snapTo(Math.round(st.rot / STEP) * STEP);
  const go = (dir) => snapTo(Math.round(st.rot / STEP) * STEP + dir * STEP);

  // ── Arraste ──
  stage.addEventListener('pointerdown', (e) => {
    st.dragging = true; st.lastX = e.clientX; st.moved = 0; st.vel = 0;
    gsap.killTweensOf(st);
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (st.dragging) {
      const dx = e.clientX - st.lastX;
      st.lastX = e.clientX;
      st.moved += Math.abs(dx);
      st.vel = -dx * 0.22;
      st.rot += st.vel;
      apply();
    }
    // tilt holográfico na carta ativa
    const card = cards[st.active];
    if (!card || isTouch) return;
    const r = card.getBoundingClientRect();
    const inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
    if (inside && !st.dragging) {
      const mx = (e.clientX - r.left) / r.width;
      const my = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', `${mx * 100}%`);
      card.style.setProperty('--my', `${my * 100}%`);
      card.style.setProperty('--rx', `${(0.5 - my) * 18}deg`);
      card.style.setProperty('--ry', `${(mx - 0.5) * 22}deg`);
      card.style.setProperty('--holo', '1');
    } else resetTilt(card);
  });
  const release = (e) => {
    if (!st.dragging) return;
    st.dragging = false;
    stage.releasePointerCapture?.(e.pointerId);
    if (st.moved < 6) {
      // clique: carta ativa vira; outra carta gira até o centro
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('.ut-card');
      if (hit) {
        const i = +hit.dataset.index;
        if (i === st.active) { hit.classList.toggle('is-flipped'); sfxWhistle(); }
        else {
          let rel = ((i * STEP - st.rot) % 360 + 540) % 360 - 180;
          snapTo(st.rot + rel);
        }
      }
      return;
    }
    // inércia → snap
    const target = Math.round((st.rot + st.vel * 14) / STEP) * STEP;
    snapTo(target);
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('pointerleave', () => cards[st.active] && resetTilt(cards[st.active]));

  root.querySelector('.ring-prev').addEventListener('click', () => go(-1));
  root.querySelector('.ring-next').addEventListener('click', () => go(1));
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
  });

  function resetTilt(card) {
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
    card.style.setProperty('--holo', '0');
  }

  measure();
  apply();
  new ResizeObserver(() => { measure(); apply(); }).observe(stage);

  // Entrada: anel gira de longe ao entrar na tela
  gsap.from(st, {
    rot: -STEP * 3, duration: 2.2, ease: 'expo.out', onUpdate: apply,
    scrollTrigger: { trigger: stage, start: 'top 75%' },
  });
  gsap.from(stage, { scale: 0.75, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: stage, start: 'top 75%' } });
}
