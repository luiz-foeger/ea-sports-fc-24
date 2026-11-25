import * as THREE from 'three';
import { gsap } from '../core/motion.js';
import { setCursorLabel } from '../core/cursor.js';
import { createRenderer, applyRoomEnvironment, renderWhenVisible, onResize, isMobileGPU } from './utils.js';

const PALETTE = ['#e8202a', '#ffd400', '#00a650', '#ffffff', '#18a0fb', '#f47b20'];

/** Troféu Henri Delaunay estilizado via LatheGeometry + alças em toro. */
function createTrophy() {
  const pts = [
    [0, 0], [0.64, 0], [0.66, 0.05], [0.64, 0.2], [0.46, 0.26], [0.42, 0.36], [0.3, 0.44],
    [0.21, 0.62], [0.19, 0.95], [0.23, 1.25], [0.33, 1.55], [0.45, 1.9], [0.55, 2.22],
    [0.62, 2.52], [0.67, 2.78], [0.71, 2.93], [0.74, 2.98], [0.7, 3.0], [0.64, 2.94],
    [0.58, 2.6], [0.45, 2.4], [0.0, 2.34],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const silver = new THREE.MeshPhysicalMaterial({ color: 0xe9edf2, metalness: 1, roughness: 0.14, clearcoat: 0.6, clearcoatRoughness: 0.1 });
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, isMobileGPU ? 64 : 128), silver);
  g.add(body);
  [-1, 1].forEach((s) => {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 16, 48, Math.PI * 1.15), silver);
    handle.position.set(s * 0.66, 2.32, 0);
    handle.rotation.z = s > 0 ? -Math.PI * 0.575 : Math.PI * 0.425;
    g.add(handle);
  });
  // faixa decorativa
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.025, 12, 64), silver);
  band.rotation.x = Math.PI / 2; band.position.y = 0.95;
  g.add(band);
  g.position.y = -0.2;
  return g;
}

/** Carta de seleção: frente com textura e cantos arredondados, verso azul EURO. */
function flagMaterial(tex) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, uHover: { value: 0 }, uBack: { value: new THREE.Color('#1c3f93') } },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D map; uniform float uHover; uniform vec3 uBack;
      varying vec2 vUv;
      float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
      void main() {
        vec2 p = (vUv - 0.5) * vec2(1.37, 1.0);
        float d = rbox(p, vec2(0.685, 0.5), 0.07);
        float a = 1.0 - smoothstep(-0.004, 0.004, d);
        if (a < 0.01) discard;
        vec3 col = gl_FrontFacing ? texture2D(map, vUv).rgb : uBack;
        float border = smoothstep(-0.03, -0.012, d);
        col = mix(col, vec3(1.0), border * (0.35 + uHover * 0.65));
        col *= 0.85 + uHover * 0.35;
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }`,
    side: THREE.DoubleSide, transparent: true,
  });
}

/**
 * Cena da EURO: troféu central + 24 seleções orbitando em duas coroas.
 * Arraste para girar; hover destaca; clique chama onTeam(id).
 */
export function createEuroScene(container, { teams, onTeam, tooltip }) {
  const canvas = document.createElement('canvas');
  container.appendChild(canvas);
  const renderer = createRenderer(canvas, { alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  applyRoomEnvironment(renderer, scene, 1.0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const key = new THREE.DirectionalLight(0xffffff, 2.5); key.position.set(3, 6, 6);
  scene.add(key);
  // luzes coloridas orbitando refletem no troféu
  const colored = PALETTE.slice(0, 4).map((c, i) => {
    const l = new THREE.PointLight(c, 18, 9, 1.6);
    l.userData.phase = (i / 4) * Math.PI * 2;
    scene.add(l);
    return l;
  });

  const trophy = createTrophy();
  scene.add(trophy);

  // Base/pedestal com brilho
  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(2.2, 64),
    new THREE.MeshBasicMaterial({ color: 0x7fb0ff, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  glow.rotation.x = -Math.PI / 2; glow.position.y = -0.21;
  scene.add(glow);

  // Coroa inclinada de seleções (estilo anel de Saturno): passa à frente
  // abaixo da taça e por trás acima dela, sem esconder o troféu.
  const tilt = new THREE.Group();
  tilt.position.y = 1.25;
  tilt.rotation.x = 0.26;
  tilt.rotation.z = -0.08;
  scene.add(tilt);
  const orbit = new THREE.Group();
  tilt.add(orbit);
  const loader = new THREE.TextureLoader();
  const cards = [];
  const list = Object.values(teams);
  const R = 4.3;
  list.forEach((t, i) => {
    const ang = (i / list.length) * Math.PI * 2;
    const tex = loader.load(t.img);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.8), flagMaterial(tex));
    const y = 0;
    mesh.position.set(Math.sin(ang) * R, y, Math.cos(ang) * R);
    mesh.lookAt(mesh.position.x * 2, y, mesh.position.z * 2);
    mesh.userData = { team: t, baseY: y, ang, hover: 0 };
    orbit.add(mesh);
    cards.push(mesh);
  });

  // Confete flutuante
  const CONF = isMobileGPU ? 220 : 520;
  const cGeo = new THREE.BufferGeometry();
  const cPos = new Float32Array(CONF * 3);
  const cCol = new Float32Array(CONF * 3);
  const cSeed = new Float32Array(CONF);
  const col = new THREE.Color();
  for (let i = 0; i < CONF; i++) {
    cPos.set([(Math.random() - 0.5) * 16, Math.random() * 9 - 2, (Math.random() - 0.5) * 12], i * 3);
    col.set(PALETTE[i % PALETTE.length]);
    cCol.set([col.r, col.g, col.b], i * 3);
    cSeed[i] = Math.random();
  }
  cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
  cGeo.setAttribute('color', new THREE.BufferAttribute(cCol, 3));
  cGeo.setAttribute('aSeed', new THREE.BufferAttribute(cSeed, 1));
  const cMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: /* glsl */`
      attribute float aSeed; uniform float uTime; uniform float uPR; varying vec3 vC; varying float vS;
      void main() {
        vec3 p = position;
        p.y = mod(p.y - uTime * (0.2 + aSeed * 0.35) + 2.0, 9.0) - 2.0;
        p.x += sin(uTime * (0.6 + aSeed) + aSeed * 30.0) * 0.4;
        vC = color; vS = aSeed;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (3.0 + aSeed * 5.0) * uPR * (8.0 / -mv.z);
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime; varying vec3 vC; varying float vS;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float a = uTime * (1.0 + vS * 3.0) + vS * 10.0;
        c = mat2(cos(a), -sin(a), sin(a), cos(a)) * c;
        if (abs(c.x) > 0.5 * abs(sin(uTime * 2.0 + vS * 20.0)) + 0.08 || abs(c.y) > 0.22) discard;
        gl_FragColor = vec4(vC, 0.9);
        #include <colorspace_fragment>
      }`,
    vertexColors: true, transparent: true, depthWrite: false,
  });
  scene.add(new THREE.Points(cGeo, cMat));

  /* ── Interação ── */
  const st = { rot: 0, vel: 0.12, dragging: false, lastX: 0, moved: 0, progress: 0, mouse: new THREE.Vector2(), hovered: null, intro: { v: 0 } };
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  const pick = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    st.mouse.copy(ndc);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(cards)[0];
    return hit ? hit.object : null;
  };

  container.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button')) return;
    st.dragging = true; st.lastX = e.clientX; st.moved = 0;
  });
  addEventListener('pointermove', (e) => {
    if (st.dragging) {
      const dx = e.clientX - st.lastX; st.lastX = e.clientX; st.moved += Math.abs(dx);
      st.vel = dx * 0.006 * 60; st.rot += dx * 0.006;
    }
    const r = container.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom) {
      if (st.hovered) { st.hovered = null; setCursorLabel(null); tooltip?.classList.remove('is-visible'); }
      return;
    }
    const h = pick(e);
    if (h !== st.hovered) {
      st.hovered = h;
      setCursorLabel(h ? 'VER GRUPO' : null);
      if (tooltip) {
        tooltip.classList.toggle('is-visible', !!h);
        if (h) tooltip.querySelector('strong').textContent = h.userData.team.name;
        if (h) tooltip.querySelector('span').textContent = `${h.userData.team.code} · Grupo ${h.userData.team.group}`;
      }
    }
    if (tooltip && h) tooltip.style.transform = `translate(${e.clientX - r.left + 18}px, ${e.clientY - r.top + 18}px)`;
  });
  addEventListener('pointerup', (e) => {
    if (!st.dragging) return;
    st.dragging = false;
    if (st.moved < 6) { const h = pick(e); if (h) onTeam?.(h.userData.team.id); }
  });

  addEventListener('scroll', () => {
    if (st.hovered) { st.hovered = null; setCursorLabel(null); tooltip?.classList.remove('is-visible'); }
  }, { passive: true });

  onResize(container, (w, h) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 760 ? 52 : 36;
    camera.updateProjectionMatrix();
  });

  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  renderWhenVisible(container, renderer, () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (!st.dragging) {
      st.vel += (0.12 - st.vel) * (1 - Math.exp(-dt * 0.8));
      st.rot += st.vel * dt;
    }
    orbit.rotation.y = st.rot;
    trophy.rotation.y = -t * 0.25;
    trophy.position.y = -0.2 + Math.sin(t * 0.9) * 0.05;

    cards.forEach((c) => {
      const target = c === st.hovered ? 1 : 0;
      c.userData.hover += (target - c.userData.hover) * 0.15;
      const hv = c.userData.hover;
      c.material.uniforms.uHover.value = hv;
      c.scale.setScalar((1 + hv * 0.18) * st.intro.v);
      c.position.y = c.userData.baseY + Math.sin(t * 1.2 + c.userData.ang * 3) * 0.06 + hv * 0.12;
    });

    colored.forEach((l, i) => {
      const a = t * 0.6 + l.userData.phase;
      l.position.set(Math.cos(a) * 2.2, 1.2 + Math.sin(t + i) * 1.2, Math.sin(a) * 2.2);
    });

    const p = st.progress;
    tmp.set(st.mouse.x * 0.6, 3.3 + st.mouse.y * 0.35 + p * 1.2, 11.5 - p * 2);
    camera.position.lerp(tmp, 1 - Math.exp(-dt * 3));
    camera.lookAt(0, 1.2 + p * 0.8, 0);
    cMat.uniforms.uTime.value = t;
    renderer.render(scene, camera);
  });

  trophy.scale.setScalar(0.001);
  return {
    intro() {
      const tl = gsap.timeline();
      tl.to(trophy.scale, { x: 1, y: 1, z: 1, duration: 1.6, ease: 'expo.out' })
        .fromTo(trophy.rotation, { x: -0.6 }, { x: 0, duration: 1.8, ease: 'expo.out' }, 0)
        .to(st.intro, { v: 1, duration: 1.4, ease: 'back.out(1.6)' }, 0.25)
        .fromTo(st, { vel: 6 }, { vel: 0.12, duration: 2.4, ease: 'expo.out' }, 0.25);
      return tl;
    },
    setProgress(p) { st.progress = p; },
    focusTeam(id) {
      const c = cards.find((x) => x.userData.team.id === id);
      if (!c) return;
      const target = -c.userData.ang;
      const turns = Math.round((st.rot - target) / (Math.PI * 2));
      gsap.to(st, { rot: target + turns * Math.PI * 2, vel: 0, duration: 1.4, ease: 'expo.inOut' });
    },
  };
}
