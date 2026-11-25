/**
 * Áudio ambiente 100% sintetizado (Web Audio API) — zero arquivos.
 *  - Torcida: ruído rosa filtrado + modulação lenta + "ondas" de empolgação
 *  - Chute: thump grave com ataque de ruído
 *  - Tick: blip curto para hovers/seleções
 * Desligado por padrão; só inicia após gesto do usuário.
 */
let ctx = null;
let master = null;
let crowdGain = null;
let enabled = false;
const listeners = new Set();

function noiseBuffer(seconds = 4) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    // ruído rosa (Paul Kellet, versão econômica)
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18;
    }
  }
  return buf;
}

function buildCrowd() {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(6);
  src.loop = true;

  const band = ctx.createBiquadFilter();
  band.type = 'bandpass'; band.frequency.value = 700; band.Q.value = 0.6;
  const low = ctx.createBiquadFilter();
  low.type = 'lowshelf'; low.frequency.value = 220; low.gain.value = 6;

  // "Respiração" da torcida
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = 0.11; lfoGain.gain.value = 0.12;
  crowdGain = ctx.createGain();
  crowdGain.gain.value = 0.0;
  lfo.connect(lfoGain).connect(crowdGain.gain);

  src.connect(band).connect(low).connect(crowdGain).connect(master);
  src.start(); lfo.start();

  // Ondas aleatórias de empolgação
  const swell = () => {
    if (!ctx) return;
    if (enabled) {
      const t = ctx.currentTime;
      const peak = 0.55 + Math.random() * 0.35;
      crowdGain.gain.cancelScheduledValues(t);
      crowdGain.gain.setTargetAtTime(peak, t, 0.6);
      crowdGain.gain.setTargetAtTime(0.32, t + 1.6 + Math.random() * 1.5, 1.2);
      band.frequency.setTargetAtTime(900 + Math.random() * 300, t, 0.8);
      band.frequency.setTargetAtTime(700, t + 2.5, 1.5);
    }
    setTimeout(swell, 6000 + Math.random() * 9000);
  };
  setTimeout(swell, 4000);
}

function ensure() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0.0;
  master.connect(ctx.destination);
  buildCrowd();
}

export function toggleSound(force) {
  ensure();
  enabled = typeof force === 'boolean' ? force : !enabled;
  if (ctx.state === 'suspended') ctx.resume();
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setTargetAtTime(enabled ? 0.55 : 0, t, 0.4);
  crowdGain.gain.setTargetAtTime(enabled ? 0.32 : 0, t, 0.8);
  listeners.forEach((fn) => fn(enabled));
  try { localStorage.setItem('fc-sound', enabled ? '1' : '0'); } catch {}
  return enabled;
}

export const isSoundOn = () => enabled;
export const onSoundChange = (fn) => listeners.add(fn);

/** Chute: grave descendente + estalo. */
export function sfxKick(power = 1) {
  if (!enabled || !ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
  g.gain.setValueAtTime(0.9 * power, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + 0.3);

  const n = ctx.createBufferSource();
  n.buffer = noiseBuffer(0.1);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass'; hp.frequency.value = 2000;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.5 * power, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  n.connect(hp).connect(ng).connect(master);
  n.start(t);

  // torcida reage
  crowdGain.gain.setTargetAtTime(0.8, t + 0.15, 0.25);
  crowdGain.gain.setTargetAtTime(0.32, t + 1.4, 1);
}

/** Blip curto para UI. */
export function sfxTick(freq = 1400) {
  if (!enabled || !ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.06, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + 0.08);
}

/** Apito do árbitro (para momentos especiais). */
export function sfxWhistle() {
  if (!enabled || !ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const trem = ctx.createOscillator();
  const tremG = ctx.createGain();
  const g = ctx.createGain();
  o.type = 'square'; o.frequency.value = 2900;
  trem.frequency.value = 28; tremG.gain.value = 180;
  trem.connect(tremG).connect(o.frequency);
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2900; bp.Q.value = 4;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.08, t + 0.03);
  g.gain.setValueAtTime(0.08, t + 0.45);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
  o.connect(bp).connect(g).connect(master);
  o.start(t); trem.start(t); o.stop(t + 0.65); trem.stop(t + 0.65);
}
