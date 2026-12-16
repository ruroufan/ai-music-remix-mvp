// "dub": a roots-dub score (used by 《身份》 — votes cast one at a time, the
// same small action again and again) — another set of sounds: a one-drop kit
// (the kick and a rimshot together on 3), a deep round sub bass with space in
// it, off-beat skank chords thrown into a tape echo, an organ "bubble", a
// melodica — and a siren and snare throws drowned in echo when it peaks.
//
// Per scene, `energy` decides what plays:
//   0  the organ bubble and the echo alone
//   1  + the sub bass, a rimshot one-drop
//   2  + the skank on 2 and 4, hi-hats, the kick
//   3  + the melodica line, the siren, dub throws on the snare
// Between scenes: the bar before a scene with more energy, a snare roll into
// the echo; the bar before a breakdown, everything drops out but the echo.
import { CHORD_NOTES, SR, addMono, biquad, buffer, echo, hz, mix, noise, normalize, rand } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

const kick = (vel = 1) => (t) => Math.sin(2 * Math.PI * (48 * t + 6 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 7) * Math.min(1, t / 0.002) * vel;
const rim = (vel = 1) => {
  const bp = biquad();
  return (t) => (Math.sin(2 * Math.PI * 1700 * t) * Math.exp(-t * 60) + bp(noise(), "bp", 2600, 2) * Math.exp(-t * 45)) * vel;
};
const snare = (vel = 1) => {
  const bp = biquad();
  return (t) => (Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 25) * 0.6 + bp(noise(), "bp", 2200, 0.7) * Math.exp(-t * 16)) * vel;
};
const hat = (vel = 1, open = false) => {
  const hp = biquad();
  return (t) => hp(noise(), "hp", 7500) * Math.exp(-t * (open ? 12 : 55)) * vel;
};
// the sub: a sine with a touch of second harmonic, soft attack, held
const sub = (f, dur, vel = 1) => (t) => (Math.sin(2 * Math.PI * f * t) + 0.18 * Math.sin(4 * Math.PI * f * t)) * Math.min(1, t / 0.012) * Math.min(1, (dur - t) / 0.04) * vel;
// skank: a short bright chord stab (guitar + piano feel)
const skank = (freqs, vel = 1) => {
  const hp = biquad(), lp = biquad();
  const ph = freqs.map(() => rand());
  return (t) => {
    let s = 0;
    freqs.forEach((f, i) => { ph[i] = (ph[i] + f / SR) % 1; s += 2 * ph[i] - 1; });
    return lp(hp(s / freqs.length, "hp", 500), "lp", 4200) * Math.exp(-t * 22) * Math.min(1, t / 0.002) * vel;
  };
};
// organ: drawbar-ish sines, a short percussive "bubble" note
const organ = (f, dur, vel = 1) => (t) => (Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(4 * Math.PI * f * t) + 0.25 * Math.sin(6 * Math.PI * f * t)) * Math.min(1, t / 0.004) * Math.min(1, (dur - t) / 0.02) * vel;
// melodica: a reedy square, band-passed, with a little vibrato
const melodica = (f, dur, vel = 1) => {
  const bp = biquad(), lp = biquad();
  let ph = 0;
  return (t) => {
    ph = (ph + (f * (1 + 0.004 * Math.sin(2 * Math.PI * 5.2 * t))) / SR) % 1;
    const s = ph < 0.42 ? 1 : -1;
    const env = Math.min(1, t / 0.03) * Math.min(1, (dur - t) / 0.05);
    const c = lp(s, "lp", 5000);
    return (c * 0.5 + bp(c, "bp", 1600, 1.2)) * env * vel;
  };
};
// the dub siren: a sine sweeping up and down
const siren = (dur, vel = 1) => {
  let ph = 0;
  return (t) => {
    const f = 600 + 500 * (0.5 - 0.5 * Math.cos(2 * Math.PI * t / dur)) + 60 * Math.sin(2 * Math.PI * 7 * t);
    ph = (ph + f / SR) % 1;
    return Math.sin(2 * Math.PI * ph) * Math.min(1, t / 0.05) * Math.min(1, (dur - t) / 0.1) * vel;
  };
};

export const scoreDub = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 4;
  const drums = buffer(len), bass = buffer(len), sk = buffer(len), org = buffer(len), mel = buffer(len), fx = buffer(len), pad = buffer(len);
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
    let root = notes[0] % 12 + 36; if (root < 38) root += 12;
    const tones = [...new Set(notes.map((n) => n % 12))].map((p) => { let m = p; while (m < 60) m += 12; return m; }).sort((a, z) => a - z);
    if (bar.stop) {
      addMono(fx, t, 0.3, snare(0.4), 0.5, 0.5);
      return;
    }
    // organ bubble: the "and" of every beat, low-high
    [0, 1, 2, 3].forEach((beat) => {
      addMono(org, t + beat * BEAT_S + E * 0.5, E * 0.4, organ(hz(tones[0] - 12), E * 0.4, 0.05), 0.55, 0.45);
      addMono(org, t + beat * BEAT_S + E, E * 0.4, organ(hz(tones[1] ?? tones[0]), E * 0.4, 0.04), 0.45, 0.55);
    });
    if (energy >= 1) {
      // the one-drop: kick + rim together on 3, nothing on 1
      addMono(drums, t + 2 * BEAT_S, 0.5, rim(0.25), 0.5, 0.5);
      if (energy >= 2) addMono(drums, t + 2 * BEAT_S, 0.6, kick(0.5), 0.5, 0.5);
      // the sub: root on 1 held, fifth on the "and" of 2, root again on the "and" of 3, a lead-in on 4
      const R = hz(root - 12), F = hz(root - 5);
      [[0, 1.4, R], [1.5, 0.45, F], [2.5, 0.9, R], [3.5, 0.4, hz(root - 10)]].forEach(([at, d, f]) => addMono(bass, t + at * BEAT_S, d * BEAT_S, sub(f, d * BEAT_S, 0.8)));
    }
    if (energy >= 2) {
      [1, 3].forEach((beat) => addMono(sk, t + beat * BEAT_S, 0.2, skank(tones.map((m) => hz(m)), 0.25), 0.4, 0.6));
      for (let i = 0; i < 8; i++) addMono(drums, t + i * E + (i % 2 ? E * 0.12 : 0), 0.12, hat(i % 2 ? 0.16 : 0.24, i === 7), 0.35, 0.65);
    }
    if (energy >= 3) {
      const hi = tones.map((m) => m + 12);
      const phrase = b % 2 === 0 ? [[0.5, 1, hi[0]], [1.5, 0.5, hi[1]], [2, 1.5, hi[2] ?? hi[1]]] : [[0, 0.5, hi[1]], [0.5, 0.5, hi[0]], [1, 2, hi[0] - 2 + 2]];
      phrase.forEach(([at, d, m]) => addMono(mel, t + at * BEAT_S, d * BEAT_S, melodica(hz(m), d * BEAT_S, 0.07), 0.6, 0.4));
      if (b % 4 === 1) addMono(fx, t + 3 * BEAT_S + E, 0.3, snare(0.35), 0.5, 0.5);
      if (b % 8 === 3) addMono(fx, t, BAR_S * 1.5, siren(BAR_S * 1.5, 0.05), 0.3, 0.7);
    }
    if (bar.build) for (let i = 0; i < 8; i++) addMono(fx, t + 2 * BEAT_S + i * (E / 2), 0.15, snare(0.08 + 0.03 * i), 0.5, 0.5);
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.004 : 0.0018), cutoffAt: () => 900, xfade: 0.2 });
  echo(sk, BEAT_S * 0.75 * 1000, 0.38);
  echo(fx, BEAT_S * 0.75 * 1000, 0.55);
  echo(mel, BEAT_S * 0.5 * 1000, 0.25);
  echo(org, BEAT_S * 1000, 0.15);

  const out = buffer(len);
  mix(out, drums, 1.2);
  mix(out, bass, 0.065);
  mix(out, sk, 2.2);
  mix(out, org, 3.2);
  mix(out, mel, 2.4);
  mix(out, fx, 0.9);
  mix(out, pad, 1);
  // a little air on top
  [0, 1].forEach((ch) => {
    const h1 = biquad(), h2 = biquad();
    const src = out[ch];
    for (let i = 0; i < src.length; i++) src[i] += h2(h1(src[i], "hp", 2400), "hp", 2400) * 0.8;
  });
  for (let i = 0; i < out[0].length; i++) {
    out[0][i] = Math.tanh(out[0][i]);
    out[1][i] = Math.tanh(out[1][i]);
  }
  fadeTail(out, songEnd);
  normalize(out, -1);
  return out;
};
