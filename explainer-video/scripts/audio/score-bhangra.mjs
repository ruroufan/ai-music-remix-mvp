// "bhangra": Punjabi bhangra (used by 《身体》 — running the body down, then
// saving into it) — another set of sounds: the dhol's chaal (the deep dagga
// stick on the bass skin, the cracking tilli on the treble), a tumbi's bright
// one-string riff, chimta jingles on the off-beats, a harmonium holding the
// chords, a bouncing bass doubling the dagga, and an algoze-like flute on top.
//
// Per scene, `energy` decides what plays:
//   0  the tumbi picking slowly over a harmonium drone
//   1  + the dhol's dagga, the chimta and the bass
//   2  + the tilli, the tumbi riff and the harmonium chords
//   3  + tilli rolls and the flute, full band
// Between scenes: the bar before a scene with more energy, a dhol roll and a
// swell; before a breakdown, the swell alone.
import { CHORD_NOTES, SR, SAW, TABLE_SIZE, addMono, biquad, buffer, echo, hz, mix, noise, normalize } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";
import { pluck } from "./pluck.mjs";

// dagga: a deep skin, pitch dropping, a woody knock on top
const dagga = (vel = 1) => {
  const bp = biquad();
  return (t) => (Math.sin(2 * Math.PI * (70 * t + 14 * (1 - Math.exp(-t * 18)))) * Math.exp(-t * 7) + bp(noise(), "bp", 500, 1.2) * Math.exp(-t * 60) * 0.6) * vel;
};
// tilli: the thin cane on the treble skin — a high crack with a short ring
const tilli = (vel = 1) => {
  const bp = biquad();
  return (t) => (bp(noise(), "bp", 2600, 2) * Math.exp(-t * 45) + Math.sin(2 * Math.PI * 420 * t) * Math.exp(-t * 30) * 0.5) * vel;
};
// chimta: a pair of metal tongs with jingles
const chimta = (vel = 1) => {
  const hp = biquad();
  return (t) => (hp(noise(), "hp", 7000) * Math.exp(-t * 22) + (Math.sin(2 * Math.PI * 5200 * t) + Math.sin(2 * Math.PI * 6900 * t)) * 0.15 * Math.exp(-t * 18)) * vel;
};
const bass = (f, dur, vel = 1) => (t) => (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t)) * Math.min(1, t / 0.005) * Math.exp(-t * 4) * Math.min(1, (dur - t) / 0.03) * vel;
// harmonium: reeds — a filtered saw pair with the bellows' slow swell
const harmonium = (freqs, dur, vel = 1) => {
  const phs = freqs.map(() => [0, 0]);
  const lp = biquad();
  return (t) => {
    let s = 0;
    freqs.forEach((f, i) => [1, 1.003].forEach((d, j) => { phs[i][j] = (phs[i][j] + (f * d) / SR) % 1; s += SAW[(phs[i][j] * TABLE_SIZE) | 0]; }));
    const bellows = 0.85 + 0.15 * Math.sin(2 * Math.PI * 0.8 * t);
    return lp(s / (freqs.length * 2), "lp", 1800) * bellows * Math.min(1, t / 0.08) * Math.min(1, (dur - t) / 0.1) * vel;
  };
};
// the flute: a breathy sine with a quick ornament up into each note
const flute = (f, dur, vel = 1) => {
  let ph = 0;
  const bp = biquad();
  return (t) => {
    const orn = 1 + 0.06 * Math.exp(-t * 30);
    const vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5.5 * t) * Math.min(1, t / 0.2);
    ph = (ph + (f * orn * vib) / SR) % 1;
    return (Math.sin(2 * Math.PI * ph) + 0.15 * Math.sin(4 * Math.PI * ph) + bp(noise(), "bp", f * 2, 2) * 0.2) * Math.min(1, t / 0.03) * Math.min(1, (dur - t) / 0.05) * vel;
  };
};
const swell = (dur, vel = 1) => {
  const hp = biquad();
  return (t) => hp(noise(), "hp", 5000) * (t / dur) ** 2 * vel;
};

export const scoreBhangra = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const drums = buffer(len), low = buffer(len), tumbi = buffer(len), keys = buffer(len), winds = buffer(len), fx = buffer(len), pad = buffer(len);
  const nBars = Math.round(songEnd / BAR_S);
  const X = BEAT_S / 4;
  const sw = (i) => i * X + (i % 2 ? X * 0.12 : 0); // a little lilt on the off-sixteenths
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
    const tones = [...new Set(notes.map((n) => n % 12))].map((p) => { let m = p; while (m < 72) m += 12; return m; }).sort((a, z) => a - z);
    const mid = tones.map((m) => hz(m - 24));
    if (energy === 0 || bar.stop) {
      addMono(keys, t, BAR_S, harmonium([hz(root + 12), hz(root + 19)], BAR_S, 0.5), 0.5, 0.5);
      [0, 3, 6, 8, 12].forEach((i, j) => pluck(tumbi, t + sw(i), tones[j % tones.length], 0.18, 0.55, { decay: 0.993, bright: 0.95, dur: 0.6 }));
      if (bar.stop) addMono(fx, t, BAR_S, swell(BAR_S, 0.06), 0.5, 0.5);
      return;
    }
    // dagga + bass: the chaal
    [0, 3, 8, 11].forEach((i, j) => {
      addMono(drums, t + sw(i), 0.5, dagga(j % 2 ? 0.45 : 0.7), 0.5, 0.5);
      addMono(low, t + sw(i), X * 2.6, bass(hz(root + (j === 3 ? 7 : 0)), X * 2.6, 0.9), 0.5, 0.5);
    });
    [2, 6, 10, 14].forEach((i) => addMono(drums, t + sw(i), 0.2, chimta(0.18), 0.6, 0.4));
    if (energy === 1) [0, 6, 8, 14].forEach((i, j) => pluck(tumbi, t + sw(i), tones[j % tones.length], 0.14, 0.55, { decay: 0.99, bright: 0.95, dur: 0.4 }));
    if (energy >= 2) {
      [2, 5, 6, 10, 13, 14].forEach((i) => addMono(drums, t + sw(i), 0.15, tilli(i % 4 === 2 ? 0.32 : 0.18), 0.4, 0.6));
      // the tumbi riff: a bouncing one-string figure, 16ths
      const riff = b % 2 === 0 ? [0, 0, 7, 0, 12, 0, 7, 3] : [0, 0, 7, 10, 12, 10, 7, 5];
      const tn = tones[0];
      [0, 2, 3, 6, 8, 10, 11, 14].forEach((i, j) => pluck(tumbi, t + sw(i), tn + riff[j] - 12, 0.15, 0.55, { decay: 0.985, bright: 0.98, dur: 0.25 }));
      [0, 2].forEach((i) => addMono(keys, t + i * BEAT_S, BEAT_S * 1.9, harmonium(mid, BEAT_S * 1.9, 0.32), 0.42, 0.58));
    }
    if (energy >= 3) {
      // tilli rolls into each bar's last beat
      for (let i = 0; i < 4; i++) addMono(drums, t + 3 * BEAT_S + i * (X / 1), 0.12, tilli(0.14 + 0.05 * i), 0.4, 0.6);
      // the flute: a two-bar call over the chord
      const f = tones.map((m) => m + 12);
      const line = b % 2 === 0
        ? [[0, 3, f[0]], [3, 1, f[1]], [4, 4, f[2] ?? f[1]], [8, 2, f[1]], [10, 2, f[0]], [12, 4, f[1]]]
        : [[0, 2, f[2] ?? f[1]], [2, 2, (f[2] ?? f[1]) + 2], [4, 4, f[2] ?? f[1]], [8, 4, f[1]], [12, 4, f[0]]];
      line.forEach(([i, d, m]) => addMono(winds, t + i * X, d * X * 0.95, flute(hz(m), d * X * 0.95, 0.12), 0.38, 0.62));
    }
    if (bar.build) {
      addMono(fx, t, BAR_S, swell(BAR_S, 0.1), 0.5, 0.5);
      for (let i = 0; i < 8; i++) addMono(drums, t + BAR_S / 2 + i * X, 0.25, i % 2 ? tilli(0.2 + 0.03 * i) : dagga(0.3 + 0.05 * i), 0.5, 0.5);
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.003 : 0.001), cutoffAt: () => 900, xfade: 0.25 });
  echo(tumbi, BEAT_S * 0.75 * 1000, 0.18);
  echo(winds, BEAT_S * 0.5 * 1000, 0.2);

  const out = buffer(len);
  mix(out, drums, 1.0);
  mix(out, low, 0.4);
  mix(out, tumbi, 1.4);
  mix(out, keys, 1.0);
  mix(out, winds, 1.3);
  mix(out, fx, 1);
  mix(out, pad, 1);
  for (const ch of out) {
    const a = biquad(), b2 = biquad();
    for (let i = 0; i < ch.length; i++) ch[i] += 1.0 * b2(a(ch[i], "hp", 2500), "hp", 2500);
  }
  for (let i = 0; i < out[0].length; i++) {
    out[0][i] = Math.tanh(out[0][i]);
    out[1][i] = Math.tanh(out[1][i]);
  }
  fadeTail(out, songEnd);
  normalize(out, -1);
  return out;
};
