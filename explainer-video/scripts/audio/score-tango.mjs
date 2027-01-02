// "tango": a tango nuevo score (used by 《欲望》 — a dark theatre, a contract
// signed with yourself) — another set of sounds: a bandoneon (paired reeds,
// bellows swell), a pizzicato contrabass, a marcato piano, the violin's
// chicharra scrape and a knock on the body of the bass (golpe) — and a
// violin line over it all when it peaks.
//
// Per scene, `energy` decides what plays:
//   0  the bandoneon alone, long chords
//   1  + the pizzicato contrabass on 1 and 3, a soft piano on the beats
//   2  + the 3-3-2 marcato (piano and bandoneon stabs), the chicharra on 2
//        and 4, the golpe
//   3  + the violin line, piano octaves in the bass, the arrastre — the
//        bandoneon dragging up into every bar
// Between scenes: the bar before a scene with more energy, the arrastre and
// a violin glissando; the bar before a breakdown, one tutti hit on 1 and
// silence.
import { CHORD_NOTES, SR, addMono, biquad, buffer, echo, hz, mix, noise, normalize, pianoNote, rand } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

// plucked string (Karplus–Strong) for the pizzicato bass
const pluck = (f, vel = 1, bright = 0.5, decay = 0.995) => {
  const n = Math.max(2, Math.round(SR / f));
  const buf = Float32Array.from({ length: n }, () => (rand() * 2 - 1) * vel);
  for (let k = 0; k < 2; k++) for (let i = 1; i < n; i++) buf[i] = buf[i] * bright + buf[i - 1] * (1 - bright);
  let i = 0;
  return () => {
    const v = buf[i];
    buf[i] = (v + buf[(i + 1) % n]) * 0.5 * decay;
    i = (i + 1) % n;
    return v;
  };
};
// pizzicato contrabass: a round fundamental with a plucked edge on top
const pizz = (f, vel = 1) => {
  const edge = pluck(f * 2, 0.25, 0.3, 0.99);
  return (t) => (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) + edge() * Math.exp(-t * 12)) * Math.min(1, t / 0.004) * Math.exp(-t * 3.2) * vel;
};
// bandoneon reed: two slightly detuned pulse-ish reeds, a reedy band-pass
// colour, the bellows swell; `attack` long for the arrastre
const reed = (f, dur, vel = 1, attack = 0.04, stab = false) => {
  const lp = biquad(), bp = biquad();
  let p1 = rand(), p2 = rand();
  return (t) => {
    p1 = (p1 + (f * 1.003) / SR) % 1;
    p2 = (p2 + (f * 0.997) / SR) % 1;
    const s = (p1 < 0.32 ? 1 : -0.47) + (p2 < 0.36 ? 1 : -0.56) + 0.4 * Math.sin(2 * Math.PI * p1);
    const env = stab ? Math.min(1, t / 0.008) * Math.exp(-t * 9) : Math.min(1, t / attack) * Math.min(1, (dur - t) / 0.06) * (0.85 + 0.15 * Math.sin(2 * Math.PI * 4.2 * t));
    const c = lp(s, "lp", 6500, 0.7);
    return (c * 0.7 + bp(c, "bp", 1250, 1.4) * 0.8) * env * vel;
  };
};
// violin: a saw with delayed vibrato and a body formant; `slide` semitones
// glide up from below
const violin = (f, dur, vel = 1, slide = 0) => {
  const lp = biquad(), bp = biquad();
  let ph = 0;
  return (t) => {
    const vib = 1 + 0.005 * Math.sin(2 * Math.PI * 5.6 * t) * Math.min(1, Math.max(0, (t - 0.15) / 0.3));
    const g = slide ? 2 ** ((-slide * Math.max(0, 1 - t / 0.25)) / 12) : 1;
    ph = (ph + (f * vib * g) / SR) % 1;
    const s = 2 * ph - 1;
    const env = Math.min(1, t / 0.07) * Math.min(1, (dur - t) / 0.08);
    const c = lp(s, "lp", 8000, 0.7);
    return (c * 0.6 + bp(c, "bp", 3200, 2) * 0.7) * env * vel;
  };
};
// chicharra: the bow scraping below the bridge, a short rasp
const chicharra = (vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 2900, 4) * (0.6 + 0.4 * Math.sign(Math.sin(2 * Math.PI * 60 * t))) * Math.min(1, t / 0.01) * Math.exp(-t * 14) * vel;
};
// golpe: a knock on the bass's body
const golpe = (vel = 1) => {
  const bp = biquad();
  return (t) => (Math.sin(2 * Math.PI * (120 + 80 * Math.exp(-t * 40)) * t) * Math.exp(-t * 28) + bp(noise(), "bp", 900, 1.5) * Math.exp(-t * 60) * 0.6) * vel;
};

export const scoreTango = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const band = buffer(len), bass = buffer(len), pno = buffer(len), vln = buffer(len), perc = buffer(len), pad = buffer(len);
  const nBars = Math.round(songEnd / BAR_S);
  const E = BEAT_S / 2; // an eighth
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
    const tones = [...new Set(notes.map((n) => n % 12))].map((p) => { let m = p; while (m < 57) m += 12; return m; }).sort((a, z) => a - z);

    if (bar.stop) {
      tones.forEach((m) => addMono(band, t, 0.5, reed(hz(m), 0.5, 0.2, 0.01, true), 0.5, 0.5));
      addMono(bass, t, 1.5, pizz(hz(root - 12), 0.7));
      pianoNote(pno, t, root, 0.3, 0.5);
      return;
    }
    // the bandoneon: long chords at 0, held through the bar
    if (energy <= 1) tones.forEach((m, i) => addMono(band, t, BAR_S, reed(hz(m), BAR_S, 0.07, 0.25), 0.4 + 0.1 * i, 0.6 - 0.1 * i));
    if (energy >= 1) {
      [0, 2].forEach((beat) => addMono(bass, t + beat * BEAT_S, BEAT_S * 1.6, pizz(hz(root - 12 + (beat ? 7 : 0)), 0.6)));
      if (energy === 1) [0, 1, 2, 3].forEach((beat) => tones.forEach((m) => pianoNote(pno, t + beat * BEAT_S, m, beat % 2 ? 0.05 : 0.08, 0.55)));
    }
    if (energy >= 2) {
      // 3-3-2: eighths 0, 3, 6 — marcato, everyone together
      [0, 3, 6].forEach((e, j) => {
        tones.forEach((m, i) => addMono(band, t + e * E, 0.4, reed(hz(m), 0.4, j ? 0.12 : 0.16, 0.01, true), 0.45 + 0.08 * i, 0.55 - 0.08 * i));
        pianoNote(pno, t + e * E, root + 12, 0.16, 0.45);
        tones.forEach((m) => pianoNote(pno, t + e * E, m, 0.09, 0.5));
      });
      [1, 3].forEach((beat) => addMono(perc, t + beat * BEAT_S, 0.25, chicharra(0.22), 0.6, 0.4));
      addMono(perc, t + 7 * E, 0.2, golpe(0.35), 0.5, 0.5);
      // a held bandoneon line under the marcato, an octave down
      addMono(band, t, BAR_S, reed(hz(tones[0] - 12), BAR_S, 0.05, 0.2), 0.5, 0.5);
    }
    if (energy >= 3) {
      pianoNote(pno, t, root, 0.2, 0.4);
      pianoNote(pno, t + 3 * E, root, 0.16, 0.4);
      // the arrastre: the bandoneon drags up into the downbeat of the next bar
      addMono(band, t + 3 * BEAT_S, BEAT_S, reed(hz(tones[0]), BEAT_S, 0.1, BEAT_S * 0.95), 0.5, 0.5);
      // the violin: a phrase over two bars from the chord tones
      const hi = tones.map((m) => m + 12);
      const phrase = b % 2 === 0
        ? [[0, 1.5, hi[2] ?? hi[0] + 7, 2], [1.5, 0.5, hi[1], 0], [2, 1, hi[0], 0], [3, 1, hi[0] - 1, 0]]
        : [[0, 0.75, hi[0] + 12, 3], [0.75, 0.75, hi[2] ?? hi[1], 0], [1.5, 0.5, hi[1], 0], [2, 2, hi[0], 0]];
      phrase.forEach(([at, d, m, slide]) => addMono(vln, t + at * BEAT_S, d * BEAT_S, violin(hz(m), d * BEAT_S, 0.09, slide), 0.6, 0.4));
    }
    if (bar.build) {
      addMono(band, t + 2 * BEAT_S, 2 * BEAT_S, reed(hz(tones[0]), 2 * BEAT_S, 0.12, 1.8 * BEAT_S), 0.5, 0.5);
      addMono(vln, t + 2 * BEAT_S, 2 * BEAT_S, violin(hz(tones[0] + 12), 2 * BEAT_S, 0.08, 12), 0.6, 0.4);
      [0, 1, 2, 3].forEach((k) => addMono(perc, t + (2 + k * 0.5) * BEAT_S, 0.2, golpe(0.15 + 0.06 * k), 0.5, 0.5));
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.004 : 0.002), cutoffAt: () => 800, xfade: 0.2 });
  echo(vln, BEAT_S * 0.75 * 1000, 0.18);
  echo(band, BEAT_S * 1000, 0.1);

  const out = buffer(len);
  mix(out, band, 1.3);
  mix(out, bass, 0.36);
  mix(out, pno, 1.0);
  mix(out, vln, 1.5);
  mix(out, perc, 1.8);
  mix(out, pad, 1);
  // a little air: the reeds' and bow's upper partials, lifted
  [0, 1].forEach((ch) => {
    const h1 = biquad(), h2 = biquad();
    const src = out[ch];
    for (let i = 0; i < src.length; i++) src[i] += h2(h1(src[i], "hp", 2400), "hp", 2400) * 4;
  });
  for (let i = 0; i < out[0].length; i++) {
    out[0][i] = Math.tanh(out[0][i]);
    out[1][i] = Math.tanh(out[1][i]);
  }
  fadeTail(out, songEnd);
  normalize(out, -1);
  return out;
};
