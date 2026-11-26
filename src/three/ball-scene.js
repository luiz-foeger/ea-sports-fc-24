import * as THREE from 'three';
import { gsap } from '../core/motion.js';
import { sfxKick } from '../core/audio.js';
import { setCursorLabel } from '../core/cursor.js';
import { createBallMaterial } from './ball-material.js';
import {
  createRenderer, applyRoomEnvironment, createComposer, radialTexture,
  renderWhenVisible, onResize, isMobileGPU,
} from './utils.js';

const DEFAULT_ACCENT = '#07f468';
const BG = 0x050607;

export const DEFAULT_PROFILE = {
  color: DEFAULT_ACCENT,
  spin: [2, 13, 0],
  jump: 1.75,
  curveX: 0,
  squash: [1.28, 0.72, 1.28],
  bloom: 1.25,
  glow: 3.0,
};

/**
 * Componente reutilizável da bola 3D procedural em estádio noturno.
 *  - mode: 'stage' (estádio amplo com refletores, bola deslocada à direita)
 *          'compact' (palco enquadrado centralizado, ideal para PlayStyles)
 *  - arraste para girar com inércia; clique para chutar
 *  - setStyle(profile) muda cor neon, luz de recorte, onda de choque e física do chute
 */
export function createBallScene(container, {
  interactionRoot = container,
  mode = 'stage',
  onKick,
  onTelemetry,
  autoIntro = false,
} = {}) {
  const compact = mode === 'compact';
  const canvas = document.createElement('canvas');
  canvas.className = 'ball-canvas';
  container.appendChild(canvas);

  const renderer = createRenderer(canvas);
  renderer.setClearColor(BG, 1);
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(BG, compact ? 0.055 : 0.032);
  const camera = new THREE.PerspectiveCamera(compact ? 32 : 34, 1, 0.1, 200);
  applyRoomEnvironment(renderer, scene, 0.4);

  const accentColor = new THREE.Color(DEFAULT_ACCENT);
  const targetAccent = new THREE.Color(DEFAULT_ACCENT);
  let activeProfile = { ...DEFAULT_PROFILE };

  const state = {
    mobile: false,
    progress: 0,
    mouse: new THREE.Vector2(),
    mouseLerp: new THREE.Vector2(),
    home: new THREE.Vector3(compact ? 0 : 2.2, compact ? 0.2 : 0.65, 0),
    camBase: new THREE.Vector3(0, compact ? 0.85 : 1.1, compact ? 5.8 : 10),
    look: new THREE.Vector3(0, compact ? 0.15 : 0.55, 0),
    lightsOn: { v: 0 },
    kicks: 0,
    started: false,
  };

  /* ── Luzes ─────────────────────────────────────────── */
  scene.add(new THREE.AmbientLight(0xffffff, 0.15));
  const key = new THREE.DirectionalLight(0xffffff, 1.7);
  key.position.set(-5, 8, 6);
  const rim = new THREE.DirectionalLight(accentColor, 2.8);
  rim.position.set(5, 2.5, -5);
  const fill = new THREE.DirectionalLight(0x7f9cff, 0.45);
  fill.position.set(4, -3, 6);
  scene.add(key, rim, fill);

  /* ── Bola ──────────────────────────────────────────── */
  const rig = new THREE.Group();
  const ballMat = createBallMaterial({ accent: DEFAULT_ACCENT });
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(1, isMobileGPU ? 80 : 140, isMobileGPU ? 56 : 100),
    ballMat,
  );
  ball.rotation.set(0.4, 0.6, 0);
  rig.add(ball);
  rig.scale.setScalar(0.0001);
  scene.add(rig);

  /* ── Gramado (shader) ──────────────────────────────── */
  const PITCH_Y = -1.25;
  const pitchMat = new THREE.ShaderMaterial({
    uniforms: {
      uCenter: { value: new THREE.Vector2() },
      uOn: { value: 0 },
      uFog: { value: new THREE.Color(BG) },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */`
      varying vec3 vWorld;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vWorld;
      uniform vec2 uCenter; uniform float uOn; uniform vec3 uFog; uniform float uTime;
      float band(float d, float w) { return 1.0 - smoothstep(w, w + 0.025, abs(d)); }
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 p = vWorld.xz - uCenter;
        float stripe = mod(floor((p.x + 101.1) / 2.2), 2.0);
        vec3 col = mix(vec3(0.020, 0.075, 0.036), vec3(0.028, 0.098, 0.048), stripe);
        col *= 0.85 + 0.3 * hash(floor(vWorld.xz * 60.0));
        float lines = band(p.x, 0.035) + band(length(p) - 3.4, 0.035) + (1.0 - smoothstep(0.09, 0.12, length(p)));
        lines += band(p.y + 16.0, 0.035) * step(abs(p.x), 20.0);
        col = mix(col, vec3(0.75), clamp(lines, 0.0, 1.0) * 0.75);
        float pool = exp(-dot(p, p) * 0.06);
        col *= (0.25 + pool * 1.6) * uOn + 0.08;
        float dist = length(vWorld - cameraPosition);
        float fog = 1.0 - exp(-pow(dist * 0.055, 2.0));
        gl_FragColor = vec4(mix(col, uFog, fog), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), pitchMat);
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = PITCH_Y;
  scene.add(pitch);

  // Sombra de contato
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshBasicMaterial({ map: radialTexture('rgba(0,0,0,0.9)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = PITCH_Y + 0.01;
  scene.add(shadow);

  // Onda de choque do chute
  const shockMat = new THREE.MeshBasicMaterial({
    color: accentColor.clone(), transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const shock = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 96), shockMat);
  shock.rotation.x = -Math.PI / 2;
  shock.position.y = PITCH_Y + 0.02;
  scene.add(shock);

  /* ── Refletores & marca d'água (modo stage) ────────── */
  const banks = [];
  const beams = [];
  let bigText = null;
  if (!compact) {
    const glowTex = radialTexture('rgba(255,255,255,0.9)', 'rgba(255,255,255,0)');
    const bankMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const ROWS = 4, COLS = 9;
    const bankGeo = new THREE.CircleGeometry(0.15, 14);
    const beamTarget = new THREE.Vector3(1.5, PITCH_Y, 0);

    const beamMat = new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color('#dfe9ff') } },
      vertexShader: /* glsl */`
        varying vec3 vN; varying vec3 vV; varying float vY;
        void main() {
          vY = uv.y;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        varying vec3 vN; varying vec3 vV; varying float vY;
        uniform float uOpacity; uniform vec3 uColor;
        void main() {
          float edge = pow(abs(dot(vN, vV)), 2.0);
          float fade = smoothstep(0.0, 0.7, vY);
          gl_FragColor = vec4(uColor, edge * fade * uOpacity);
        }`,
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    });

    [[-12.5, 10.5, -17], [12.5, 10.5, -17], [-6, 12.5, -34], [6, 12.5, -34]].forEach(([x, y, z], i) => {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      const frame = new THREE.Mesh(new THREE.PlaneGeometry(COLS * 0.42 + 0.4, ROWS * 0.42 + 0.4), new THREE.MeshBasicMaterial({ color: 0x0a0b0c }));
      frame.position.z = -0.05;
      group.add(frame);
      const inst = new THREE.InstancedMesh(bankGeo, bankMat.clone(), ROWS * COLS);
      const m = new THREE.Matrix4();
      let k = 0;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        m.makeTranslation((c - (COLS - 1) / 2) * 0.42, (r - (ROWS - 1) / 2) * 0.42, 0);
        inst.setMatrixAt(k++, m);
      }
      inst.material.color.setScalar(0);
      group.add(inst);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      glow.scale.setScalar(i < 2 ? 11 : 8);
      group.add(glow);
      group.lookAt(0, 1, 10);
      scene.add(group);
      banks.push({ inst, glow });

      if (i < 2) {
        const from = new THREE.Vector3(x, y, z);
        const len = from.distanceTo(beamTarget);
        const beam = new THREE.Mesh(new THREE.ConeGeometry(4.2, len, 40, 1, true), beamMat.clone());
        beam.position.copy(from).add(beamTarget).multiplyScalar(0.5);
        beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(beamTarget).normalize());
        scene.add(beam);
        beams.push(beam);
      }
    });

    bigText = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 7),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
    );
    bigText.position.set(2.2, 1.6, -6);
    scene.add(bigText);
    document.fonts.load('italic 900 100px Archivo').finally(() => {
      const c = document.createElement('canvas');
      c.width = 2048; c.height = 896;
      const g = c.getContext('2d');
      g.font = 'italic 900 820px Archivo';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,0.9)';
      g.strokeText('24', 1024, 470);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      bigText.material.map = tex;
      bigText.material.needsUpdate = true;
    });
  }

  /* ── Partículas de poeira/luz ──────────────────────── */
  const COUNT = compact ? 320 : (isMobileGPU ? 500 : 1200);
  const pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 3);
  const size = new Float32Array(COUNT);
  const seed = new Float32Array(COUNT);
  const tint = new Float32Array(COUNT);
  const span = compact ? 12 : 30;
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * span;
    pos[i * 3 + 1] = Math.random() * 8 - 1;
    pos[i * 3 + 2] = -Math.random() * (compact ? 12 : 26) + 4;
    size[i] = Math.random() * 2.0 + 0.4;
    seed[i] = Math.random();
    tint[i] = Math.random() < 0.25 ? 1 : 0;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  pGeo.setAttribute('aTint', new THREE.BufferAttribute(tint, 1));
  const pMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() }, uVolt: { value: accentColor.clone() }, uOn: { value: 0 } },
    vertexShader: /* glsl */`
      attribute float aSize; attribute float aSeed; attribute float aTint;
      uniform float uTime; uniform float uPR;
      varying float vA; varying float vT;
      void main() {
        vec3 p = position;
        p.y = mod(p.y + 1.0 + uTime * (0.08 + aSeed * 0.22), 8.0) - 1.0;
        p.x += sin(uTime * 0.25 + aSeed * 6.283) * 0.35;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uPR * (8.5 / -mv.z);
        vA = smoothstep(-1.0, 0.5, p.y) * (1.0 - smoothstep(5.5, 7.0, p.y)) * (0.4 + 0.6 * sin(uTime * (1.0 + aSeed) + aSeed * 20.0) * 0.5 + 0.3);
        vT = aTint;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uVolt; uniform float uOn;
      varying float vA; varying float vT;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        vec3 c = mix(vec3(1.0), uVolt, vT);
        gl_FragColor = vec4(c * 1.4, a * vA * uOn * 0.85);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  scene.add(new THREE.Points(pGeo, pMat));

  /* ── Partículas de explosão do chute ───────────────── */
  const BURST = compact ? 110 : 180;
  const bGeo = new THREE.BufferGeometry();
  const bPos = new Float32Array(BURST * 3);
  const bVel = new Float32Array(BURST * 3);
  const bLife = new Float32Array(BURST);
  bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
  bGeo.setAttribute('aLife', new THREE.BufferAttribute(bLife, 1));
  const bMat = new THREE.ShaderMaterial({
    uniforms: { uPR: { value: renderer.getPixelRatio() }, uVolt: { value: accentColor.clone() } },
    vertexShader: /* glsl */`
      attribute float aLife; uniform float uPR; varying float vL;
      void main() { vL = aLife; vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv; gl_PointSize = (2.0 + aLife * 5.0) * uPR * (8.0 / -mv.z); }`,
    fragmentShader: /* glsl */`
      uniform vec3 uVolt; varying float vL;
      void main() { float d = length(gl_PointCoord - 0.5); if (vL <= 0.0) discard;
        gl_FragColor = vec4(mix(vec3(1.0), uVolt, 0.65) * 2.0, smoothstep(0.5, 0.0, d) * vL); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const burstPts = new THREE.Points(bGeo, bMat);
  burstPts.frustumCulled = false;
  scene.add(burstPts);

  function burst(origin, power = 1) {
    for (let i = 0; i < BURST; i++) {
      const dir = new THREE.Vector3().randomDirection();
      const speed = (2 + Math.random() * 5.5) * power;
      bPos.set([origin.x + dir.x * 0.9, origin.y + dir.y * 0.9, origin.z + dir.z * 0.9], i * 3);
      bVel.set([dir.x * speed, dir.y * speed + 2 * power, dir.z * speed], i * 3);
      bLife[i] = 0.6 + Math.random() * 0.4;
    }
  }

  /* ── Pós-processamento ─────────────────────────────── */
  const { composer, bloom } = createComposer(renderer, scene, camera, { strength: 0.48, radius: 0.55, threshold: 0.9 });
  const BLOOM = bloom.strength;

  /* ── Interação (arrastar / chutar) ─────────────────── */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const angVel = new THREE.Vector3(0.05, 0.35, 0);
  const IDLE = new THREE.Vector3(0.05, 0.35, 0);
  const drag = { active: false, moved: 0, x: 0, y: 0, t: 0 };
  let hovering = false;

  const toNdc = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    return r;
  };
  const hitBall = () => { raycaster.setFromCamera(ndc, camera); return raycaster.intersectObject(ball).length > 0; };

  interactionRoot.addEventListener('pointermove', (e) => {
    const r = toNdc(e);
    state.mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (drag.active) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      const dt = Math.max(16, performance.now() - drag.t) / 1000;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      angVel.set(dy * 0.012 / dt * 0.016, dx * 0.012 / dt * 0.016, 0).multiplyScalar(60);
      drag.x = e.clientX; drag.y = e.clientY; drag.t = performance.now();
      return;
    }
    if (e.pointerType === 'mouse') {
      const h = hitBall();
      if (h !== hovering) { hovering = h; setCursorLabel(h ? 'CHUTE' : null); }
    }
  });
  interactionRoot.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button, label, input')) return;
    toNdc(e);
    if (!hitBall()) return;
    drag.active = true; drag.moved = 0; drag.x = e.clientX; drag.y = e.clientY; drag.t = performance.now();
    interactionRoot.setPointerCapture?.(e.pointerId);
    setCursorLabel('GIRE');
  });
  const end = (e, cancelled = false) => {
    if (!drag.active) return;
    drag.active = false;
    interactionRoot.releasePointerCapture?.(e.pointerId);
    if (!cancelled && drag.moved < 8) kick();
    setCursorLabel(hovering ? 'CHUTE' : null);
  };
  interactionRoot.addEventListener('pointerup', (e) => end(e));
  interactionRoot.addEventListener('pointercancel', (e) => end(e, true));
  interactionRoot.addEventListener('pointerleave', () => { if (hovering) { hovering = false; setCursorLabel(null); } });

  function setStyle(profile = {}) {
    activeProfile = { ...DEFAULT_PROFILE, ...profile };
    targetAccent.set(activeProfile.color);
  }

  function kick(override, { silent = false, count = true } = {}) {
    const p = override ? { ...activeProfile, ...override } : activeProfile;
    if (override?.color) targetAccent.set(override.color);
    if (count) state.kicks++;
    const [sx, sy, sz] = p.spin;
    angVel.set(
      sx + (Math.random() - 0.5) * 4,
      sy + (Math.random() - 0.5) * 4,
      sz + (Math.random() - 0.5) * 3,
    );
    gsap.killTweensOf(rig.position);
    const jumpH = compact ? Math.min(p.jump * 0.58, 1.05) : p.jump;
    const tl = gsap.timeline();
    tl.to(rig.position, { y: state.home.y + jumpH, duration: 0.42, ease: 'power2.out' })
      .to(rig.position, { y: state.home.y, duration: 1.05, ease: 'bounce.out' });
    if (p.curveX) {
      const cx = compact ? p.curveX * 0.45 : p.curveX;
      tl.to(rig.position, { x: state.home.x + cx, duration: 0.45, ease: 'sine.out' }, 0)
        .to(rig.position, { x: state.home.x, duration: 0.9, ease: 'elastic.out(1, 0.55)' }, 0.45);
    }
    const [qx, qy, qz] = p.squash;
    gsap.fromTo(ball.scale, { x: qx, y: qy, z: qz }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1, 0.3)' });
    burst(rig.position, p.jump > 2 ? 1.3 : 1);
    shock.position.x = rig.position.x; shock.position.z = rig.position.z;
    gsap.fromTo(shock.scale, { x: 0.6, y: 0.6, z: 0.6 }, { x: compact ? 4.4 : 7, y: compact ? 4.4 : 7, z: compact ? 4.4 : 7, duration: 1.15, ease: 'expo.out' });
    gsap.fromTo(shockMat, { opacity: 1 }, { opacity: 0, duration: 1.15, ease: 'power2.out' });
    gsap.fromTo(bloom, { strength: p.bloom }, { strength: BLOOM, duration: 1.2, ease: 'power2.out' });
    gsap.fromTo(ballMat.userData.uniforms.uGlow, { value: p.glow }, { value: 1, duration: 1.2 });
    if (!silent) sfxKick(1);
    if (count) onKick?.(state.kicks);
  }

  /* ── Layout / resize ───────────────────────────────── */
  function layout(w, h) {
    if (!w || !h) return;
    state.mobile = w < 760;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    if (compact) {
      camera.fov = w / h < 1.1 ? 38 : 30;
      state.home.set(0, 0.08, 0);
      state.camBase.set(0, 0.85, 5.5);
      state.look.set(0, -0.05, 0);
    } else {
      camera.fov = state.mobile ? 46 : 34;
      if (state.mobile) {
        state.home.set(0, 1.5, 0); state.camBase.set(0, 1.2, 11); state.look.set(0, -0.7, 0);
      } else {
        const shift = Math.min(2.6, 1.2 + (w / h - 1) * 1.4);
        state.home.set(shift, 0.6, 0); state.camBase.set(0, 1.1, 10); state.look.set(0, 0.5, 0);
      }
    }
    camera.updateProjectionMatrix();
    rig.position.x = state.home.x; rig.position.z = state.home.z;
    if (!gsap.isTweening(rig.position)) rig.position.y = state.home.y;
    if (bigText) {
      bigText.position.x = state.mobile ? 0 : state.home.x;
      bigText.position.y = state.mobile ? 3.2 : 1.6;
    }
    pitchMat.uniforms.uCenter.value.set(state.home.x, 0);
  }
  onResize(container, layout);
  layout(container.clientWidth || 640, container.clientHeight || 420);

  /* ── Loop ──────────────────────────────────────────── */
  const clock = new THREE.Clock();
  const q = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  const tmp = new THREE.Vector3();

  function setLights(v) {
    banks.forEach(({ inst, glow }, i) => {
      const f = i < 2 ? 1 : 0.6;
      inst.material.color.setScalar(v * 5 * f);
      glow.material.opacity = v * 0.55 * f;
    });
    beams.forEach((b) => { b.material.uniforms.uOpacity.value = v * 0.075; });
    if (bigText) bigText.material.opacity = v * 0.07;
    key.intensity = 1.7 * v; rim.intensity = 2.8 * v;
  }
  setLights(0);

  function intro() {
    if (state.started) return gsap.timeline();
    state.started = true;
    const tl = gsap.timeline();
    const flick = { v: 0 };
    tl.to(flick, {
      keyframes: [{ v: 0.7, duration: 0.06 }, { v: 0.1, duration: 0.08 }, { v: 0.9, duration: 0.05 }, { v: 1, duration: 0.5, ease: 'power2.out' }],
      onUpdate: () => setLights(flick.v),
    })
      .to(state.lightsOn, { v: 1, duration: 1.2, ease: 'power2.out' }, 0)
      .fromTo(rig.position, { y: state.home.y + (compact ? 2.6 : 4.5) }, { y: state.home.y, duration: 1.4, ease: 'bounce.out' }, 0.25)
      .to(rig.scale, { x: 1, y: 1, z: 1, duration: 0.85, ease: 'expo.out' }, 0.25)
      .add(() => angVel.set(1.5, 7, 0), 0.25);
    return tl;
  }

  let telemetryTick = 0;
  function loop() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    const p = state.progress;

    // Transição suave de cor do estilo ativo
    accentColor.lerp(targetAccent, 1 - Math.exp(-dt * 6));
    ballMat.userData.uniforms.uAccent.value.copy(accentColor);
    rim.color.copy(accentColor);
    shockMat.color.copy(accentColor);
    pMat.uniforms.uVolt.value.copy(accentColor);
    bMat.uniforms.uVolt.value.copy(accentColor);

    if (!drag.active) angVel.lerp(IDLE, 1 - Math.exp(-dt * 1.1));
    const w = angVel.length();
    if (w > 1e-4) {
      q.setFromAxisAngle(axis.copy(angVel).normalize(), w * dt);
      ball.quaternion.premultiply(q);
    }
    if (onTelemetry && ++telemetryTick % 4 === 0) {
      onTelemetry({ rpm: Math.round(w * 95), kicks: state.kicks });
    }

    state.mouseLerp.lerp(state.mouse, 1 - Math.exp(-dt * 3));
    const m = state.mouseLerp;
    ball.position.y = Math.sin(t * 1.3) * 0.06;
    rig.rotation.z = -m.x * 0.08;

    const height = rig.position.y + ball.position.y - PITCH_Y;
    shadow.position.x = rig.position.x; shadow.position.z = rig.position.z;
    shadow.scale.setScalar(rig.scale.x * (1.1 + height * 0.12));
    shadow.material.opacity = Math.max(0, 0.95 - height * 0.18) * state.lightsOn.v;

    tmp.copy(state.camBase);
    tmp.x += m.x * (compact ? 0.35 : 0.45);
    tmp.y += m.y * (compact ? 0.2 : 0.28) - p * (compact ? 0 : 1.0);
    tmp.z -= p * (compact ? 0 : 2.2);
    camera.position.lerp(tmp, 1 - Math.exp(-dt * 4));
    camera.lookAt(state.look.x, state.look.y - p * (compact ? 0 : 0.4), state.look.z);

    if (bigText) {
      bigText.position.x += ((state.mobile ? 0 : state.home.x) - m.x * 0.6 - bigText.position.x) * 0.05;
    }

    if (bLife.some((l) => l > 0)) {
      for (let i = 0; i < BURST; i++) {
        if (bLife[i] <= 0) continue;
        bVel[i * 3 + 1] -= 9.8 * dt * 0.6;
        bPos[i * 3] += bVel[i * 3] * dt;
        bPos[i * 3 + 1] += bVel[i * 3 + 1] * dt;
        bPos[i * 3 + 2] += bVel[i * 3 + 2] * dt;
        bVel[i * 3] *= 0.97; bVel[i * 3 + 2] *= 0.97;
        bLife[i] -= dt * 0.8;
      }
      bGeo.attributes.position.needsUpdate = true;
      bGeo.attributes.aLife.needsUpdate = true;
    }

    const on = state.lightsOn.v;
    ballMat.userData.uniforms.uTime.value = t;
    pitchMat.uniforms.uOn.value = on;
    pMat.uniforms.uTime.value = t;
    pMat.uniforms.uOn.value = on;

    composer.render(dt);
  }
  renderWhenVisible(container, renderer, loop);

  if (autoIntro) {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { intro(); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(container);
  }

  return {
    intro,
    setStyle,
    kick,
    setProgress(p) { state.progress = p; },
    get kicks() { return state.kicks; },
  };
}
