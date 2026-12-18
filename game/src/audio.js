// Synthesized WebAudio workshop sounds: card snap, wrench clang, spark zap,
// combo rev, victory horn. No audio files, mutable with M or the speaker plate.
let ctx = null;
let muted = false;

export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }

function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  const ac = ensure(); if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.12, delay = 0, freq = 1800) {
  const ac = ensure(); if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  draw: () => noise(0.09, 0.07, 0, 2600),
  play: () => { noise(0.07, 0.14, 0, 900); tone(180, 0.09, 'triangle', 0.14, 90); },
  hit: (big) => { tone(big ? 90 : 130, 0.22, 'sawtooth', 0.18, 45); noise(0.16, 0.16, 0, 500); },
  armour: () => { tone(1240, 0.16, 'square', 0.05); tone(1860, 0.12, 'square', 0.04, null, 0.03); },
  heal: () => { tone(523, 0.14, 'sine', 0.12); tone(784, 0.18, 'sine', 0.12, null, 0.09); },
  combo: () => { tone(110, 0.5, 'sawtooth', 0.13, 440); noise(0.4, 0.08, 0.05, 700); },
  zap: () => tone(2400, 0.13, 'sawtooth', 0.07, 300),
  click: () => tone(660, 0.06, 'triangle', 0.1),
  rev: () => { tone(82, 0.42, 'sawtooth', 0.11, 330); tone(164, 0.42, 'square', 0.04, 660); },
  denied: () => tone(160, 0.16, 'square', 0.09, 110),
  win: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.34, 'triangle', 0.16, null, i * 0.13)),
  lose: () => [330, 262, 196, 147].forEach((f, i) => tone(f, 0.36, 'triangle', 0.15, null, i * 0.16)),
};
