// Lightweight Web Audio sound effects with global mute toggle.
// No external audio files required — premium fintech feel synthesized on the fly.

const KEY = "bb_muted";

export function isMuted(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(KEY) === "1";
}

export function setMuted(v: boolean) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, v ? "1" : "0");
  window.dispatchEvent(new CustomEvent("bb:mute", { detail: v }));
}

let ctx: AudioContext | null = null;
function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (isMuted()) return null;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return null;
  if (!ctx) {
    const Ctor = (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  return ctx;
}

function tone(freq: number, dur = 0.12, type: OscillatorType = "sine", gain = 0.06, when = 0) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function sweep(f0: number, f1: number, dur = 0.25, type: OscillatorType = "sine", gain = 0.05) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

export const sfx = {
  click: () => tone(660, 0.05, "triangle", 0.03),
  coin: () => { tone(880, 0.08, "triangle", 0.05); tone(1320, 0.1, "triangle", 0.05, 0.06); },
  // Bee coin conversion success — three-note arpeggio
  convert: () => { [523, 784, 1175, 1568].forEach((f, i) => tone(f, 0.16, "triangle", 0.06, i * 0.07)); },
  chime: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "sine", 0.06, i * 0.08)); },
  xp: () => { tone(700, 0.07, "square", 0.035); tone(1050, 0.09, "square", 0.035, 0.06); },
  levelUp: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.14, "triangle", 0.07, i * 0.07)); },
  badge: () => { tone(880, 0.1, "sine", 0.06); tone(1320, 0.18, "sine", 0.06, 0.1); tone(1760, 0.22, "sine", 0.05, 0.18); },
  // Major milestone — fuller fanfare
  milestone: () => { [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, 0.18, "sine", 0.07, i * 0.08)); },
  // Game win/completion
  win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, "triangle", 0.06, i * 0.06)); tone(1568, 0.3, "sine", 0.05, 0.28); },
  // Negative event / loss
  loss: () => sweep(440, 110, 0.45, "sawtooth", 0.05),
  // Investment profit
  profit: () => { tone(660, 0.09, "sine", 0.05); tone(990, 0.13, "sine", 0.05, 0.08); tone(1320, 0.18, "sine", 0.05, 0.16); },
  // Health score deltas
  healthUp: () => { tone(587, 0.08, "sine", 0.05); tone(880, 0.12, "sine", 0.05, 0.07); },
  healthDown: () => { tone(440, 0.1, "sine", 0.05); tone(330, 0.16, "sine", 0.05, 0.08); },
  buzz: () => {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(180, c.currentTime);
    o.frequency.linearRampToValueAtTime(220, c.currentTime + 0.4);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.04, c.currentTime + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.45);
    o.connect(g).connect(c.destination);
    o.start(); o.stop(c.currentTime + 0.5);
  },
  reveal: () => { tone(440, 0.1, "sine", 0.05); tone(880, 0.15, "sine", 0.05, 0.08); },
};
