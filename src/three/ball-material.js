import * as THREE from 'three';

/**
 * Material de bola de futebol 100% procedural.
 * Os 32 painéis (12 pentágonos + 20 hexágonos) saem de um Voronoi esférico
 * ponderado sobre os vértices do icosaedro e do dodecaedro — exatamente a
 * geometria de um icosaedro truncado, sem nenhuma textura.
 */
const PHI = (1 + Math.sqrt(5)) / 2;

function panelCenters() {
  const v = [];
  // 12 vértices do icosaedro → pentágonos
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    v.push([0, a, b * PHI], [a, b * PHI, 0], [b * PHI, 0, a]);
  }
  // 20 vértices do dodecaedro → hexágonos
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) v.push([a, b, c]);
  const ip = 1 / PHI;
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    v.push([0, a * ip, b * PHI], [a * ip, b * PHI, 0], [b * PHI, 0, a * ip]);
  }
  return v.map(([x, y, z]) => new THREE.Vector3(x, y, z).normalize());
}

export function createBallMaterial({ accent = '#07f468' } = {}) {
  const centers = panelCenters();
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.38,
    metalness: 0.0,
    clearcoat: 1,
    clearcoatRoughness: 0.25,
    sheen: 0.3,
  });

  const uniforms = {
    uCenters: { value: centers },
    uAccent: { value: new THREE.Color(accent) },
    uGlow: { value: 1.0 },
    uTime: { value: 0 },
  };
  mat.userData.uniforms = uniforms;

  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObjN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjN = normalize(position);');

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vObjN;
        uniform vec3 uCenters[32];
        uniform vec3 uAccent;
        uniform float uGlow;
        uniform float uTime;
        float gSeam; float gRing; float gPent;
      `)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 n = normalize(vObjN);
          float d1 = 10.0, d2 = 10.0; int idx = 0;
          for (int i = 0; i < 32; i++) {
            float a = acos(clamp(dot(n, uCenters[i]), -1.0, 1.0));
            if (i < 12) a *= 1.269; // pentágonos menores (proporção real)
            if (a < d1) { d2 = d1; d1 = a; idx = i; } else if (a < d2) { d2 = a; }
          }
          float edge = d2 - d1;
          gSeam = 1.0 - smoothstep(0.006, 0.02, edge);
          gPent = idx < 12 ? 1.0 : 0.0;
          // anel neon dentro dos pentágonos + traço diagonal nos hexágonos
          gRing = gPent * smoothstep(0.035, 0.045, edge) * (1.0 - smoothstep(0.065, 0.075, edge));
          vec3 white = vec3(0.8, 0.81, 0.81);
          vec3 black = vec3(0.025, 0.028, 0.03);
          vec3 base = mix(white, black, gPent);
          base = mix(base, uAccent, gRing);
          base *= 1.0 - gSeam * 0.75;
          diffuseColor.rgb = base;
        }
      `)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.9, gSeam);
      `)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float pulse = 0.75 + 0.25 * sin(uTime * 2.0);
        totalEmissiveRadiance += uAccent * gRing * 2.2 * uGlow * pulse;
      `);
  };
  return mat;
}
