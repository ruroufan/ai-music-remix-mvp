// "highlife": an easy West African guitar-band highlife (used by 《边界感》 —
// a warm ring of your own) — another set of sounds: two clean electric
// guitars (plucked strings) interlocking, one rolling bright arpeggios on
// the off-beats, the other chopping double-stops on the "and"s; a round,
// syncopated bass; a bell pattern and a shaker carrying the time; congas
// talking underneath; a soft kick and a rim; and a horn section (trumpet +
// sax, saw and square) answering in the big moments.
//
// Per scene, `energy` decides what plays:
//   0  one guitar alone, slow arpeggio
//   1  + the bass, the bell, the shaker, the kick and rim
//   2  + the second guitar and the congas
//   3  + the horns, full band
// Between scenes: the bar before a scene with more energy, a conga roll and a
// horn pickup; before a breakdown, a shaker swell alone.
import { CHORD_NOTES, SR, SAW, SQUARE, TABLE_SIZE, addMono, biquad, buffer, echo, hz, mix, noise, normalize } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";
import { pluck } from "./pluck.mjs";

// the bass: a sine with a little second harmonic, plucked envelope
const bass = (f, dur, vel = 1) => (t) =>
  (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 8)) * Math.min(1, t / 0.006) * Math.exp(-t * 2.2) * Math.min(1, (dur - t) / 0.03) * vel;
const kick = (vel = 1) => (t) => Math.sin(2 * Math.PI * (55 * t + 5 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 16) * vel;
const rim = (vel = 1) => {
  const bp = biquad();
  return (t) => (bp(noise(), "bp", 2200, 3) * 0.5 + Math.sin(2 * Math.PI * 1800 * t) * 0.5) * Math.exp(-t * 55) * vel;
};
const bell = (f, vel = 1) => (t) => (Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 2.4 * t)) * Math.exp(-t * 18) * Math.min(1, t / 0.001) * vel;
const shaker = (vel = 1) => {
  const hp = biquad();
  return (t) => hp(noise(), "hp", 6500) * Math.sin(Math.PI * Math.min(1, t / 0.07)) * vel;
};
// conga: a pitched skin, open tone or a slap
const conga = (f, slap, vel = 1) => {
  const bp = biquad();
  return (t) => (Math.sin(2 * Math.PI * f * (1 + 0.15 * Math.exp(-t * 40)) * t) * Math.exp(-t * (slap ? 22 : 9)) + (slap ? bp(noise(), "bp", 1800, 1.5) * Math.exp(-t * 40) * 0.8 : 0)) * vel;
};
// a horn: saw (trumpet) or square (sax) through a brassy envelope + filter
const horn = (f, dur, vel = 1, sq = false) => {
  let ph = 0;
  const lp = biquad();
  return (t) => {
    const vib = 1 + 0.004 * Math.sin(2 * Math.PI * 5.5 * t) * Math.min(1, t / 0.2);
    ph = (ph + (f * vib) / SR) % 1;
    const s = (sq ? SQUARE : SAW)[(ph * TABLE_SIZE) | 0];
    const env = Math.min(1, t / 0.03) * Math.min(1, (dur - t) / 0.05);
    return lp(s, "lp", 900 + 2600 * Math.min(1, t / 0.06) * Math.exp(-t * 2)) * env * vel;
  };
};
const swell = (dur, vel = 1) => {
  const hp = biquad();
  return (t) => hp(noise(), "hp", 6000) * (t / dur) ** 2 * vel;
};

export const scoreHighlife = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const drums = buffer(len), low = buffer(len), gtr = buffer(len), horns = buffer(len), fx = buffer(len), pad = buffer(len);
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
    const tones = [...new Set(notes.map((n) => n % 12))].map((p) => { let m = p; while (m < 64) m += 12; return m; }).sort((a, z) => a - z);
    // guitar 1: a rolling arpeggio up and down the chord on the off-sixteenths
    const arp = [tones[0], tones[1], tones[2] ?? tones[0] + 12, tones[0] + 12, tones[2] ?? tones[1], tones[1], tones[0] + 12, tones[1] + 12];
    const slow = energy === 0 || bar.stop;
    for (let i = 0; i < 8; i++) {
      const at = t + i * E + (slow ? 0 : X);
      if (slow && i % 2) continue;
      pluck(gtr, at, arp[i], slow ? 0.22 : 0.16, 0.3, { decay: 0.994, bright: 0.75, dur: slow ? 1.2 : 0.5 });
    }
    if (slow) {
      if (bar.stop) addMono(fx, t, BAR_S, swell(BAR_S, 0.06), 0.5, 0.5);
      return;
    }
    // the bass: root on 1, the pickup on the "and" of 2, the fifth on 3, the octave walk
    [[0, 0, 1.4], [1.5, 7, 0.45], [2, 7, 1.0], [3, 12, 0.45], [3.5, 10, 0.45]].forEach(([i, iv, d]) => addMono(low, t + i * BEAT_S, d * BEAT_S, bass(hz(root + iv), d * BEAT_S, 0.9), 0.5, 0.5));
    // bell, shaker, kick, rim
    [0, 2, 4, 7, 9, 11, 14].forEach((i) => addMono(drums, t + i * X, 0.2, bell(i % 4 === 0 ? 1650 : 1320, 0.13), 0.62, 0.38));
    for (let i = 0; i < 16; i++) addMono(drums, t + i * X, 0.08, shaker(i % 4 === 2 ? 0.2 : 0.11), 0.42, 0.58);
    [0, 2.5].forEach((i) => addMono(drums, t + i * BEAT_S, 0.3, kick(0.5), 0.5, 0.5));
    [1, 3].forEach((i) => addMono(drums, t + i * BEAT_S, 0.1, rim(0.32), 0.48, 0.52));
    if (energy >= 2) {
      // guitar 2: double-stops chopped on the "and"s, a third apart, higher up
      for (let i = 0; i < 4; i++) {
        const a = tones[(i + b) % tones.length] + 12, c = tones[(i + b + 1) % tones.length] + 12;
        [a, c].forEach((m) => pluck(gtr, t + i * BEAT_S + E, m, 0.1, 0.72, { decay: 0.985, bright: 0.85, dur: 0.22 }));
      }
      // congas: tumba on 1, slaps on the "a"s, an open tone to answer
      [[0, 196, 0], [1.75, 262, 1], [2.5, 262, 0], [3, 196, 0], [3.75, 262, 1]].forEach(([i, f, sl]) => addMono(drums, t + i * BEAT_S, 0.35, conga(f, sl, sl ? 0.22 : 0.3), 0.35, 0.65));
    }
    if (energy >= 3) {
      // the horns: a two-bar call, stabs on the off-beats then a little riff
      const h = tones.map((m) => m - 12);
      const riff = b % 2 === 0
        ? [[1.5, 0.4, h[2] ?? h[1]], [2.5, 0.4, h[2] ?? h[1]], [3.5, 0.4, h[1]]]
        : [[0, 0.9, h[1]], [1, 0.4, h[2] ?? h[1]], [1.5, 0.4, (h[2] ?? h[1]) + 2], [2, 1.6, h[0] + 12]];
      riff.forEach(([i, d, m]) => {
        addMono(horns, t + i * BEAT_S, d * BEAT_S, horn(hz(m), d * BEAT_S, 0.09), 0.4, 0.6);
        addMono(horns, t + i * BEAT_S, d * BEAT_S, horn(hz(m - 4), d * BEAT_S, 0.07, true), 0.6, 0.4);
      });
    }
    if (bar.build) {
      addMono(fx, t, BAR_S, swell(BAR_S, 0.08), 0.5, 0.5);
      for (let i = 0; i < 8; i++) addMono(drums, t + BAR_S / 2 + i * X, 0.2, conga(i % 2 ? 262 : 196, i % 3 === 0, 0.15 + 0.03 * i), 0.4, 0.6);
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.003 : 0.001), cutoffAt: () => 1000, xfade: 0.25 });
  echo(gtr, BEAT_S * 0.75 * 1000, 0.18);
  echo(horns, 110, 0.15);

  const out = buffer(len);
  mix(out, drums, 1.0);
  mix(out, low, 0.45);
  mix(out, gtr, 1.3);
  mix(out, horns, 1.2);
  mix(out, fx, 1);
  mix(out, pad, 1);
  // a parallel high shelf: the guitars' and the shaker's air
  for (const ch of out) {
    const a = biquad(), b2 = biquad();
    for (let i = 0; i < ch.length; i++) ch[i] += 0.9 * b2(a(ch[i], "hp", 2500), "hp", 2500);
  }
  for (let i = 0; i < out[0].length; i++) {
    out[0][i] = Math.tanh(out[0][i]);
    out[1][i] = Math.tanh(out[1][i]);
  }
  fadeTail(out, songEnd);
  normalize(out, -1);
  return out;
};
