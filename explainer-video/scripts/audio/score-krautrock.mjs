// "krautrock": 1970s German krautrock (used by 《复盘》 — the same day on a
// loop, then one small change a day) — another set of sounds: the motorik
// beat (a dead-straight kick on every beat with a push on the "and" of 3,
// snare on 2 and 4, closed hats on every eighth, none of it ever changing),
// an eighth-note bass locked to the root, a droning organ, a pulsing
// analogue-synth sequence in sixteenths, and a fuzz guitar that lifts the
// big moments.
//
// Per scene, `energy` decides what plays:
//   0  the organ drone and the synth sequence alone
//   1  + the motorik beat and the bass
//   2  + open hats on the off-beats and a second, higher sequence
//   3  + the fuzz guitar's long notes, full band
// Between scenes: the bar before a scene with more energy, a snare build and
// a noise swell; before a breakdown, the swell alone.
import { CHORD_NOTES, SR, SAW, SQUARE, TABLE_SIZE, addMono, biquad, buffer, echo, hz, mix, noise, normalize } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

const kick = (vel = 1) => (t) => Math.sin(2 * Math.PI * (52 * t + 6 * (1 - Math.exp(-t * 35)))) * Math.exp(-t * 12) * vel;
const snare = (vel = 1) => {
  const bp = biquad();
  return (t) => (bp(noise(), "bp", 1800, 0.8) * Math.exp(-t * 18) + Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 25) * 0.6) * vel;
};
const hat = (open, vel = 1) => {
  const hp = biquad();
  return (t) => hp(noise(), "hp", 7500) * Math.exp(-t * (open ? 9 : 55)) * vel;
};
// the bass: a plucked square, lowpassed
const bass = (f, dur, vel = 1) => {
  let ph = 0;
  const lp = biquad();
  return (t) => {
    ph = (ph + f / SR) % 1;
    return lp(SQUARE[(ph * TABLE_SIZE) | 0], "lp", 300 + 900 * Math.exp(-t * 14)) * Math.min(1, t / 0.004) * Math.min(1, (dur - t) / 0.02) * vel;
  };
};
// organ: drawbar sines, a slow chorus
const organ = (freqs, dur, vel = 1) => (t) => {
  let s = 0;
  for (const f of freqs) for (const [h, g] of [[1, 1], [2, 0.6], [3, 0.35], [4, 0.2]]) s += Math.sin(2 * Math.PI * f * h * t * (1 + 0.0015 * Math.sin(2 * Math.PI * 5.5 * t))) * g;
  return (s / (freqs.length * 2)) * Math.min(1, t / 0.15) * Math.min(1, (dur - t) / 0.15) * vel;
};
// the sequence: a short resonant saw blip
const blip = (f, vel = 1, cut = 1800) => {
  let ph = 0;
  const lp = biquad();
  return (t) => {
    ph = (ph + f / SR) % 1;
    return lp(SAW[(ph * TABLE_SIZE) | 0], "lp", cut * (0.3 + 1.2 * Math.exp(-t * 18)), 4) * Math.exp(-t * 9) * vel;
  };
};
// the fuzz guitar: a saw pair, clipped hard, then softened
const fuzz = (f, dur, vel = 1) => {
  let a = 0, b = 0;
  const lp = biquad();
  return (t) => {
    const vib = 1 + 0.004 * Math.sin(2 * Math.PI * 5 * t) * Math.min(1, t / 0.3);
    a = (a + (f * vib) / SR) % 1; b = (b + (f * 1.006 * vib) / SR) % 1;
    const s = Math.tanh(4 * (SAW[(a * TABLE_SIZE) | 0] + SAW[(b * TABLE_SIZE) | 0]));
    return lp(s, "lp", 2600) * Math.min(1, t / 0.02) * Math.min(1, (dur - t) / 0.08) * vel;
  };
};
const swell = (dur, vel = 1) => {
  const hp = biquad();
  return (t) => hp(noise(), "hp", 4000) * (t / dur) ** 2 * vel;
};

export const scoreKrautrock = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const drums = buffer(len), low = buffer(len), keys = buffer(len), seq = buffer(len), gtr = buffer(len), fx = buffer(len), pad = buffer(len);
  const nBars = Math.round(songEnd / BAR_S);
  const E = BEAT_S / 2, X = BEAT_S / 4;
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
    let root = (notes[0] % 12) + 36; if (root > 43) root -= 12;
    const tones = [...new Set(notes.map((n) => n % 12))].map((p) => { let m = p; while (m < 60) m += 12; return m; }).sort((a, z) => a - z);
    // organ drone + sequence: always
    addMono(keys, t, BAR_S, organ(tones.map((m) => hz(m - 12)), BAR_S, 0.4), 0.45, 0.55);
    const pat = [0, 12, 7, 12, 0, 12, 10, 7];
    for (let i = 0; i < 16; i++) addMono(seq, t + i * X, X * 0.95, blip(hz(root + 24 + pat[i % 8]), 0.12, 1200 + 900 * Math.sin((b * 16 + i) / 9)), i % 2 ? 0.7 : 0.3, i % 2 ? 0.3 : 0.7);
    if (energy === 0 || bar.stop) {
      if (bar.stop) addMono(fx, t, BAR_S, swell(BAR_S, 0.06), 0.5, 0.5);
      return;
    }
    // motorik
    for (let i = 0; i < 4; i++) addMono(drums, t + i * BEAT_S, 0.3, kick(0.75), 0.5, 0.5);
    addMono(drums, t + 2.5 * BEAT_S, 0.3, kick(0.5), 0.5, 0.5);
    [1, 3].forEach((i) => addMono(drums, t + i * BEAT_S, 0.25, snare(0.42), 0.5, 0.5));
    for (let i = 0; i < 8; i++) addMono(drums, t + i * E, 0.06, hat(false, i % 2 ? 0.22 : 0.32), 0.6, 0.4);
    for (let i = 0; i < 8; i++) addMono(low, t + i * E, E * 0.85, bass(hz(root + (i === 7 ? 7 : 0)), E * 0.85, 0.8), 0.5, 0.5);
    if (energy >= 2) {
      for (let i = 0; i < 4; i++) addMono(drums, t + i * BEAT_S + E, 0.25, hat(true, 0.14), 0.4, 0.6);
      const hi = [7, 12, 15, 12, 19, 15, 12, 7];
      for (let i = 0; i < 16; i += 2) addMono(seq, t + i * X + X, X * 0.9, blip(hz(root + 36 + hi[(i / 2) % 8] - 12), 0.07, 2400), 0.25, 0.75);
    }
    if (energy >= 3) {
      // the fuzz guitar: long, rising notes, two bars to a phrase
      const g = tones.map((m) => m);
      const line = b % 2 === 0 ? [[0, 6, g[0]], [6, 2, g[1]]] : [[0, 4, g[2] ?? g[1]], [4, 4, (g[2] ?? g[1]) + 2]];
      line.forEach(([i, d, m]) => addMono(gtr, t + i * E, d * E * 0.97, fuzz(hz(m), d * E * 0.97, 0.09), 0.35, 0.65));
    }
    if (bar.build) {
      addMono(fx, t, BAR_S, swell(BAR_S, 0.08), 0.5, 0.5);
      for (let i = 0; i < 8; i++) addMono(drums, t + BAR_S / 2 + i * X, 0.12, snare(0.12 + 0.04 * i), 0.5, 0.5);
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.003 : 0.001), cutoffAt: () => 900, xfade: 0.25 });
  echo(seq, BEAT_S * 0.75 * 1000, 0.3);
  echo(gtr, 140, 0.2);

  const out = buffer(len);
  mix(out, drums, 1.0);
  mix(out, low, 0.32);
  mix(out, keys, 1.0);
  mix(out, seq, 1.2);
  mix(out, gtr, 1.0);
  mix(out, fx, 1);
  mix(out, pad, 1);
  for (const ch of out) {
    const a = biquad(), b2 = biquad();
    for (let i = 0; i < ch.length; i++) ch[i] += 1.3 * b2(a(ch[i], "hp", 2500), "hp", 2500);
  }
  for (let i = 0; i < out[0].length; i++) {
    out[0][i] = Math.tanh(out[0][i]);
    out[1][i] = Math.tanh(out[1][i]);
  }
  fadeTail(out, songEnd);
  normalize(out, -1);
  return out;
};
