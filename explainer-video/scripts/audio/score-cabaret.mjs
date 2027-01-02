// "cabaret": a dark Weimar-style cabaret (used by 《羡慕》 — someone else's
// stage, and the bill behind it) — another set of sounds: an oom-pah tuba on
// 1 and 3 (root, then the fifth), a slightly out-of-tune upright piano
// answering with the chord on 2 and 4, brushes swishing on every beat with a
// rim click on the backbeat, a clarinet singing the tune in the harmonic
// minor, a muted (harmon) trumpet answering it, and a glockenspiel twinkle
// for the stage lights.
//
// Per scene, `energy` decides what plays:
//   0  the piano alone, the chord held
//   1  + the tuba and the brushes
//   2  + the clarinet's tune
//   3  + the muted trumpet's answers and the glockenspiel, full band
// Between scenes: the bar before a scene with more energy, a brush roll and a
// cymbal swell; before a breakdown, a swell alone.
import { CHORD_NOTES, SR, SAW, TABLE_SIZE, addMono, biquad, buffer, echo, hz, mix, noise, normalize } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

// the tuba: a soft-attacked, lowpassed saw with a breathy start
const tuba = (f, dur, vel = 1) => {
  let ph = 0;
  const lp = biquad();
  return (t) => {
    ph = (ph + f / SR) % 1;
    const s = SAW[(ph * TABLE_SIZE) | 0];
    return lp(s, "lp", 300 + 500 * Math.exp(-t * 10)) * Math.min(1, t / 0.025) * Math.min(1, (dur - t) / 0.04) * Math.exp(-t * 1.5) * vel;
  };
};
// the honky upright: each note a pair of slightly detuned strings
const piano = (freqs, dur, vel = 1) => (t) => {
  let s = 0;
  for (const f of freqs) for (const d of [0.997, 1.004]) for (let h = 1; h <= 4; h++) s += Math.sin(2 * Math.PI * f * d * h * t) * Math.exp(-t * (2.5 + h * 1.4)) / h ** 1.5;
  return (s / (freqs.length * 2)) * Math.min(1, t / 0.003) * Math.min(1, (dur - t) / 0.03) * vel;
};
// brushes: a short swish, and the rim click
const swish = (vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 3500 + 2500 * t * 8, 0.8) * Math.sin(Math.PI * Math.min(1, t / 0.22)) * vel;
};
const rim = (vel = 1) => {
  const bp = biquad();
  return (t) => (bp(noise(), "bp", 2000, 3) * 0.6 + Math.sin(2 * Math.PI * 1700 * t) * 0.5) * Math.exp(-t * 60) * vel;
};
const softKick = (vel = 1) => (t) => Math.sin(2 * Math.PI * (60 * t + 4 * (1 - Math.exp(-t * 25)))) * Math.exp(-t * 14) * vel;
// clarinet: odd harmonics, a slow vibrato, a little breath
const clarinet = (f, dur, vel = 1) => {
  let ph = 0;
  const bp = biquad();
  return (t) => {
    const vib = 1 + 0.004 * Math.sin(2 * Math.PI * 5 * t) * Math.min(1, t / 0.25);
    ph = (ph + (f * vib) / SR) % 1;
    const a = 2 * Math.PI * ph;
    const s = Math.sin(a) + 0.4 * Math.sin(3 * a) + 0.18 * Math.sin(5 * a) + 0.08 * Math.sin(7 * a);
    return (s * 0.8 + bp(noise(), "bp", f * 3, 3) * 0.15) * Math.min(1, t / 0.04) * Math.min(1, (dur - t) / 0.05) * vel;
  };
};
// muted trumpet: a saw through a narrow nasal band (the harmon mute)
const muted = (f, dur, vel = 1) => {
  let ph = 0;
  const bp = biquad(), bp2 = biquad();
  return (t) => {
    const vib = 1 + 0.005 * Math.sin(2 * Math.PI * 6 * t) * Math.min(1, t / 0.2);
    ph = (ph + (f * vib) / SR) % 1;
    const s = SAW[(ph * TABLE_SIZE) | 0];
    return (bp(s, "bp", 1500, 2.5) + 0.5 * bp2(s, "bp", 2800, 3)) * Math.min(1, t / 0.02) * Math.min(1, (dur - t) / 0.04) * vel;
  };
};
const glock = (f, vel = 1) => (t) => (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 8)) * Math.exp(-t * 3.5) * Math.min(1, t / 0.002) * vel;
const swell = (dur, vel = 1) => {
  const hp = biquad();
  return (t) => hp(noise(), "hp", 5000) * (t / dur) ** 2 * vel;
};

export const scoreCabaret = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const drums = buffer(len), low = buffer(len), keys = buffer(len), winds = buffer(len), fx = buffer(len), pad = buffer(len);
  const nBars = Math.round(songEnd / BAR_S);
  const E = BEAT_S / 2;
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
    const fr = tones.map((m) => hz(m));
    if (energy === 0 || bar.stop) {
      addMono(keys, t, BAR_S, piano(fr.map((f) => f / 2), BAR_S, 0.5), 0.5, 0.5);
      if (bar.stop) addMono(fx, t, BAR_S, swell(BAR_S, 0.08), 0.5, 0.5);
      return;
    }
    // oom (tuba) – pah (piano)
    [0, 2].forEach((i) => addMono(low, t + i * BEAT_S, BEAT_S * 0.85, tuba(hz(root + (i ? 7 : 0)), BEAT_S * 0.85, 1), 0.5, 0.5));
    [1, 3].forEach((i) => addMono(keys, t + i * BEAT_S, BEAT_S * 0.6, piano(fr, BEAT_S * 0.6, 0.55), 0.42, 0.58));
    if (b % 2) addMono(keys, t + 3.5 * BEAT_S, E * 0.8, piano(fr.map((f) => f * 2), E * 0.8, 0.25), 0.4, 0.6);
    for (let i = 0; i < 4; i++) addMono(drums, t + i * BEAT_S, 0.24, swish(0.26), 0.55, 0.45);
    [1, 3].forEach((i) => addMono(drums, t + i * BEAT_S, 0.1, rim(0.4), 0.45, 0.55));
    [0, 2].forEach((i) => addMono(drums, t + i * BEAT_S, 0.25, softKick(0.4), 0.5, 0.5));
    if (energy >= 2) {
      // the clarinet: a two-bar phrase over the chord, the harmonic-minor lean
      const tn = tones.map((m) => m + 12);
      const line = b % 2 === 0
        ? [[0, 3, tn[2] ?? tn[1]], [3, 1, tn[1]], [4, 2, tn[0]], [6, 1, tn[0] - 1], [7, 1, tn[0]]]
        : [[0, 2, tn[1]], [2, 2, (tn[2] ?? tn[1]) + 1], [4, 4, tn[2] ?? tn[1]]];
      line.forEach(([i, d, m]) => addMono(winds, t + i * E, d * E * 0.95, clarinet(hz(m), d * E * 0.95, 0.13), 0.42, 0.58));
    }
    if (energy >= 3) {
      // the muted trumpet answers in the gaps, a third below the tune
      const ans = b % 2 === 0 ? [[5, 1, tones[0] + 7], [6, 2, tones[1] + 7]] : [[6, 1, tones[0] + 12], [7, 1, tones[1]]];
      ans.forEach(([i, d, m]) => addMono(winds, t + i * E, d * E * 0.9, muted(hz(m), d * E * 0.9, 0.16), 0.62, 0.38));
      [1, 5].forEach((i, j) => addMono(fx, t + i * E, 1.5, glock(hz(tones[(b + j) % tones.length] + 24), 0.07), j ? 0.3 : 0.7, j ? 0.7 : 0.3));
    }
    if (bar.build) {
      addMono(fx, t, BAR_S, swell(BAR_S, 0.12), 0.5, 0.5);
      for (let i = 0; i < 8; i++) addMono(drums, t + BAR_S / 2 + i * (E / 2), 0.12, rim(0.1 + 0.04 * i), 0.5, 0.5);
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.003 : 0.0012), cutoffAt: () => 900, xfade: 0.25 });
  echo(winds, BEAT_S * 0.75 * 1000, 0.16);
  echo(keys, 90, 0.12); // a small room

  const out = buffer(len);
  mix(out, drums, 1.0);
  mix(out, low, 0.5);
  mix(out, keys, 1.2);
  mix(out, winds, 1.3);
  mix(out, fx, 1);
  mix(out, pad, 1);
  for (let i = 0; i < out[0].length; i++) {
    out[0][i] = Math.tanh(out[0][i]);
    out[1][i] = Math.tanh(out[1][i]);
  }
  fadeTail(out, songEnd);
  normalize(out, -1);
  return out;
};
