// "synthwave" (style sample C · 霓虹故障): retro electronic. Four-on-the-floor
// kick, gated-reverb snare on 2 and 4, octave-pumping saw bass, a detuned saw
// pad, a 16th-note arpeggio, and a bit-crushed glitch stutter + zap on every
// keyword. 100 BPM, A minor (Am F C G).
import { SR, SAW, TABLE_SIZE, addMono, buffer, echo, hz, noise, normalize, biquad } from "./lib.mjs";

const PROG = [[45, [57, 60, 64]], [41, [57, 60, 65]], [48, [55, 60, 64]], [43, [55, 59, 62]]];
const saw = (ph) => SAW[Math.floor((ph % 1) * TABLE_SIZE)];

const kick = (out, t0, g) => addMono(out, t0, 0.4, (t) => g * Math.exp(-t * 7) * Math.sin(2 * Math.PI * (48 * t + 110 * (1 - Math.exp(-t * 35)) / 35)));
const snare = (out, t0, g) => {
  const bp = biquad();
  addMono(out, t0, 0.42, (t) => g * (t < 0.32 ? 1 : Math.exp(-(t - 0.32) * 80)) * (0.25 + 0.75 * Math.exp(-t * 14)) * (bp(noise(), "bp", 1800, 0.6) + 0.4 * Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 30)));
};
const hat = (out, t0, g) => { const hp = biquad(); addMono(out, t0, 0.05, (t) => hp(noise(), "hp", 8000) * Math.exp(-t * 90) * g, 0.8, 1); };

const voice = (out, t0, dur, midi, g, cut, pan = 0.5, det = 0) => {
  const lp = biquad();
  let a = 0, b = 0;
  const f = hz(midi);
  addMono(out, t0, dur, (t) => {
    a += (f * (1 + det)) / SR; b += (f * (1 - det)) / SR;
    const env = Math.min(1, t / 0.005) * (t > dur - 0.03 ? Math.max(0, (dur - t) / 0.03) : 1);
    return g * env * lp(saw(a) + saw(b), "lp", cut(t), 1.4);
  }, 1 - pan, pan);
};

// bit-crushed stutter of a chord stab + a falling zap
const glitch = (out, t0, g, B) => {
  for (let k = 0; k < 4; k++) addMono(out, t0 + k * B / 8, B / 16, (t) => {
    const raw = Math.sin(2 * Math.PI * 440 * (k % 2 ? 1.5 : 1) * t) + noise() * 0.4;
    return g * Math.round(raw * 4) / 4 * (1 - k * 0.2);
  }, k % 2 ? 0.4 : 1, k % 2 ? 1 : 0.4);
  addMono(out, t0, 0.35, (t) => g * 0.7 * Math.exp(-t * 9) * Math.sin(2 * Math.PI * (2400 * t - 2000 * t * t * 2)));
};

export const scoreSynthwave = (tl) => {
  const B = tl.beatS, endS = tl.total / 30, out = buffer(endS + 1);
  const body = tl.endAt / 30, first = tl.lines[0].start / 30;
  const bars = Math.ceil(endS / (4 * B));
  const pad = buffer(endS + 1), arp = buffer(endS + 1), bass = buffer(endS + 1);
  for (let bar = 0; bar < bars; bar++) {
    const t0 = bar * 4 * B;
    const [root, chord] = PROG[bar % 4];
    const outro = t0 >= body - 0.01;
    chord.forEach((m, i) => voice(pad, t0, 4 * B, m, 0.05, (t) => 900 + 1400 * Math.min(1, t / (4 * B)), 0.25 + i * 0.25, 0.004));
    if (outro) { if (t0 < body + 0.01) voice(bass, t0, 4 * B, root - 12, 0.3, () => 300); continue; }
    if (t0 >= first - 0.01) {
      for (let s = 0; s < 8; s++) voice(bass, t0 + s * B / 2, B / 2 * 0.9, root + (s % 2 ? 0 : -12) - 12 + 12, 0.18, (t) => 300 + 1800 * Math.exp(-t * 14));
      for (let b = 0; b < 4; b++) kick(out, t0 + b * B, 0.5);
      for (const b of [1, 3]) snare(out, t0 + b * B, 0.42);
      for (let s = 0; s < 8; s++) hat(out, t0 + s * B / 2 + B / 4, 0.3);
    }
    const notes = [...chord, chord[0] + 12];
    for (let s = 0; s < 16; s++) voice(arp, t0 + s * B / 4, B / 4 * 0.6, notes[s % 4] + 12, t0 >= first ? 0.09 : 0.05, (t) => 1200 + 2600 * Math.exp(-t * 20), s % 2 ? 0.3 : 0.7);
  }
  // side-chain the pad and bass under the kick
  for (let i = 0; i < pad[0].length; i++) {
    const t = i / SR;
    const ph = (t % B) / B;
    const duck = t >= first && t < body ? 0.35 + 0.65 * Math.min(1, ph * 4) : 1;
    for (const c of [0, 1]) out[c][i] += (pad[c][i] * 1.0 + bass[c][i]) * duck + arp[c][i];
  }
  for (const l of tl.lines) for (const h of l.hits) glitch(out, h / 30, 0.18, B);
  echo(out, B * 750, 0.22);
  const s = Math.round((endS - 2) * SR);
  for (let i = s; i < out[0].length; i++) { const g = Math.max(0, 1 - (i - s) / (2 * SR)); out[0][i] *= g; out[1][i] *= g; }
  normalize(out, -1);
  return out;
};
