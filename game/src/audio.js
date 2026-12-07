// Tiny WebAudio synth: clicks, meows, chimes and the dawn bells. No audio files.
let ac = null;
function ctx() {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  try {
    const a = ctx(), t0 = a.currentTime + delay;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(a.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  } catch (e) { /* audio is decoration */ }
}
export const sfx = {
  click() { tone(660, 0.08, 'triangle', 0.10); },
  pickup() { tone(880, 0.14, 'triangle', 0.14); tone(1320, 0.18, 'triangle', 0.12, null, 0.09); },
  meow() { tone(620, 0.34, 'sawtooth', 0.05, 940); tone(940, 0.22, 'sawtooth', 0.04, 520, 0.3); },
  creak() { tone(140, 0.4, 'sawtooth', 0.06, 90); },
  unlock() { tone(520, 0.1, 'square', 0.07); tone(780, 0.16, 'square', 0.07, null, 0.11); },
  clunk() { tone(180, 0.22, 'triangle', 0.2, 90); },
  denied() { tone(240, 0.18, 'triangle', 0.12, 190); },
  bells() {
    for (let i = 0; i < 6; i++) {
      tone(523.25, 1.6, 'sine', 0.22, null, i * 0.85);
      tone(1046.5, 1.1, 'sine', 0.09, null, i * 0.85);
      tone(1568, 0.7, 'sine', 0.04, null, i * 0.85);
    }
    [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(f, 3.4, 'triangle', 0.07, null, 5.2 + i * 0.12));
  },
};
