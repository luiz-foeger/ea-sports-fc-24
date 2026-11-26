import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { gsap } from '../core/motion.js';
import { createRenderer, applyRoomEnvironment, renderWhenVisible, onResize } from './utils.js';

const W = 1.34, H = 1.84, D = 0.165;
const TEX_W = 700, TEX_H = 980;

function loadImage(src) {
  return new Promise((res) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = src;
  });
}

function canvasTex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Plano com cantos arredondados e UVs normalizados 0..1 (encarte impresso encaixado no estojo). */
function roundedPlaneGeo(w, h, r = 0.028, segs = 6) {
  const hw = w / 2, hh = h / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ShapeGeometry(s, segs);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) + hw) / w;
    uv[i * 2 + 1] = (pos.getY(i) + hh) / h;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

/**
 * Gera mapas sutis e lisos para o filme plástico transparente protetor do estojo (sem rugas):
 *  - normalMap: superfície lisa com micro-suavidade apenas nas bordas
 *  - roughnessMap: acabamento liso ultrabrilhante
 */
function createPlasticWrapMaps() {
  const S = 128;
  const rCanvas = document.createElement('canvas');
  rCanvas.width = S; rCanvas.height = S;
  const rCtx = rCanvas.getContext('2d');
  const rImg = rCtx.createImageData(S, S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S;
      const edge = Math.exp(-Math.min(u, 1 - u, v, 1 - v) * 18.0);
      const rough = Math.round((0.04 + edge * 0.08) * 255);
      const i = (y * S + x) * 4;
      rImg.data[i] = rImg.data[i + 1] = rImg.data[i + 2] = Math.min(255, rough);
      rImg.data[i + 3] = 255;
    }
  }
  rCtx.putImageData(rImg, 0, 0);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  return { roughnessMap };
}

/** Shader de filme plástico transparente liso (reflexo diagonal limpo de estúdio + Fresnel nas quinas). */
function createPlasticSheenMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uLightDir: { value: new THREE.Vector3(-0.45, 0.55, 0.7).normalize() },
      uLightDir2: { value: new THREE.Vector3(0.6, -0.25, 0.75).normalize() },
      uTint: { value: new THREE.Color(0xffffff) },
    },
    vertexShader: /* glsl */`
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying vec3 vLocal;
      void main() {
        vLocal = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uLightDir;
      uniform vec3 uLightDir2;
      uniform vec3 uTint;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying vec3 vLocal;

      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(vViewDir);

        // Fresnel limpo nas quinas arredondadas do plástico
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 3.2);

        // Reflexos especulares suaves de estúdio
        vec3 H1 = normalize(uLightDir + V);
        float spec1 = pow(max(dot(N, H1), 0.0), 54.0);
        vec3 H2 = normalize(uLightDir2 + V);
        float spec2 = pow(max(dot(N, H2), 0.0), 36.0);

        // Faixa diagonal lisa de reflexo que desliza ao girar o estojo
        vec3 R = reflect(-V, N);
        float diag = R.x * 0.78 + R.y * 0.52;
        float sheenBand = smoothstep(0.08, 0.32, diag) * (1.0 - smoothstep(0.32, 0.58, diag));

        // Borda sutil do plástico no topo e laterais
        float lipTop = smoothstep(0.85, 0.91, abs(vLocal.y));
        float lipSide = smoothstep(0.62, 0.67, abs(vLocal.x));
        float seam = max(lipTop, lipSide) * 0.24;

        vec3 col = mix(vec3(1.0), uTint, 0.12);
        float intensity = fresnel * 0.50 + spec1 * 0.62 + spec2 * 0.26 + sheenBand * 0.16 + seam * (0.35 + fresnel * 0.65);
        float alpha = clamp(intensity * 0.75, 0.0, 0.75);

        gl_FragColor = vec4(col, alpha);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** Faixa superior da plataforma com a logo vetorial real (PS5, Xbox, Switch, Steam/Epic). */
function drawPlatformHeader(ctx, platform, iconMap, bar = 96) {
  const c = ctx.canvas;
  ctx.fillStyle = platform.color;
  ctx.fillRect(0, 0, c.width, bar);

  const sheen = ctx.createLinearGradient(0, 0, 0, bar);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0.24)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, c.width, bar);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fillRect(0, bar - 2, c.width, 2);

  const loaded = (platform.icons || [])
    .map((ic) => ({ ...ic, img: iconMap.get(ic.src) }))
    .filter((ic) => ic.img && ic.img.naturalWidth > 0);

  let x = 34;
  if (loaded.length) {
    const allSquare = loaded.every((ic) => ic.cls === 'is-square');
    const targetH = allSquare ? 40 : 38;
    const maxW = 360;
    loaded.forEach((ic) => {
      const ratio = ic.img.naturalWidth / (ic.img.naturalHeight || 1);
      let h = targetH;
      let w = h * ratio;
      if (!allSquare && w > maxW) {
        w = maxW;
        h = w / ratio;
      }
      ctx.drawImage(ic.img, x, (bar - h) / 2, w, h);
      x += w + 16;
    });
    if (allSquare) {
      ctx.fillStyle = '#fff';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.font = platform.id === 'switch'
        ? '900 24px Archivo, sans-serif'
        : 'italic 900 32px Archivo, sans-serif';
      ctx.fillText(platform.short, x + 2, bar / 2 + 1);
    }
  } else {
    ctx.fillStyle = '#fff';
    ctx.font = 'italic 900 40px Archivo, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(platform.short, x, bar / 2 + 2);
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  ctx.fillText('EA SPORTS', c.width - 34, bar / 2 + 1);
  ctx.textAlign = 'left';
}

/** Capa frontal real: Edição Padrão (Haaland) ou Edição Ultimate (31 craques + selo dourado). */
function drawFront(ctx, covers, logo, platform, edition, iconMap) {
  const c = ctx.canvas;
  ctx.fillStyle = '#050607';
  ctx.fillRect(0, 0, c.width, c.height);
  const bar = 96;
  const art = edition === 'ultimate' ? (covers.ultimate || covers.standard) : covers.standard;

  if (art) {
    const availH = c.height - bar;
    const s = Math.max(c.width / art.width, availH / art.height);
    const w = art.width * s;
    const h = art.height * s;
    const x = (c.width - w) / 2;
    const y = bar + (edition === 'ultimate' ? 0 : (availH - h) * 0.35);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, bar, c.width, availH);
    ctx.clip();
    ctx.drawImage(art, x, y, w, h);
    ctx.restore();
  }

  if (edition === 'ultimate') {
    const topFade = ctx.createLinearGradient(0, bar, 0, bar + 250);
    topFade.addColorStop(0, 'rgba(5, 6, 7, 0.72)');
    topFade.addColorStop(1, 'rgba(5, 6, 7, 0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, bar, c.width, 250);

    const botFade = ctx.createLinearGradient(0, c.height - 230, 0, c.height);
    botFade.addColorStop(0, 'rgba(5, 6, 7, 0)');
    botFade.addColorStop(0.55, 'rgba(5, 6, 7, 0.78)');
    botFade.addColorStop(1, 'rgba(5, 6, 7, 0.96)');
    ctx.fillStyle = botFade;
    ctx.fillRect(0, c.height - 230, c.width, 230);

    if (logo) {
      const lw = 380;
      const lh = lw * (logo.height / logo.width);
      ctx.drawImage(logo, (c.width - lw) / 2, c.height - 175, lw, lh);
    }
    const gold = ctx.createLinearGradient(160, 0, c.width - 160, 0);
    gold.addColorStop(0, 'rgba(232,200,114,0)');
    gold.addColorStop(0.2, '#e8c872');
    gold.addColorStop(0.5, '#fff0be');
    gold.addColorStop(0.8, '#e8c872');
    gold.addColorStop(1, 'rgba(232,200,114,0)');
    ctx.fillStyle = gold;
    ctx.fillRect(140, c.height - 64, c.width - 280, 2);
    ctx.fillStyle = '#f3d783';
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ULTIMATE EDITION', c.width / 2, c.height - 36);
    ctx.textAlign = 'left';

    ctx.strokeStyle = 'rgba(232, 200, 114, 0.75)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, bar + 3, c.width - 6, c.height - bar - 6);
  }

  drawPlatformHeader(ctx, platform, iconMap, bar);

  // Classificação indicativa (L) com cantos arredondados
  ctx.fillStyle = '#0a8f3c';
  ctx.beginPath();
  ctx.roundRect(30, c.height - 104, 62, 72, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '900 40px Archivo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('L', 61, c.height - 65);
  ctx.textAlign = 'left';
}

/** Lombada fiel à mídia física real: topo colorido da plataforma + corpo branco com selo EA e FC 24. */
function drawSpine(ctx, platform, edition) {
  const c = ctx.canvas;
  const ult = edition === 'ultimate';
  const topH = 205;

  // Corpo da lombada (branco na Padrão como na mídia física real; preto + ouro na Ultimate)
  ctx.fillStyle = ult ? '#0c0e10' : '#f4f6f7';
  ctx.fillRect(0, 0, c.width, c.height);

  // Topo colorido da plataforma
  ctx.fillStyle = platform.color;
  ctx.fillRect(0, 0, c.width, topH);
  ctx.save();
  ctx.translate(c.width / 2, topH / 2 + 6);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#fff';
  ctx.font = 'italic 900 30px Archivo, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const spineTag = platform.id === 'xsx' ? 'XBOX' : platform.id === 'xone' ? 'XBOX' : platform.id === 'switch' ? 'SWITCH' : platform.short;
  ctx.fillText(spineTag, 0, 0);
  ctx.restore();

  // Emblema circular EA SPORTS
  const cy = topH + 135;
  ctx.beginPath();
  ctx.arc(c.width / 2, cy, 29, 0, Math.PI * 2);
  ctx.fillStyle = ult ? '#e8c872' : '#0b0c0d';
  ctx.fill();
  ctx.fillStyle = ult ? '#0b0c0d' : '#fff';
  ctx.font = 'italic 900 22px Archivo, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EA', c.width / 2, cy - 5);
  ctx.font = '800 8px Archivo, sans-serif';
  ctx.fillText('SPORTS', c.width / 2, cy + 12);

  // Título vertical FC 24
  ctx.save();
  ctx.translate(c.width / 2, cy + 160);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = ult ? '#f3d783' : '#0b0c0d';
  ctx.font = 'italic 900 60px Archivo, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FC 24', 0, 0);
  ctx.restore();

  // Código serial discreto na base da lombada
  ctx.fillStyle = ult ? 'rgba(232, 200, 114, 0.65)' : 'rgba(15, 20, 24, 0.45)';
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('7486601', c.width / 2, c.height - 26);
}

/** Verso real da mídia física brasileira do EA SPORTS FC™ 24. */
function drawBack(ctx, covers, edition) {
  const c = ctx.canvas;
  ctx.fillStyle = '#0c0e10';
  ctx.fillRect(0, 0, c.width, c.height);

  if (covers.back) {
    ctx.drawImage(covers.back, 0, 0, c.width, c.height);
    if (edition === 'ultimate') {
      ctx.strokeStyle = 'rgba(232, 200, 114, 0.72)';
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, c.width - 8, c.height - 8);
    }
    return;
  }

  // Fallback caso a textura ainda esteja carregando
  const g = ctx.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, '#0d1110');
  g.addColorStop(1, '#030404');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
}

/** Estojo 3D físico (Blu-ray arredondado, verso real BR, lombada real + plástico transparente enrugado). */
export function createGameBox(container, { covers, logo, platforms = [] }) {
  const canvas = document.createElement('canvas');
  container.appendChild(canvas);
  const renderer = createRenderer(canvas, { alpha: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0.08, 6.5);
  applyRoomEnvironment(renderer, scene, 1.08);

  scene.add(new THREE.AmbientLight(0xffffff, 0.42));
  const key = new THREE.DirectionalLight(0xffffff, 2.5); key.position.set(-3.2, 4.5, 5.5);
  const spec = new THREE.DirectionalLight(0xffffff, 1.8); spec.position.set(2.6, 2.2, 4.4);
  const rim = new THREE.DirectionalLight(0x07f468, 2.2); rim.position.set(4, 1, -3);
  const rim2 = new THREE.DirectionalLight(0x6c8cff, 2.0); rim2.position.set(-4, -1, -3);
  scene.add(key, spec, rim, rim2);

  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d'); };
  const front = mk(TEX_W, TEX_H), back = mk(TEX_W, TEX_H), spine = mk(Math.round(TEX_W * (D / W)), TEX_H);
  const texF = canvasTex(front.canvas), texB = canvasTex(back.canvas), texS = canvasTex(spine.canvas);

  const rig = new THREE.Group();
  scene.add(rig);

  // 1. Carcaça plástica arredondada do estojo (azul PS, verde Xbox, vermelho Switch, grafite PC)
  const shellGeo = new RoundedBoxGeometry(W, H, D, 8, 0.064);
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0x005ec4,
    roughness: 0.2,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    reflectivity: 0.95,
    envMapIntensity: 1.45,
  });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  rig.add(shell);

  // Friso de abertura na lateral direita do estojo físico
  const seamMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38 });
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.008, H - 0.14, 0.012), seamMat);
  seam.position.set(W / 2 - 0.002, 0, 0);
  rig.add(seam);

  // 2. Encarte impresso (frente, verso real e lombada) levemente recuado para expor a moldura plástica
  const paperMat = (map) => new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.36,
    metalness: 0.0,
    clearcoat: 0.4,
    clearcoatRoughness: 0.22,
  });

  const artW = W - 0.074;
  const artH = H - 0.104;
  const artY = -0.008; // borda plástica ligeiramente mais espessa no topo (como no Blu-ray real)
  const artGeo = roundedPlaneGeo(artW, artH, 0.024, 8);

  const frontMesh = new THREE.Mesh(artGeo, paperMat(texF));
  frontMesh.position.set(-0.012, artY, D / 2 + 0.002);
  rig.add(frontMesh);

  const backMesh = new THREE.Mesh(artGeo, paperMat(texB));
  backMesh.rotation.y = Math.PI;
  backMesh.position.set(-0.012, artY, -(D / 2 + 0.002));
  rig.add(backMesh);

  const spineGeo = roundedPlaneGeo(D - 0.056, artH, 0.014, 6);
  const spineMesh = new THREE.Mesh(spineGeo, paperMat(texS));
  spineMesh.rotation.y = -Math.PI / 2;
  spineMesh.position.set(-(W / 2 + 0.002), artY, 0);
  rig.add(spineMesh);

  // 3. Plástico transparente liso externo (bolsa protetora envolvendo toda a capa)
  const { roughnessMap: wrapRough } = createPlasticWrapMaps();
  const wrapGeo = new RoundedBoxGeometry(W + 0.02, H + 0.02, D + 0.02, 8, 0.068);
  const wrapPhysMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.13,
    roughness: 0.05,
    roughnessMap: wrapRough,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    ior: 1.52,
    reflectivity: 1.0,
    envMapIntensity: 2.5,
    depthWrite: false,
  });
  const wrapPhys = new THREE.Mesh(wrapGeo, wrapPhysMat);
  wrapPhys.renderOrder = 2;
  rig.add(wrapPhys);

  // Camada de reflexo especular diagonal limpo + Fresnel nas quinas do plástico
  const wrapSheenMat = createPlasticSheenMaterial();
  const wrapSheen = new THREE.Mesh(
    new RoundedBoxGeometry(W + 0.024, H + 0.024, D + 0.024, 8, 0.07),
    wrapSheenMat,
  );
  wrapSheen.renderOrder = 3;
  rig.add(wrapSheen);

  // Sombra suave no chão
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.65), new THREE.MeshBasicMaterial({
    color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false,
    alphaMap: new THREE.CanvasTexture((() => {
      const c = mk(128, 32).canvas;
      const g = c.getContext('2d');
      const r = g.createRadialGradient(64, 16, 0, 64, 16, 64);
      r.addColorStop(0, '#fff'); r.addColorStop(1, '#000');
      g.fillStyle = r; g.fillRect(0, 0, 128, 32);
      return c;
    })()),
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -H / 2 - 0.14;
  scene.add(shadow);

  const iconMap = new Map();
  const st = {
    platform: null, edition: 'standard',
    covers: { standard: null, ultimate: null, back: null }, logo: null,
    rotY: -0.45, vel: 0, dragging: false, lastX: 0, mouse: new THREE.Vector2(),
  };

  function paint() {
    if (!st.platform) return;
    drawFront(front, st.covers, st.logo, st.platform, st.edition, iconMap);
    drawBack(back, st.covers, st.edition);
    drawSpine(spine, st.platform, st.edition);
    shellMat.color.set(st.platform.color);
    wrapSheenMat.uniforms.uTint.value.set(st.platform.color);
    rim.color.set(st.edition === 'ultimate' ? 0xe8c872 : 0x07f468);
    texF.needsUpdate = texB.needsUpdate = texS.needsUpdate = true;
  }

  const iconUrls = [...new Set(platforms.flatMap((p) => (p.icons || []).map((ic) => ic.src)))];
  Promise.all([
    loadImage(covers.standard),
    loadImage(covers.ultimate),
    covers.back ? loadImage(covers.back) : Promise.resolve(null),
    loadImage(logo),
    document.fonts.ready,
    ...iconUrls.map((src) => loadImage(src).then((img) => { if (img) iconMap.set(src, img); })),
  ]).then(([std, ult, bck, lg]) => {
    st.covers.standard = std;
    st.covers.ultimate = ult;
    st.covers.back = bck;
    st.logo = lg;
    paint();
  });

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
    camera.position.z = w / h < 0.8 ? 7.7 : 6.5;
    camera.updateProjectionMatrix();
  });

  const clock = new THREE.Clock();
  renderWhenVisible(container, renderer, () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (!st.dragging) {
      st.vel *= 0.94;
      st.rotY += st.vel;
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
    set({ platform, edition }) {
      const first = !st.platform;
      if (platform) st.platform = platform;
      if (edition) st.edition = edition;
      if (first) { paint(); return; }
      const target = st.rotY + Math.PI * 2;
      let swapped = false;
      gsap.to(st, {
        rotY: target, duration: 1.15, ease: 'expo.inOut',
        onUpdate() { if (!swapped && this.progress() > 0.35) { swapped = true; paint(); } },
      });
      gsap.fromTo(rig.scale, { x: 1, y: 1, z: 1 }, {
        keyframes: [{ x: 0.9, y: 0.9, z: 0.9, duration: 0.38 }, { x: 1, y: 1, z: 1, duration: 0.78, ease: 'elastic.out(1, 0.5)' }],
      });
    },
  };
}
