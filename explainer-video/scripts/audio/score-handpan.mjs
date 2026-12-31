// "handpan": a handpan (hang drum) alone in a quiet room (used by 《独处》 —
// time spent with yourself) — another set of sounds: soft, ringing steel
// notes in D Kurd (D3 · A3 B♭3 C4 D4 E4 F4 G4 A4 C5), each one a fundamental
// with its tuned octave and fifth above and a slow shimmer between them; the
// low "ding" in the middle like a slow heartbeat; a muted palm tap on the
// shell; a breath of air; and a long room reverb. Sparse on purpose: a lot of
// silence between notes.
//
// Per scene, `energy` decides what plays:
//   0  a single note now and then, far apart
//   1  + the low ding on the downbeat
//   2  + a slow rolling figure and the shell taps
//   3  + high notes answering from the top of the scale
// Before a scene with more energy, one soft air swell; that's all.
import { CHORD_NOTES, SR, addMono, biquad, buffer, echo, hz, mix, noise, normalize, rand, reseed } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

const KURD = [50, 57, 58, 60, 62, 64, 65, 67, 69, 72]; // D3 A3 Bb3 C4 D4 E4 F4 G4 A4 C5
const DING = 50;

// one handpan note: three tuned partials, soft mallet-less attack, long ring
const pan = (f, vel = 1, ring = 3.2) => (t) => {
  const att = Math.min(1, t / 0.006);
  const a = Math.sin(2 * Math.PI * f * t) * Math.exp(-t / ring);
  const b = Math.sin(2 * Math.PI * 2 * f * t + 0.3) * Math.exp(-t / (ring * 0.55)) * 0.45 * (1 + 0.25 * Math.sin(2 * Math.PI * 1.3 * t));
  const c = Math.sin(2 * Math.PI * 3.0 * f * t) * Math.exp(-t / (ring * 0.3)) * 0.22;
  const d = Math.sin(2 * Math.PI * 5.95 * f * t) * Math.exp(-t * 2.5) * 0.14 + Math.sin(2 * Math.PI * 8.1 * f * t) * Math.exp(-t * 5) * 0.08;
  const thump = Math.sin(2 * Math.PI * f * 0.5 * t) * Math.exp(-t * 30) * 0.3;
  return (a + b + c + d + thump) * att * vel;
};
// the palm on the shell: a short dull knock
const tap = (vel = 1) => {
  const bp = biquad();
  const hp = biquad();
  return (t) => (bp(noise(), "bp", 900, 1.2) * 0.6 + hp(noise(), "hp", 5000) * 0.5 * Math.exp(-t * 80) + Math.sin(2 * Math.PI * 180 * t) * 0.5) * Math.exp(-t * 45) * vel;
};
// a high, airy ghost note: the edge of the shell
const ghost = (f, vel = 1) => (t) => Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 6) * Math.min(1, t / 0.003) * vel;
const air = (dur, vel = 1, f = 2400) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", f, 0.7) * Math.sin(Math.PI * Math.min(1, t / dur)) ** 2 * vel;
};

// pick a scale note that belongs to the chord, near `around`
const chordTone = (chord, around) => {
  const pcs = new Set(CHORD_NOTES[chord].map((n) => n % 12));
  const opts = KURD.filter((m) => pcs.has(m % 12) && m !== DING);
  const pool = opts.length ? opts : KURD.slice(1);
  return pool.reduce((best, m) => (Math.abs(m - around) < Math.abs(best - around) ? m : best), pool[0]);
};

export const scoreHandpan = (ep, tl, fps) => {
  reseed(61);
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 4;
  const steel = buffer(len), low = buffer(len), perc = buffer(len), hi = buffer(len), fx = buffer(len), pad = buffer(len);
  const nBars = Math.round(songEnd / BAR_S);
  const E = BEAT_S / 2;
  let melody = 62;
  for (let b = 0; b < nBars; b++) {
    const t = b * BAR_S;
    const k = sceneAt(t + 1e-4);
    const s = scenes[k], next = scenes[k + 1];
    const energy = s.energy;
    const last = t + BAR_S >= s.end - 1e-4;
    const chordA = chordAt(t + 1e-4), chordB = chordAt(t + BAR_S / 2 + 1e-4);
    const note = (at, m, v, ringMul = 1) => {
      const pn = 0.5 + 0.3 * ((m - 62) / 12);
      addMono(steel, at, 4.5 * ringMul, pan(hz(m), v, 3.2 * ringMul), 1 - pn * 0.6, 0.4 + pn * 0.6);
    };
    // energy 0: one or two notes a bar, wandering by step
    const step = () => { melody += [-3, -2, -1, 1, 2, 3][(rand() * 6) | 0]; melody = Math.max(57, Math.min(69, melody)); };
    step(); note(t, chordTone(chordA, melody), 0.55);
    if (energy === 0 && b % 2 === 1) { step(); note(t + 2.5 * BEAT_S, chordTone(chordB, melody), 0.4); }
    if (energy >= 1) {
      addMono(low, t, 5, pan(hz(DING), 0.7, 4.0), 0.5, 0.5);
      step(); note(t + 2 * BEAT_S, chordTone(chordB, melody), 0.45);
    }
    if (energy >= 2) {
      // the slow roll: a few eighths, never all of them
      [1.5, 3, 3.5].forEach((beat, i) => { const m = chordTone(beat < 2 ? chordA : chordB, melody + (i - 1) * 3); note(t + beat * BEAT_S, m, 0.3 + 0.05 * i, 0.8); });
      [1, 3].forEach((beat) => addMono(perc, t + beat * BEAT_S, 0.15, tap(0.35), 0.45, 0.55));
      addMono(perc, t + 3.5 * BEAT_S + (b % 2) * E, 0.12, tap(0.18), 0.55, 0.45);
    }
    if (energy >= 3) {
      // high answers
      [0.5, 2.5].forEach((beat, i) => { const m = chordTone(i ? chordB : chordA, 72); addMono(hi, t + beat * BEAT_S, 2.5, pan(hz(m + (i ? 0 : 0)), 0.22, 2.2), 0.3, 0.7); });
      for (let i = 0; i < 4; i++) addMono(hi, t + i * BEAT_S + E, 0.5, ghost(hz(KURD[8 - (i % 3)] + 12), 0.2), i % 2 ? 0.7 : 0.3, i % 2 ? 0.3 : 0.7);
    }
    // room tone: a quiet breath of air under everything
    addMono(fx, t, BAR_S * 1.02, air(BAR_S * 1.02, 0.16 + 0.04 * energy, 6500), 0.45 + 0.1 * (b % 2), 0.55 - 0.1 * (b % 2));
    if (last && next && next.energy > energy) addMono(fx, t + BAR_S / 2, BAR_S / 2, air(BAR_S / 2, 0.05), 0.5, 0.5);
  }

  renderPad(pad, { chordAt, levelAt: (t) => 0.0016 + 0.0006 * scenes[sceneAt(t)].energy, cutoffAt: () => 700, xfade: 0.4 });
  // the room: a long, soft reverb from a stack of echoes
  for (const [ms, fb] of [[211, 0.35], [347, 0.3], [563, 0.25]]) { echo(steel, ms, fb); echo(hi, ms * 1.3, fb); }
  echo(low, 410, 0.3);
  echo(perc, 290, 0.2);

  const out = buffer(len);
  mix(out, steel, 0.7);
  mix(out, low, 2.2);
  mix(out, perc, 0.9);
  mix(out, hi, 1.0);
  mix(out, fx, 1);
  mix(out, pad, 1);
  for (const ch of out) {
    const a = biquad(), b2 = biquad();
    for (let i = 0; i < ch.length; i++) ch[i] += 3.0 * b2(a(ch[i], "hp", 2500), "hp", 2500);
  }
  for (let i = 0; i < out[0].length; i++) {
    out[0][i] = Math.tanh(0.2 * out[0][i]);
    out[1][i] = Math.tanh(0.2 * out[1][i]);
  }
  fadeTail(out, songEnd);
  normalize(out, -1);
  void SR;
  return out;
};
