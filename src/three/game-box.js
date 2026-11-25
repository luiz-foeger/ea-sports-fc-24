import * as THREE from 'three';
import { gsap } from '../core/motion.js';
import { createRenderer, applyRoomEnvironment, renderWhenVisible, onResize } from './utils.js';

const W = 1.3, H = 1.82, D = 0.15;
const TEX_W = 700, TEX_H = 980;

function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

function canvasTex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Capa frontal: faixa da plataforma + arte + selo da edição. */
function drawFront(ctx, cover, platform, edition) {
  const c = ctx.canvas;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, c.width, c.height);
  const bar = 92;
  if (cover) {
    const s = Math.max(c.width / cover.width, (c.height - bar) / cover.height);
    const w = cover.width * s, h = cover.height * s;
    ctx.drawImage(cover, (c.width - w) / 2, bar, w, h);
  }
  // faixa da plataforma
  ctx.fillStyle = platform.color;
  ctx.fillRect(0, 0, c.width, bar);
  ctx.fillStyle = '#fff';
  ctx.font = 'italic 900 50px Archivo, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(platform.short, 36, bar / 2 + 2);
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('EA SPORTS', c.width - 36, bar / 2 + 2);
  ctx.textAlign = 'left';

  if (edition === 'ultimate') {
    // faixa diagonal dourada
    ctx.save();
    ctx.translate(c.width, c.height);
    ctx.rotate(-Math.PI / 4);
    const g = ctx.createLinearGradient(-300, 0, 300, 0);
    g.addColorStop(0, '#a8842f'); g.addColorStop(0.5, '#f6dc8e'); g.addColorStop(1, '#a8842f');
    ctx.fillStyle = g;
    ctx.fillRect(-340, -170, 680, 70);
    ctx.fillStyle = '#1a1406';
    ctx.font = 'italic 900 34px Archivo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ULTIMATE EDITION', 0, -134);
    ctx.restore();
  }
  // classificação indicativa
  ctx.fillStyle = '#0a8f3c';
  ctx.fillRect(30, c.height - 110, 70, 80);
  ctx.fillStyle = '#fff';
  ctx.font = '900 44px Archivo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('L', 65, c.height - 66);
  ctx.textAlign = 'left';
}

function drawSpine(ctx, platform) {
  const c = ctx.canvas;
  ctx.fillStyle = '#050607'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = platform.color; ctx.fillRect(0, 0, c.width, 92);
  ctx.save();
  ctx.translate(c.width / 2, c.height / 2 + 40);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#fff';
  ctx.font = 'italic 900 62px Archivo, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('EA SPORTS FC 24', 0, 0);
  ctx.restore();
  ctx.fillStyle = '#07f468'; ctx.fillRect(0, c.height - 14, c.width, 14);
}

function drawBack(ctx, platform) {
  const c = ctx.canvas;
  const g = ctx.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, '#0d1110'); g.addColorStop(1, '#030404');
  ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = platform.color; ctx.fillRect(0, 0, c.width, 92);
  ctx.fillStyle = '#07f468';
  ctx.font = 'italic 900 64px Archivo, sans-serif';
  ctx.fillText('O JOGO', 50, 220);
  ctx.fillText('DO MUNDO', 50, 290);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '400 24px Archivo, sans-serif';
  ['19.000+ atletas licenciados', '700+ times · 100+ estádios', '30+ ligas · HyperMotionV', 'PlayStyles otimizados pela Opta'].forEach((l, i) => ctx.fillText(l, 50, 380 + i * 44));
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = `hsl(${140 + i * 20} 30% ${12 + i * 3}%)`;
    ctx.fillRect(50 + i * 205, 600, 190, 120);
  }
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 40; i++) ctx.fillRect(50 + i * 6 + (i % 3), 860, i % 4 === 0 ? 4 : 2, 70); // código de barras
}

/**
 * Estojo 3D do jogo: arrastável, troca de plataforma/edição com giro.
 */
export function createGameBox(container, { cover }) {
  const canvas = document.createElement('canvas');
  container.appendChild(canvas);
  const renderer = createRenderer(canvas, { alpha: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0.1, 6.4);
  applyRoomEnvironment(renderer, scene, 0.9);

  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 4, 5);
  const rim = new THREE.DirectionalLight(0x07f468, 2.2); rim.position.set(4, 1, -3);
  const rim2 = new THREE.DirectionalLight(0x6c8cff, 2); rim2.position.set(-4, -1, -3);
  scene.add(key, rim, rim2);

  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
  const front = mk(TEX_W, TEX_H), back = mk(TEX_W, TEX_H), spine = mk(Math.round(TEX_W * (D / W)), TEX_H);
  const texF = canvasTex(front.canvas), texB = canvasTex(back.canvas), texS = canvasTex(spine.canvas);

  const plastic = (map) => new THREE.MeshPhysicalMaterial({ map, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08, metalness: 0 });
  const edgeMat = new THREE.MeshPhysicalMaterial({ color: 0x0b0c0d, roughness: 0.4, clearcoat: 1 });
  // ordem BoxGeometry: +x, -x, +y, -y, +z, -z
  const box = new THREE.Mesh(new THREE.BoxGeometry(W, H, D, 1, 1, 1), [edgeMat, plastic(texS), edgeMat, edgeMat, plastic(texF), plastic(texB)]);
  const rig = new THREE.Group();
  rig.add(box);
  scene.add(rig);

  // reflexo/sombra simples
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshBasicMaterial({
    color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false,
    alphaMap: (() => { const t = new THREE.CanvasTexture((() => { const c = mk(128, 32).canvas; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 16, 0, 64, 16, 64); r.addColorStop(0, '#fff'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 128, 32); return c; })()); return t; })(),
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -H / 2 - 0.12;
  scene.add(shadow);

  const st = { platform: null, edition: 'standard', img: null, rotY: -0.45, vel: 0, dragging: false, lastX: 0, mouse: new THREE.Vector2() };

  function paint() {
    if (!st.platform) return;
    drawFront(front, st.img, st.platform, st.edition);
    drawBack(back, st.platform);
    drawSpine(spine, st.platform);
    texF.needsUpdate = texB.needsUpdate = texS.needsUpdate = true;
  }

  Promise.all([loadImage(cover), document.fonts.ready]).then(([img]) => { st.img = img; paint(); });

  // Arraste
  container.addEventListener('pointerdown', (e) => { st.dragging = true; st.lastX = e.clientX; container.setPointerCapture(e.pointerId); gsap.killTweensOf(st); });
  container.addEventListener('pointermove', (e) => {
    const r = container.getBoundingClientRect();
    st.mouse.set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
    if (!st.dragging) return;
    const dx = e.clientX - st.lastX; st.lastX = e.clientX;
    st.vel = dx * 0.012; st.rotY += st.vel;
  });
  const up = () => { st.dragging = false; };
  container.addEventListener('pointerup', up);
  container.addEventListener('pointercancel', up);

  onResize(container, (w, h) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 0.8 ? 7.6 : 6.4;
    camera.updateProjectionMatrix();
  });

  const clock = new THREE.Clock();
  renderWhenVisible(container, renderer, () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (!st.dragging) {
      st.vel *= 0.94;
      st.rotY += st.vel;
      // volta suavemente para uma pose de 3/4 com leve balanço
      const rest = -0.45 + Math.sin(t * 0.6) * 0.18;
      const nearest = rest + Math.round((st.rotY - rest) / (Math.PI * 2)) * Math.PI * 2;
      if (Math.abs(st.vel) < 0.002) st.rotY += (nearest - st.rotY) * (1 - Math.exp(-dt * 2));
    }
    rig.rotation.y = st.rotY;
    rig.rotation.x += (st.mouse.y * 0.25 - rig.rotation.x) * 0.06;
    rig.position.y = Math.sin(t * 1.1) * 0.05;
    shadow.material.opacity = 0.45 - rig.position.y;
    renderer.render(scene, camera);
  });

  return {
    /** Troca plataforma/edição com um giro completo; textura muda no meio. */
    set({ platform, edition }) {
      const first = !st.platform;
      if (platform) st.platform = platform;
      if (edition) st.edition = edition;
      if (first) { paint(); return; }
      const target = st.rotY + Math.PI * 2;
      let swapped = false;
      gsap.to(st, {
        rotY: target, duration: 1.2, ease: 'expo.inOut',
        onUpdate() { if (!swapped && this.progress() > 0.35) { swapped = true; paint(); } },
      });
      gsap.fromTo(rig.scale, { x: 1, y: 1, z: 1 }, { keyframes: [{ x: 0.9, y: 0.9, z: 0.9, duration: 0.4 }, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'elastic.out(1, 0.5)' }] });
    },
  };
}
