// "baroque": a baroque-pop score (used by 《时间》 — the clock, the
// calendar, the order you put things in) — another set of sounds: a
// harpsichord (plucked strings, Karplus–Strong) running sixteenth-note
// broken chords like a clockwork, a walking continuo bass in eighths,
// pizzicato strings on the off-beats, a clock's tick on every eighth, and
// under it all a modern soft kick and clap so the cuts land on the beat.
//
// Per scene, `energy` decides what plays:
//   0  bowed strings, held
//   1  + the harpsichord's broken chords, the clock tick, a soft bowed bed
//   2  + the walking bass, the kick on 1 and 3, the clap on 2 and 4
//   3  + pizzicato off-beats and a harpsichord descant an octave up
// Between scenes: the bar before a scene with more energy, a harpsichord
// run up the scale and a rising swell; the bar before a breakdown, a swell.
import { CHORD_NOTES, SR, addMono, biquad, buffer, echo, hz, mix, noise, normalize } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

const kick = (vel = 1) => {
  const lp = biquad();
  return (t) => lp(Math.sin(2 * Math.PI * (48 * t + 6 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 10) * Math.min(1, t / 0.003), "lp", 700) * vel;
};
const clap = (vel = 1) => {
  const bp = biquad();
  return (t) => {
    const env = [0, 0.011, 0.022].reduce((a, d) => a + (t >= d ? Math.exp(-(t - d) * (d === 0.022 ? 18 : 120)) : 0), 0);
    return bp(noise(), "bp", 1500, 0.9) * env * vel;
  };
};
// the clock: a short, dry, high click (tick and tock a touch apart)
const tick = (tock = false, vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise() + Math.sin(2 * Math.PI * (tock ? 2600 : 3400) * t), "bp", tock ? 2600 : 3400, 4) * Math.exp(-t * 260) * vel;
};
// a plucked string: Karplus–Strong with a bright quill attack
const pluck = (f, dur, vel = 1, bright = 0.5) => {
  const n = Math.max(2, Math.round(SR / f));
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) buf[i] = noise() * (1 - bright) + (i < n / 2 ? 1 : -1) * bright * 0.6;
  let idx = 0;
  const damp = 0.4985 + 0.0012 * Math.min(1, 200 / f);
  return (t) => {
    const a = buf[idx], b = buf[(idx + 1) % n];
    const v = a;
    buf[idx] = (a + b) * damp;
    idx = (idx + 1) % n;
    return v * vel * Math.min(1, (dur - t) / 0.02);
  };
};
// a harpsichord note: two plucked strings (8' and 4') slightly apart
const harpsi = (m, dur, vel = 1) => {
  const a = pluck(hz(m), dur, 1, 0.55), b = pluck(hz(m + 12) * 1.001, dur, 1, 0.6);
  const hp = biquad();
  return (t) => hp(a(t) + 0.45 * b(t), "hp", 120) * vel;
};
// a bowed string: saw-ish, slow attack, vibrato, lowpassed
const bowed = (freqs, dur, vel = 1, att = 0.25) => {
  const lp = biquad();
  const ph = freqs.map(() => Math.random());
  return (t) => {
    let s = 0;
    const vib = 1 + 0.004 * Math.sin(2 * Math.PI * 5.2 * t) * Math.min(1, t / 0.6);
    freqs.forEach((f, i) => { ph[i] = (ph[i] + (f * vib) / SR) % 1; s += 2 * ph[i] - 1; });
    return lp(s / freqs.length, "lp", 1800) * Math.min(1, t / att) * Math.min(1, (dur - t) / 0.15) * vel;
  };
};
// a pizzicato: a short low-damped pluck
const pizz = (m, vel = 1) => {
  const p = pluck(hz(m), 0.4, 1, 0.1);
  const lp = biquad();
  return (t) => lp(p(t), "lp", 1600) * Math.exp(-t * 9) * vel;
};
// the continuo: a cello-ish note under a harpsichord bass string
const cello = (m, dur, vel = 1) => {
  const b = bowed([hz(m)], dur, 1, 0.02), p = pluck(hz(m), dur, 1, 0.3);
  return (t) => (0.8 * b(t) + 0.6 * p(t)) * vel;
};
const swell = (dur, vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 300 + 4000 * (t / dur) ** 2, 1.4) * (t / dur) ** 2 * vel;
};

export const scoreBaroque = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const drums = buffer(len), bass = buffer(len), hc = buffer(len), str = buffer(len), fx = buffer(len), pad = buffer(len);
  const nBars = Math.round(songEnd / BAR_S);
  const E = BEAT_S / 2, S = BEAT_S / 4;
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
    // the strings, always there underneath
    addMono(str, t, BAR_S * 1.02, bowed(tones.map((m) => hz(m - 12)), BAR_S * 1.02, energy === 0 ? 0.16 : 0.08, 0.4), 0.4, 0.6);
    if (bar.stop) { addMono(fx, t, BAR_S, swell(BAR_S, 0.1), 0.5, 0.5); return; }
    if (energy >= 1) {
      // broken chords in sixteenths: 1-3-5-8-5-3-1-3 ... a little clockwork
      const pat = [0, 1, 2, 3, 2, 1, 0, 1];
      const arp = [...tones, tones[0] + 12];
      for (let i = 0; i < 16; i++) {
        const m = arp[pat[i % 8] % arp.length] - (i < 8 ? 0 : 0);
        addMono(hc, t + i * S, S * 1.6, harpsi(m, S * 1.6, i % 4 === 0 ? 0.36 : 0.24), i % 2 ? 0.6 : 0.4, i % 2 ? 0.4 : 0.6);
      }
      for (let i = 0; i < 8; i++) addMono(drums, t + i * E, 0.05, tick(i % 2 === 1, i % 2 ? 0.22 : 0.3), 0.55, 0.45);
    }
    if (energy >= 2) {
      // walking continuo: root, fifth, octave, a passing tone into the next bar
      const walk = [0, 7, 12, 7, 3, 7, 10, 11];
      walk.forEach((iv, i) => addMono(bass, t + i * E, E * 0.95, cello(root - 12 + iv, E * 0.95, i % 2 ? 0.6 : 0.85)));
      [0, 2].forEach((i) => addMono(drums, t + i * BEAT_S, 0.4, kick(0.85), 0.5, 0.5));
      [1, 3].forEach((i) => addMono(drums, t + i * BEAT_S, 0.3, clap(0.32), 0.45, 0.55));
    }
    if (energy >= 3) {
      [1, 3, 5, 7].forEach((i) => addMono(str, t + i * E, 0.4, pizz(tones[(i >> 1) % tones.length], 0.5), 0.3, 0.7));
      // descant: an octave up, a stepwise line over two bars
      const tn = tones.map((m) => m + 12);
      const line = b % 2 === 0 ? [[0, 2, tn[2] ?? tn[0]], [2, 1, (tn[2] ?? tn[0]) + 2], [3, 1, tn[2] ?? tn[0]], [4, 2, tn[1] ?? tn[0]], [6, 2, tn[0]]] : [[0, 3, tn[1] ?? tn[0]], [3, 1, tn[0]], [4, 4, tn[0] - 1]];
      line.forEach(([i, d, m]) => addMono(hc, t + i * E, d * E, harpsi(m, d * E, 0.3), 0.5, 0.5));
    }
    if (bar.build) {
      addMono(fx, t, BAR_S, swell(BAR_S, 0.12), 0.5, 0.5);
      // a run up the scale on the last half bar
      const scale = [0, 2, 3, 5, 7, 8, 10, 12].map((iv) => tones[0] + iv);
      scale.forEach((m, i) => addMono(hc, t + BAR_S / 2 + i * S, S * 1.4, harpsi(m, S * 1.4, 0.18 + 0.03 * i), 0.5, 0.5));
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.004 : 0.0015), cutoffAt: () => 1000, xfade: 0.25 });
  echo(hc, BEAT_S * 0.75 * 1000, 0.18);
  echo(str, BEAT_S * 0.5 * 1000, 0.1);

  const out = buffer(len);
  mix(out, drums, 1.0);
  mix(out, bass, 0.32);
  mix(out, hc, 0.9);
  mix(out, str, 1.0);
  mix(out, fx, 1);
  mix(out, pad, 1);
  [0, 1].forEach((ch) => {
    const h1 = biquad(), h2 = biquad();
    const src = out[ch];
    for (let i = 0; i < src.length; i++) src[i] += h2(h1(src[i], "hp", 2400), "hp", 2400) * 0.6;
  });
  for (let i = 0; i < out[0].length; i++) {
    out[0][i] = Math.tanh(out[0][i]);
    out[1][i] = Math.tanh(out[1][i]);
  }
  fadeTail(out, songEnd);
  normalize(out, -1);
  return out;
};
