import { gsap, ScrollTrigger, reducedMotion } from '../core/motion.js';
import { sfxKick } from '../core/audio.js';

const BALL_UV = [0.903, 0.772];
const FOOT_UV = [0.852, 0.788];

/** Mapeia coordenadas normalizadas (0..1) da arte 1920×1080 para o box com object-fit: cover. */
function coverPoint(w, h, u, v, posX, posY) {
  const scale = Math.max(w / 1920, h / 1080);
  const dw = 1920 * scale;
  const dh = 1080 * scale;
  return {
    x: (w - dw) * posX + u * dw,
    y: (h - dh) * posY + v * dh,
    scale,
  };
}

/**
 * Motion 2.5D diretamente sobre o cinemagraph estático do Haaland:
 *  - Estádio limpo + bola solitária no gramado com anel tático HyperMotion
 *  - Haaland surge da esquerda em arrancada com 3 rastros holográficos (afterimages)
 *    + linhas de velocidade + trajetória no gramado
 *  - No impacto com a bola: onda de choque no gramado, explosão de faíscas,
 *    micro-shake de câmera e emenda pixel-exata no loop ao vivo de hero-haaland.mp4
 *
 * Modos:
 *  - 'intro'  : toca automaticamente (~1.85s) ao abrir + botão "Rever movimento"
 *  - 'scroll' : hero fixada; você controla o Haaland chegando até a bola no scroll
 *  - 'loop'   : apenas o cinemagraph estático
 */
export function initHeroMotion(heroEl, { motion = 'intro', headline }) {
  const wrap = heroEl.querySelector('.hero-media-wrap');
  const video = heroEl.querySelector('.hero-video');
  const rig = heroEl.querySelector('.hero-haaland-rig');
  const cutout = heroEl.querySelector('.hero-cutout');
  const ghosts = [...heroEl.querySelectorAll('.hero-ghost')];
  const canvas = heroEl.querySelector('.hero-fx-canvas');
  const timeEl = heroEl.querySelector('[data-intro-time]');
  const barEl = heroEl.querySelector('[data-intro-bar]');

  let mode = motion;
  if (!rig || !canvas || reducedMotion) mode = 'loop';

  if (mode === 'loop') {
    heroEl.classList.add('is-settled', 'is-looping');
    return { mode, ready: Promise.resolve(), start: () => headline.play() };
  }

  heroEl.classList.add('motion-active', `motion-${mode}`);
  const ctx = canvas.getContext('2d');
  let cw = 0; let ch = 0; let dpr = 1;
  const isMob = () => matchMedia('(max-width: 760px)').matches;
  const objPos = () => (isMob() ? [0.74, 0.38] : [0.68, 0.45]);

  function resize() {
    dpr = Math.min(devicePixelRatio, 2);
    cw = wrap.clientWidth || innerWidth;
    ch = wrap.clientHeight || innerHeight;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
  }
  resize();
  new ResizeObserver(resize).observe(wrap);

  /* ── Partículas do impacto (faíscas neon + grama) ──── */
  const sparks = [];
  let impactTime = -10;
  let clockT = 0;

  function spawnImpact() {
    const [px, py] = objPos();
    const ball = coverPoint(cw, ch, BALL_UV[0], BALL_UV[1], px, py);
    const foot = coverPoint(cw, ch, FOOT_UV[0], FOOT_UV[1], px, py);
    const ox = (ball.x + foot.x) * 0.5;
    const oy = (ball.y + foot.y) * 0.5;
    impactTime = clockT;
    sparks.length = 0;
    for (let i = 0; i < 64; i++) {
      const ang = -Math.PI * 0.92 + Math.random() * Math.PI * 1.15;
      const spd = (180 + Math.random() * 520) * Math.max(0.65, ball.scale);
      const kind = i % 5 === 0 ? 'white' : i % 3 === 0 ? 'turf' : 'volt';
      sparks.push({
        x: ox + (Math.random() - 0.5) * 18,
        y: oy + (Math.random() - 0.5) * 14,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        size: 1.8 + Math.random() * 3.4,
        life: 0.55 + Math.random() * 0.55,
        max: 0.55 + Math.random() * 0.55,
        kind,
      });
    }
    // Micro-shake de impacto na câmera
    gsap.fromTo(wrap, { x: 0, y: 0 }, {
      keyframes: [
        { x: 6, y: -4, duration: 0.04 },
        { x: -5, y: 3, duration: 0.05 },
        { x: 3, y: -2, duration: 0.06 },
        { x: 0, y: 0, duration: 0.14, ease: 'power2.out' },
      ],
    });
    sfxKick(0.85);
  }

  /* ── Estado cinético (0 = só estádio/bola, 1 = travado no chute) ── */
  const st = { p: 0, hit: false, settled: false, looping: false };

  function applyPose(p) {
    // Fase 1 (0..0.18): foco na bola; Fase 2 (0.18..0.78): Haaland chega; Fase 3 (0.78..1): impacto/trava
    const raw = Math.max(0, Math.min(1, (p - 0.14) / 0.64));
    const ease = 1 - Math.pow(1 - raw, 3.2); // arrancada rápida desacelerando no contato

    // Posição principal do recorte do Haaland (chega de trás/esquerda em arco)
    const tx = (1 - ease) * -38;        // vw
    const ty = Math.sin((1 - ease) * Math.PI) * -3.5 + (1 - ease) * 1.2; // leve arco de passada
    const sc = 0.8 + ease * 0.2;
    const rot = (1 - ease) * -8.5;
    const sk = (1 - ease) * -7;
    const op = Math.min(1, raw * 3.2);

    gsap.set(cutout, {
      x: `${tx}vw`,
      y: `${ty}vh`,
      scale: sc,
      rotation: rot,
      skewX: sk,
      opacity: op,
      transformOrigin: '78% 72%',
    });

    // 3 rastros holográficos HyperMotionV seguindo atrás dele e colapsando no impacto
    const trailFade = Math.sin(Math.min(1, raw) * Math.PI); // 0 no início, pico na arrancada, 0 no contato
    ghosts.forEach((g, idx) => {
      const lag = (idx + 1) * 0.085;
      const gp = Math.max(0, Math.min(1, raw - lag));
      const ge = 1 - Math.pow(1 - gp, 3.2);
      const gtx = (1 - ge) * -38;
      const gty = Math.sin((1 - ge) * Math.PI) * -3.5 + (1 - ge) * 1.2;
      gsap.set(g, {
        x: `${gtx}vw`,
        y: `${gty}vh`,
        scale: 0.8 + ge * 0.2,
        rotation: (1 - ge) * -8.5,
        skewX: (1 - ge) * -7,
        opacity: trailFade * (0.58 - idx * 0.14),
        transformOrigin: '78% 72%',
      });
    });

    // Barra / HUD
    if (barEl) barEl.style.transform = `scaleX(${Math.min(1, p)})`;
    if (timeEl) timeEl.textContent = `${Math.round(Math.min(1, p) * 100)}%`;

    // Disparo do impacto no contato chuteira ↔ bola
    if (p >= 0.78 && !st.hit) {
      st.hit = true;
      spawnImpact();
    } else if (p < 0.70 && st.hit) {
      st.hit = false;
    }

    // Entrada da headline sincronizada no impacto
    if (p >= 0.79 && !st.settled) {
      st.settled = true;
      heroEl.classList.add('is-settled');
      headline.timeScale(1).play();
    } else if (p < 0.68 && st.settled) {
      st.settled = false;
      heroEl.classList.remove('is-settled');
      headline.timeScale(2.4).reverse();
    }

    // Crossfade suave para o vídeo cinemagraph ao vivo quando travado em 100%
    if (p >= 0.96 && !st.looping) {
      st.looping = true;
      video?.play().catch(() => {});
      heroEl.classList.add('is-looping');
    } else if (p < 0.90 && st.looping) {
      st.looping = false;
      heroEl.classList.remove('is-looping');
    }
  }

  /* ── Render dos FX no canvas (retículo, linhas de velocidade, shockwave, faíscas) ── */
  let fxActive = true;
  function drawFX(_, dtMs) {
    const dt = Math.min(dtMs / 1000, 0.05);
    clockT += dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const [px, py] = objPos();
    const ball = coverPoint(cw, ch, BALL_UV[0], BALL_UV[1], px, py);
    const p = st.p;

    // 1. Retículo tático + anel no gramado ao redor da bola antes do impacto
    const reticleAlpha = p < 0.82 ? Math.min(1, p * 4 + 0.35) * (1 - Math.max(0, (p - 0.7) / 0.12)) : 0;
    if (reticleAlpha > 0.01) {
      const r = (54 - Math.min(1, p / 0.78) * 18) * Math.max(0.75, ball.scale);
      ctx.save();
      ctx.translate(ball.x, ball.y);
      ctx.strokeStyle = `rgba(7, 244, 104, ${0.85 * reticleAlpha})`;
      ctx.lineWidth = 1.6;
      // Anel de chão em perspectiva
      ctx.save();
      ctx.translate(0, r * 0.55);
      ctx.scale(1, 0.28);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // Mira rotacionando
      ctx.rotate(clockT * 1.8);
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Trajetória tática no gramado indicando a chegada até a bola
      const pathAlpha = reticleAlpha * Math.max(0, Math.min(1, (p - 0.06) * 4));
      if (pathAlpha > 0.01) {
        ctx.save();
        const startX = ball.x - cw * 0.42;
        const startY = ball.y + 38 * ball.scale;
        const grad = ctx.createLinearGradient(startX, startY, ball.x, ball.y);
        grad.addColorStop(0, 'rgba(7, 244, 104, 0)');
        grad.addColorStop(0.65, `rgba(7, 244, 104, ${0.55 * pathAlpha})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${0.8 * pathAlpha})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 10]);
        ctx.lineDashOffset = -clockT * 180;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo((startX + ball.x) * 0.5, ball.y - 24 * ball.scale, ball.x - 16, ball.y + 6);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. Linhas cinéticas de velocidade durante a arrancada
    if (p > 0.16 && p < 0.8) {
      const intensity = Math.sin(((p - 0.16) / 0.64) * Math.PI);
      const raw = (p - 0.14) / 0.64;
      const ease = 1 - Math.pow(1 - Math.max(0, Math.min(1, raw)), 3.2);
      const headX = ball.x - (1 - ease) * cw * 0.38 - 110 * ball.scale;
      ctx.save();
      for (let i = 0; i < 14; i++) {
        const yOff = ((i - 6.5) * 34 + Math.sin(i * 4.1) * 18) * ball.scale;
        const len = (90 + (i % 4) * 65) * intensity * Math.max(0.7, ball.scale);
        const lx = headX - (i % 5) * 42;
        const ly = ball.y - 170 * ball.scale + yOff;
        const g = ctx.createLinearGradient(lx - len, ly, lx, ly);
        g.addColorStop(0, 'rgba(7, 244, 104, 0)');
        g.addColorStop(1, i % 3 === 0 ? `rgba(255, 255, 255, ${0.55 * intensity})` : `rgba(7, 244, 104, ${0.7 * intensity})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = i % 3 === 0 ? 1.5 : 2.2;
        ctx.beginPath();
        ctx.moveTo(lx - len, ly + 8);
        ctx.lineTo(lx, ly);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Onda de choque elíptica no gramado + flash de impacto
    const sinceHit = clockT - impactTime;
    if (sinceHit >= 0 && sinceHit < 1.15) {
      const t = sinceHit / 1.15;
      const easeOut = 1 - Math.pow(1 - t, 3);
      const alpha = (1 - t) * (1 - t);
      ctx.save();
      ctx.translate(ball.x, ball.y + 12 * ball.scale);
      // Flash radial inicial
      if (sinceHit < 0.25) {
        const fa = (1 - sinceHit / 0.25) * 0.75;
        const fg = ctx.createRadialGradient(0, -12 * ball.scale, 0, 0, -12 * ball.scale, 160 * ball.scale);
        fg.addColorStop(0, `rgba(255, 255, 255, ${fa})`);
        fg.addColorStop(0.35, `rgba(7, 244, 104, ${fa * 0.75})`);
        fg.addColorStop(1, 'rgba(7, 244, 104, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(0, -12 * ball.scale, 160 * ball.scale, 0, Math.PI * 2);
        ctx.fill();
      }
      // Dois anéis em perspectiva sobre o gramado
      ctx.scale(1, 0.27);
      ctx.strokeStyle = `rgba(7, 244, 104, ${alpha * 0.95})`;
      ctx.lineWidth = 4 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(0, 0, (24 + easeOut * 340) * Math.max(0.75, ball.scale), 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.6})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, (12 + easeOut * 210) * Math.max(0.75, ball.scale), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Faíscas neon + fragmentos de grama
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      s.vy += 620 * dt;
      s.vx *= 0.975;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const a = Math.max(0, s.life / s.max);
      ctx.fillStyle = s.kind === 'white'
        ? `rgba(255, 255, 255, ${a})`
        : s.kind === 'turf'
          ? `rgba(42, 160, 68, ${a})`
          : `rgba(7, 244, 104, ${a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * (0.4 + a * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }

    // Pausa o loop quando modo intro terminou e não há mais partículas
    if (mode === 'intro' && st.looping && sparks.length === 0 && sinceHit >= 1.2) {
      fxActive = false;
      gsap.ticker.remove(drawFX);
    }
  }

  function ensureFX() {
    if (!fxActive) { fxActive = true; gsap.ticker.add(drawFX); }
  }

  // Pré-carrega o plate e o recorte para não piscar
  const load = (src) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = src; });
  const plateImg = heroEl.querySelector('.hero-plate');
  const ready = Promise.all([load(plateImg?.currentSrc || plateImg?.src), load(cutout?.currentSrc || cutout?.src)]);

  applyPose(0);

  /* ── Modo 1: Abertura automática (~1.85s) ────────────── */
  if (mode === 'intro') {
    let playTween = null;

    function playArrival() {
      playTween?.kill();
      st.p = 0; st.hit = false; st.settled = false; st.looping = false;
      heroEl.classList.remove('is-settled', 'is-looping');
      headline.pause(0);
      applyPose(0);
      ensureFX();
      playTween = gsap.to(st, {
        p: 1,
        duration: 1.85,
        ease: 'none',
        onUpdate: () => applyPose(st.p),
      });
    }

    heroEl.querySelector('[data-intro-replay]')?.addEventListener('click', playArrival);

    return {
      mode,
      ready,
      start() {
        gsap.ticker.add(drawFX);
        heroEl.classList.add('is-playing');
        playArrival();
      },
    };
  }

  /* ── Modo 2: Controlado pelo scroll (estilo Apple) ───── */
  const scrollState = { target: 0, cur: 0 };
  ScrollTrigger.create({
    trigger: heroEl,
    start: 'top top',
    end: '+=150%',
    pin: true,
    scrub: true,
    onUpdate: (s) => { scrollState.target = s.progress; },
  });

  const scrollTick = () => {
    scrollState.cur += (scrollState.target - scrollState.cur) * 0.14;
    st.p = scrollState.cur;
    applyPose(st.p);
  };

  return {
    mode,
    ready,
    start() {
      heroEl.classList.add('is-playing');
      gsap.ticker.add(scrollTick);
      gsap.ticker.add(drawFX);
    },
  };
}
