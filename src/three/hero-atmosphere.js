import * as THREE from 'three';
import { createRenderer, renderWhenVisible, onResize, isMobileGPU } from './utils.js';

/**
 * Camada atmosférica WebGL leve sobre a nova Hero cinematográfica:
 *  - partículas de luz de estádio e brasas neon volt que sobem no ar
 *  - feixe/brilho interativo sutil seguindo o cursor
 *  - zero peso extra (sem post-processing, render pausado fora da tela)
 */
export function createHeroAtmosphere(container, { interactionRoot = container, accent = '#07f468' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-atmo-canvas';
  container.appendChild(canvas);

  const renderer = createRenderer(canvas, { alpha: true, maxDpr: 1.5 });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const COUNT = isMobileGPU ? 220 : 620;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 3);
  const size = new Float32Array(COUNT);
  const seed = new Float32Array(COUNT);
  const tint = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 18;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    size[i] = Math.random() * 2.4 + 0.6;
    seed[i] = Math.random();
    tint[i] = Math.random() < 0.32 ? 1 : 0;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  geo.setAttribute('aTint', new THREE.BufferAttribute(tint, 1));

  const mouse = new THREE.Vector2(0, 0);
  const mouseLerp = new THREE.Vector2(0, 0);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPR: { value: renderer.getPixelRatio() },
      uAccent: { value: new THREE.Color(accent) },
      uMouse: { value: mouseLerp },
    },
    vertexShader: /* glsl */`
      attribute float aSize; attribute float aSeed; attribute float aTint;
      uniform float uTime; uniform float uPR; uniform vec2 uMouse;
      varying float vA; varying float vT;
      void main() {
        vec3 p = position;
        p.y = mod(p.y + 5.0 + uTime * (0.14 + aSeed * 0.28), 10.0) - 5.0;
        p.x += sin(uTime * 0.35 + aSeed * 6.283) * 0.45 + uMouse.x * (0.35 + aSeed * 0.6);
        p.y += uMouse.y * 0.25;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uPR * (10.0 / -mv.z);
        float edgeY = smoothstep(-5.0, -3.2, p.y) * (1.0 - smoothstep(3.2, 5.0, p.y));
        vA = edgeY * (0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (1.2 + aSeed * 2.0) + aSeed * 15.0)));
        vT = aTint;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uAccent;
      varying float vA; varying float vT;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        vec3 col = mix(vec3(0.95, 0.98, 1.0), uAccent, vT);
        gl_FragColor = vec4(col, a * vA * 0.7);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  scene.add(new THREE.Points(geo, mat));

  interactionRoot.addEventListener('pointermove', (e) => {
    const r = container.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  }, { passive: true });

  onResize(container, (w, h) => {
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });

  const clock = new THREE.Clock();
  renderWhenVisible(container, renderer, () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    mouseLerp.lerp(mouse, 1 - Math.exp(-dt * 3));
    mat.uniforms.uTime.value = clock.elapsedTime;
    renderer.render(scene, camera);
  });
}
