/**
 * Efeito sonoro de chute na bola sintetizado via Web Audio API — sem áudio ambiente de fundo.
 * Ligado por padrão; o AudioContext só é ativado quando o usuário interage com a página.
 */
let ctx = null;
let master = null;
let enabled = true;
const listeners = new Set();

function noiseBuffer(seconds = 0.12) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function ensure() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = enabled ? 0.65 : 0;
  master.connect(ctx.destination);
}

export function toggleSound(force) {
  ensure();
  enabled = typeof force === 'boolean' ? force : !enabled;
  if (ctx?.state === 'suspended' && enabled) ctx.resume().catch(() => {});
  if (master && ctx) {
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(enabled ? 0.65 : 0, t, 0.05);
  }
  listeners.forEach((fn) => fn(enabled));
  return enabled;
}

export const isSoundOn = () => enabled;
export const onSoundChange = (fn) => { listeners.add(fn); fn(enabled); };

/** Chute na bola: impacto grave + estalo seco de couro. */
export function sfxKick(power = 1) {
  if (!enabled) return;
  ensure();
  if (!ctx || !master) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(155, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
  g.gain.setValueAtTime(0.95 * power, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + 0.3);

  const n = ctx.createBufferSource();
  n.buffer = noiseBuffer(0.09);
  const hp = ctx.createBiquadFilter();
  hp.type = 'bandpass'; hp.frequency.value = 1800; hp.Q.value = 0.8;
  const ng = ctx.createGain();
  ng.gain.setValueAtTime(0.45 * power, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
  n.connect(hp).connect(ng).connect(master);
  n.start(t);
}

/** Mantidos como no-op para manter o som limpo (apenas chute na bola). */
export function sfxTick() {}
export function sfxWhistle() {}
