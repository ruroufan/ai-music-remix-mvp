// "ska": a ska score (used by 《课题分离》 — handing back what isn't yours,
// and walking on under your own umbrella) — another set of sounds: the
// skank, a choppy clean guitar and an organ bubbling together on every
// off-beat; a walking bass up and down the chord in quarters; a brass
// section (trumpet, alto sax, trombone — sawtooth-ish voices with a quick
// "blat" of an attack) stabbing on the "and"s and playing the tune; the
// drums: a backbeat on 2 and 4, a tight rim, a busy closed hi-hat.
//
// Per scene, `energy` decides what plays:
//   0  the organ alone, the chord held
//   1  + the off-beat skank and a soft hi-hat
//   2  + the walking bass, the kick on 1 and 3, the snare on 2 and 4
//   3  + the brass: off-beat stabs and the tune on top
// Between scenes: the bar before a scene with more energy, a snare roll
// and a brass swell up into it; the bar before a breakdown, a swell alone.
import { CHORD_NOTES, SR, addMono, biquad, buffer, echo, hz, mix, noise, normalize } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

const kick = (vel = 1) => {
  const lp = biquad();
  return (t) => lp(Math.sin(2 * Math.PI * (55 * t + 7 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 12) * Math.min(1, t / 0.003), "lp", 900) * vel;
};
const snare = (vel = 1) => {
  const bp = biquad(), hp = biquad();
  return (t) => (0.6 * Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 30) + bp(noise(), "bp", 2200, 0.7) * Math.exp(-t * 18) + 0.4 * hp(noise(), "hp", 6000) * Math.exp(-t * 25)) * vel;
};
const hat = (open = false, vel = 1) => {
  const hp = biquad();
  return (t) => hp(noise(), "hp", 7500) * Math.exp(-t * (open ? 14 : 70)) * vel;
};
// the skank: a short choppy clean guitar chord, damped quickly
const skank = (freqs, dur, vel = 1) => {
  const ph = freqs.map((_, i) => i * 0.13);
  const bp = biquad();
  return (t) => {
    let s = 0;
    freqs.forEach((f, i) => { ph[i] = (ph[i] + f / SR) % 1; s += (2 * ph[i] - 1) * 0.6 + Math.sin(2 * Math.PI * ph[i]) * 0.4; });
    return bp(s / freqs.length, "bp", 1500, 0.6) * Math.exp(-t * 22) * Math.min(1, t / 0.002) * Math.min(1, (dur - t) / 0.01) * vel;
  };
};
// an organ: drawbar-ish sines (8', 4', 2 2/3'), a little key click
const organ = (freqs, dur, vel = 1, att = 0.005) => {
  const ph = freqs.map(() => [0, 0, 0]);
  return (t) => {
    let s = 0;
    freqs.forEach((f, i) => [1, 2, 3].forEach((m, j) => { ph[i][j] = (ph[i][j] + (f * m) / SR) % 1; s += Math.sin(2 * Math.PI * ph[i][j]) * [1, 0.6, 0.35][j]; }));
    const click = t < 0.004 ? noise() * 0.3 : 0;
    return (s / (freqs.length * 1.9) + click) * Math.min(1, t / att) * Math.min(1, (dur - t) / 0.02) * vel;
  };
};
const bassNote = (f, dur, vel = 1) => {
  let ph = 0;
  const lp = biquad();
  return (t) => {
    ph = (ph + f / SR) % 1;
    const s = Math.sin(2 * Math.PI * ph) + 0.4 * Math.sin(4 * Math.PI * ph) + 0.15 * Math.sin(6 * Math.PI * ph);
    return lp(s, "lp", 1100) * Math.min(1, t / 0.005) * Math.exp(-t * 2) * Math.min(1, (dur - t) / 0.02) * vel;
  };
};
// a brass voice: a saw through a lowpass that opens on the attack ("blat")
const brass = (f, dur, vel = 1, bright = 2600) => {
  let ph = 0, ph2 = 0.3;
  const lp = biquad();
  return (t) => {
    const vib = 1 + 0.003 * Math.sin(2 * Math.PI * 5.5 * t) * Math.min(1, t / 0.3);
    ph = (ph + (f * vib) / SR) % 1;
    ph2 = (ph2 + (f * 1.004 * vib) / SR) % 1;
    const cut = 700 + bright * Math.exp(-t * 9) + 600;
    return lp((2 * ph - 1) + 0.7 * (2 * ph2 - 1), "lp", cut) * Math.min(1, t / 0.015) * Math.min(1, (dur - t) / 0.03) * vel;
  };
};
// a section chord: trumpet on top, sax in the middle, trombone underneath
const section = (out, t0, midis, dur, vel) => {
  const [lo, mid, hi] = [midis[0] - 12, midis[1], midis[midis.length - 1]];
  addMono(out, t0, dur, brass(hz(hi), dur, vel, 3200), 0.62, 0.38);
  addMono(out, t0, dur, brass(hz(mid), dur, vel * 0.8, 2400), 0.4, 0.6);
  addMono(out, t0, dur, brass(hz(lo), dur, vel * 0.8, 1600), 0.5, 0.5);
};
const swell = (dur, vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 300 + 4000 * (t / dur) ** 2, 1.4) * (t / dur) ** 2 * vel;
};

export const scoreSka = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const drums = buffer(len), bass = buffer(len), keys = buffer(len), horns = buffer(len), fx = buffer(len), pad = buffer(len);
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
    const rootPc = notes[0] % 12;
    let root = rootPc + 36; if (root < 38) root += 12;
    const tones = [...new Set(notes.map((n) => n % 12))].map((p) => { let m = p; while (m < 60) m += 12; return m; }).sort((a, z) => a - z);
    const fr = tones.map((m) => hz(m));
    if (energy === 0 || bar.stop) addMono(keys, t, BAR_S, organ(tones.map((m) => hz(m - 12)), BAR_S, 0.22, 0.2), 0.45, 0.55);
    if (bar.stop) { addMono(fx, t, BAR_S, swell(BAR_S, 0.1), 0.5, 0.5); return; }
    if (energy >= 1) {
      [1, 3, 5, 7].forEach((i) => {
        addMono(keys, t + i * E, E * 0.6, skank(fr, E * 0.6, 0.55), 0.62, 0.38);
        addMono(keys, t + i * E, E * 0.55, organ(fr, E * 0.55, 0.18), 0.38, 0.62);
      });
      for (let i = 0; i < 8; i++) addMono(drums, t + i * E, 0.1, hat(false, i % 2 ? 0.14 : 0.22), 0.6, 0.4);
    }
    if (energy >= 2) {
      // walking bass: root, third, fifth, a chromatic step into the next bar
      const third = tones[1] - tones[0];
      const walk = [0, third, 7, 11 - (b % 2)];
      walk.forEach((iv, i) => addMono(bass, t + i * BEAT_S, BEAT_S * 0.9, bassNote(hz(root - 12 + iv), BEAT_S * 0.9, i === 0 ? 1 : 0.8)));
      [0, 2].forEach((i) => addMono(drums, t + i * BEAT_S, 0.4, kick(0.55), 0.5, 0.5));
      [1, 3].forEach((i) => addMono(drums, t + i * BEAT_S, 0.3, snare(0.5), 0.48, 0.52));
      addMono(drums, t + 7 * E, 0.25, hat(true, 0.12), 0.6, 0.4);
    }
    if (energy >= 3) {
      // stabs on the "and" of 2 and 4
      [3, 7].forEach((i) => section(horns, t + i * E, tones, E * 0.5, 0.11));
      // the tune: a bouncy line over two bars
      const tn = tones.map((m) => m + 12);
      const line = b % 2 === 0
        ? [[0, 1, tn[0]], [1, 1, tn[1]], [2, 2, tn[2] ?? tn[1]], [5, 1, tn[1]], [6, 2, tn[0] + 2]]
        : [[0, 2, tn[2] ?? tn[1]], [2, 1, tn[1]], [3, 1, tn[0] + 2], [4, 3, tn[0]]];
      line.forEach(([i, d, m]) => addMono(horns, t + i * E, d * E * 0.92, brass(hz(m), d * E * 0.92, 0.1, 3600), 0.55, 0.45));
    }
    if (bar.build) {
      addMono(fx, t, BAR_S, swell(BAR_S, 0.12), 0.5, 0.5);
      for (let i = 0; i < 8; i++) addMono(drums, t + BAR_S / 2 + i * (E / 2), 0.15, snare(0.12 + 0.04 * i), 0.5, 0.5);
      section(horns, t + BAR_S / 2, tones, BAR_S / 2, 0.06);
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.004 : 0.0015), cutoffAt: () => 1000, xfade: 0.25 });
  echo(horns, BEAT_S * 0.75 * 1000, 0.18);
  echo(keys, BEAT_S * 0.5 * 1000, 0.1);

  const out = buffer(len);
  mix(out, drums, 1.0);
  mix(out, bass, 0.11);
  mix(out, keys, 1.4);
  mix(out, horns, 1.3);
  mix(out, fx, 1);
  mix(out, pad, 1);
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
