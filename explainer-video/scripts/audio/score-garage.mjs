// "garage": a UK-garage 2-step score (used by 《圈子》 — five people, and
// you their average; everyone falling into step) — another set of sounds: a
// swung shuffle, a skippy 2-step kick that leaves beat 3 empty, a rimshot on
// 2 and 4, a warm sub following the kick, short organ stabs, an electric
// piano — and chopped "oh" vocal stabs and a shaker when it peaks.
//
// Per scene, `energy` decides what plays:
//   0  the electric piano alone
//   1  + the sub, swung hats
//   2  + the 2-step kick, the rimshot, organ stabs
//   3  + the vocal chops, a 16th shaker, the sub doubled an octave up
// Between scenes: the bar before a scene with more energy, a rising filtered
// noise and a rimshot roll; the bar before a breakdown, a reverse swell.
import { CHORD_NOTES, SR, addMono, biquad, buffer, echo, hz, mix, noise, normalize, pianoNote, rand } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

const SWING = 0.17; // how late the off 16ths land, as a share of a 16th
const kick = (vel = 1) => (t) => Math.sin(2 * Math.PI * (50 * t + 9 * (1 - Math.exp(-t * 35)))) * Math.exp(-t * 9) * Math.min(1, t / 0.002) * vel;
const rim = (vel = 1) => {
  const bp = biquad();
  return (t) => (Math.sin(2 * Math.PI * 1900 * t) * Math.exp(-t * 70) * 0.6 + bp(noise(), "bp", 3200, 1.5) * Math.exp(-t * 30)) * vel;
};
const hat = (vel = 1) => {
  const hp = biquad();
  return (t) => hp(noise(), "hp", 8000) * Math.exp(-t * 60) * vel;
};
const shaker = (vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 6000, 1) * Math.min(1, t / 0.01) * Math.exp(-t * 40) * vel;
};
const sub = (f, dur, vel = 1, f0 = f) => {
  let ph = 0;
  return (t) => {
    const g = f0 + (f - f0) * Math.min(1, t / 0.05);
    ph = (ph + g / SR) % 1;
    return (Math.sin(2 * Math.PI * ph) + 0.15 * Math.sin(4 * Math.PI * ph)) * Math.min(1, t / 0.006) * Math.min(1, (dur - t) / 0.03) * vel;
  };
};
// organ stab: square-ish sines through a lowpass, short
const organ = (freqs, dur, vel = 1) => {
  const lp = biquad();
  return (t) => {
    let s = 0;
    freqs.forEach((f) => { s += Math.sin(2 * Math.PI * f * t) + 0.45 * Math.sin(4 * Math.PI * f * t) + 0.3 * Math.sin(6 * Math.PI * f * t); });
    return lp(s / freqs.length, "lp", 2600) * Math.min(1, t / 0.004) * Math.exp(-t * 10) * Math.min(1, (dur - t) / 0.02) * vel;
  };
};
// a vocal "oh": a buzzy saw through two formants
const vox = (f, dur, vel = 1) => {
  const b1 = biquad(), b2 = biquad();
  let ph = rand();
  return (t) => {
    ph = (ph + (f * (1 + 0.006 * Math.sin(2 * Math.PI * 5.5 * t))) / SR) % 1;
    const s = 2 * ph - 1;
    return (b1(s, "bp", 600, 4) + 0.7 * b2(s, "bp", 1050, 5)) * Math.min(1, t / 0.01) * Math.min(1, (dur - t) / 0.03) * vel;
  };
};
const riser = (dur, vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 400 + 5000 * (t / dur) ** 2, 1.5) * (t / dur) * vel;
};

export const scoreGarage = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const drums = buffer(len), bass = buffer(len), keys = buffer(len), org = buffer(len), vx = buffer(len), fx = buffer(len), pad = buffer(len);
  const nBars = Math.round(songEnd / BAR_S);
  const S = BEAT_S / 4;
  const at16 = (t, i) => t + i * S + (i % 2 ? SWING * S : 0);
  const bars = Array.from({ length: nBars }, (_, b) => {
    const t = b * BAR_S;
    const k = sceneAt(t + 1e-4);
    const s = scenes[k], next = scenes[k + 1];
    const last = t + BAR_S >= s.end - 1e-4;
    return { t, chord: chordAt(t + 1e-4), energy: s.energy, build: last && next && next.energy > s.energy && next.energy >= 2, stop: last && next && next.energy === 0 && s.energy > 0 };
  });

  bars.forEach((bar, b) => {
    const { t, energy, chord } = bar;
    const notes = CHORD_NOTES[chord];
    let root = notes[0] % 12 + 36; if (root < 38) root += 12;
    const tones = [...new Set(notes.map((n) => n % 12))].map((p) => { let m = p; while (m < 60) m += 12; return m; }).sort((a, z) => a - z);
    // electric piano: chord on 1, a softer one on the "and" of 2
    if (energy <= 1) {
      tones.forEach((m, i) => pianoNote(keys, t + i * 0.01, m, 0.09, 0.4 + 0.1 * i));
      tones.forEach((m, i) => pianoNote(keys, at16(t, 6) + i * 0.01, m + (i === 0 ? 12 : 0), 0.05, 0.5));
    }
    if (bar.stop) { addMono(fx, t, BAR_S, riser(BAR_S, 0.12), 0.5, 0.5); return; }
    if (energy >= 1) {
      [2, 6, 10, 14].forEach((i) => addMono(drums, at16(t, i), 0.08, hat(0.35), 0.4, 0.6));
      const R = hz(root - 12);
      [[0, 5], [7, 3], [10, 5]].forEach(([i, d], j) => addMono(bass, at16(t, i), d * S, sub(j === 1 ? hz(root - 5) : R, d * S, 0.8, j === 1 ? R : j ? hz(root - 5) : R)));
    }
    if (energy >= 2) {
      [0, 7, 10].forEach((i) => addMono(drums, at16(t, i), 0.4, kick(i ? 0.6 : 0.8), 0.5, 0.5));
      [4, 12].forEach((i) => addMono(drums, at16(t, i), 0.2, rim(0.35), 0.5, 0.5));
      if (b % 2 === 1) addMono(drums, at16(t, 15), 0.2, rim(0.18), 0.6, 0.4);
      [3, 11].forEach((i) => addMono(org, at16(t, i), S * 1.5, organ(tones.map((m) => hz(m)), S * 1.5, 0.25), 0.45, 0.55));
    }
    if (energy >= 3) {
      for (let i = 0; i < 16; i++) addMono(drums, at16(t, i), 0.06, shaker(i % 4 === 2 ? 0.3 : 0.18), 0.6, 0.4);
      [[6, 2, tones[1] ?? tones[0]], [14, 2, tones[0]], [9, 1, tones[2] ?? tones[0]]].forEach(([i, d, m]) => addMono(vx, at16(t, i), d * S, vox(hz(m), d * S, 0.16), 0.5, 0.5));
      [[0, 3], [10, 3]].forEach(([i, d]) => addMono(bass, at16(t, i), d * S, sub(hz(root), d * S, 0.25)));
    }
    if (bar.build) {
      addMono(fx, t, BAR_S, riser(BAR_S, 0.15), 0.5, 0.5);
      for (let i = 8; i < 16; i++) addMono(drums, at16(t, i), 0.15, rim(0.1 + 0.03 * (i - 8)), 0.5, 0.5);
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.004 : 0.0018), cutoffAt: () => 1000, xfade: 0.2 });
  echo(org, BEAT_S * 0.75 * 1000, 0.25);
  echo(vx, BEAT_S * 0.5 * 1000, 0.3);
  echo(keys, BEAT_S * 0.75 * 1000, 0.2);

  const out = buffer(len);
  mix(out, drums, 1.0);
  mix(out, bass, 0.085);
  mix(out, keys, 1.6);
  mix(out, org, 2.0);
  mix(out, vx, 1.6);
  mix(out, fx, 1);
  mix(out, pad, 1);
  // a little air on top
  [0, 1].forEach((ch) => {
    const h1 = biquad(), h2 = biquad();
    const src = out[ch];
    for (let i = 0; i < src.length; i++) src[i] += h2(h1(src[i], "hp", 2400), "hp", 2400) * 0.5;
  });
  for (let i = 0; i < out[0].length; i++) {
    out[0][i] = Math.tanh(out[0][i]);
    out[1][i] = Math.tanh(out[1][i]);
  }
  fadeTail(out, songEnd);
  normalize(out, -1);
  return out;
};
