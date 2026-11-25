import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const isMobileGPU = matchMedia('(max-width: 760px)').matches;

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

/** Renderer padrão do projeto, com DPR limitado. */
export function createRenderer(canvas, { alpha = false, maxDpr = 1.75 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobileGPU, alpha, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobileGPU ? 1.5 : maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  return renderer;
}

/** Ambiente de reflexos procedural (sem HDR externo). */
export function applyRoomEnvironment(renderer, scene, intensity = 0.6) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = intensity;
  pmrem.dispose();
}

/** Composer com bloom. */
export function createComposer(renderer, scene, camera, { strength = 0.7, radius = 0.6, threshold = 0.82 } = {}) {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const size = renderer.getSize(new THREE.Vector2());
  const scale = isMobileGPU ? 0.5 : 1;
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x * scale, size.y * scale), strength, radius, threshold);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  return { composer, bloom };
}

/** Textura radial suave (glows, sombras, partículas). */
export function radialTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)', size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, inner);
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Liga/desliga o loop de render conforme visibilidade do elemento. */
export function renderWhenVisible(el, renderer, loop) {
  let visible = false;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    renderer.setAnimationLoop(visible && !document.hidden ? loop : null);
  }, { rootMargin: '100px' });
  io.observe(el);
  document.addEventListener('visibilitychange', () => {
    renderer.setAnimationLoop(visible && !document.hidden ? loop : null);
  });
  return () => io.disconnect();
}

/** Observa resize do container. */
export function onResize(el, fn) {
  const ro = new ResizeObserver(() => fn(el.clientWidth, el.clientHeight));
  ro.observe(el);
  return () => ro.disconnect();
}
