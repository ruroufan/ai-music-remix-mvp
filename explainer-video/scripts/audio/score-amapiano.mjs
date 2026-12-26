// "amapiano": an amapiano score (used by 《方向》 — not speed but direction;
// slow, steady, and far) — another set of sounds: a soft four-on-the-floor
// kick, the log drum (a pitched, woody bass that glides down into each
// note), 16th shakers, a woodblock and an off-beat clap, jazzy piano
// chords on the off-beats — and a breathy flute line when it opens up.
//
// Per scene, `energy` decides what plays:
//   0  the piano alone
//   1  + shakers, the woodblock, the log drum softly
//   2  + the kick, the clap on 2 and 4, the log drum in full
//   3  + the flute, an open hat on the off-beats, a second log-drum line
// Between scenes: the bar before a scene with more energy, a rising filtered
// noise and a log-drum roll; the bar before a breakdown, a reverse swell.
import { CHORD_NOTES, SR, addMono, biquad, buffer, echo, hz, mix, noise, normalize, pianoNote, rand } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

const SWING = 0.08;
const kick = (vel = 1) => {
  const lp = biquad();
  return (t) => lp(Math.sin(2 * Math.PI * (46 * t + 8 * (1 - Math.exp(-t * 32)))) * Math.exp(-t * 10) * Math.min(1, t / 0.003), "lp", 700) * vel;
};
// the log drum: a sine that drops into its pitch, a woody click, a soft saturation
const logDrum = (f, dur, vel = 1) => {
  let ph = 0;
  const bp = biquad();
  return (t) => {
    const g = f * (1 + 0.9 * Math.exp(-t * 26));
    ph = (ph + g / SR) % 1;
    const body = Math.tanh(1.8 * (Math.sin(2 * Math.PI * ph) + 0.25 * Math.sin(4 * Math.PI * ph)));
    const click = bp(noise(), "bp", 1600, 2) * Math.exp(-t * 90);
    return (body * Math.exp(-t * 3.2) + 0.4 * click) * Math.min(1, t / 0.002) * Math.min(1, (dur - t) / 0.03) * vel;
  };
};
const shaker = (vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 7000, 1) * Math.min(1, t / 0.008) * Math.exp(-t * 45) * vel;
};
const block = (vel = 1) => (t) => (Math.sin(2 * Math.PI * 1250 * t) + 0.5 * Math.sin(2 * Math.PI * 2900 * t)) * Math.exp(-t * 55) * vel;
const clap = (vel = 1) => {
  const bp = biquad();
  return (t) => {
    const env = [0, 0.009, 0.018].reduce((e, d) => e + (t >= d ? Math.exp(-(t - d) * (d === 0.018 ? 22 : 90)) : 0), 0);
    return bp(noise(), "bp", 1500, 0.9) * env * vel;
  };
};
const openHat = (vel = 1) => {
  const hp = biquad();
  return (t) => hp(noise(), "hp", 7200) * Math.exp(-t * 12) * vel;
};
// a breathy flute: sine + a little 2nd, vibrato, a puff of noise at the start
const flute = (f, dur, vel = 1) => {
  let ph = rand();
  const bp = biquad();
  return (t) => {
    ph = (ph + (f * (1 + 0.007 * Math.min(1, t / 0.25) * Math.sin(2 * Math.PI * 5 * t))) / SR) % 1;
    const tone = Math.sin(2 * Math.PI * ph) + 0.2 * Math.sin(4 * Math.PI * ph);
    const breath = bp(noise(), "bp", f * 2, 2) * (0.25 + 0.6 * Math.exp(-t * 12));
    return (tone + breath) * Math.min(1, t / 0.05) * Math.min(1, (dur - t) / 0.08) * vel;
  };
};
const riser = (dur, vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 400 + 5000 * (t / dur) ** 2, 1.5) * (t / dur) * vel;
};

export const scoreAmapiano = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const drums = buffer(len), bass = buffer(len), keys = buffer(len), fl = buffer(len), fx = buffer(len), pad = buffer(len);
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
    const rootPc = notes[0] % 12;
    let root = rootPc + 36; if (root < 38) root += 12;
    const minor = notes.some((n) => (n - notes[0] + 120) % 12 === 3);
    // a jazzy voicing: 3rd, 7th, 9th, 5th — around middle C
    const vo = [minor ? 3 : 4, minor ? 10 : 11, 14, 19].map((iv) => { let m = rootPc + iv; while (m < 57) m += 12; while (m > 79) m -= 12; return m; }).sort((a, z) => a - z);
    // piano: stabs on the off-beats, a held chord on 1 when it's quiet
    if (energy === 0) vo.forEach((m, i) => pianoNote(keys, t + i * 0.015, m, 0.08, 0.4 + 0.07 * i));
    [2, 6, 10, 14].forEach((i, j) => { if (energy >= 1 || j % 2 === 1) vo.forEach((m, k) => pianoNote(keys, at16(t, i) + k * 0.006, m, j === 3 ? 0.05 : 0.065, 0.4 + 0.07 * k)); });
    if (bar.stop) { addMono(fx, t, BAR_S, riser(BAR_S, 0.12), 0.5, 0.5); return; }
    if (energy >= 1) {
      for (let i = 0; i < 16; i++) addMono(drums, at16(t, i), 0.07, shaker(i % 4 === 2 ? 0.55 : 0.32), 0.35, 0.65);
      [3, 6, 11].forEach((i) => addMono(drums, at16(t, i), 0.08, block(0.13), 0.65, 0.35));
      // the log drum pattern: root, octave, the fifth below, sliding
      const R = hz(root - 12);
      const pat = energy >= 2 ? [[0, 3, 0, 0.9], [3, 3, 12, 0.6], [6, 2, 0, 0.7], [10, 3, 7, 0.8], [13, 3, -5, 0.6]] : [[0, 6, 0, 0.6], [10, 4, 7, 0.5]];
      pat.forEach(([i, d, iv, v]) => addMono(bass, at16(t, i), d * S, logDrum(R * 2 ** (iv / 12), d * S, v)));
    }
    if (energy >= 2) {
      [0, 4, 8, 12].forEach((i) => addMono(drums, at16(t, i), 0.5, kick(0.75), 0.5, 0.5));
      [4, 12].forEach((i) => addMono(drums, at16(t, i), 0.25, clap(0.32), 0.5, 0.5));
    }
    if (energy >= 3) {
      [2, 6, 10, 14].forEach((i) => addMono(drums, at16(t, i), 0.3, openHat(0.2), 0.4, 0.6));
      const R2 = hz(root);
      [[8, 2, 12], [15, 1, 7]].forEach(([i, d, iv]) => addMono(bass, at16(t, i), d * S, logDrum(R2 * 2 ** (iv / 12) / 2, d * S, 0.4)));
      // flute: a call over two bars
      const top = vo[vo.length - 1];
      const line = b % 2 === 0 ? [[0, 6, top], [6, 2, top - 2], [8, 8, vo[2]]] : [[2, 4, vo[2] + 2], [6, 4, top], [12, 4, top - 5]];
      line.forEach(([i, d, m]) => addMono(fl, at16(t, i), d * S, flute(hz(m + 12), d * S, 0.09), 0.55, 0.45));
    }
    if (bar.build) {
      addMono(fx, t, BAR_S, riser(BAR_S, 0.14), 0.5, 0.5);
      for (let i = 8; i < 16; i++) addMono(bass, at16(t, i), S, logDrum(hz(root - 12 + (i - 8)), S, 0.25 + 0.05 * (i - 8)));
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.004 : 0.0016), cutoffAt: () => 1000, xfade: 0.25 });
  echo(keys, BEAT_S * 0.75 * 1000, 0.2);
  echo(fl, BEAT_S * 0.75 * 1000, 0.3);

  const out = buffer(len);
  mix(out, drums, 1.15);
  mix(out, bass, 0.14);
  mix(out, keys, 1.3);
  mix(out, fl, 1.3);
  mix(out, fx, 1);
  mix(out, pad, 1);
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
