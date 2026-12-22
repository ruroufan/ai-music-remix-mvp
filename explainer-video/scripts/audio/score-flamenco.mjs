// "flamenco": a rumba flamenca score (used by 《情绪》 — the fire, and the
// three seconds you hold it) — another set of sounds: a nylon-string
// guitar (Karplus–Strong, strummed string by string) playing the rumba
// pattern — a bass stroke, a muted golpe on the 2 and the 4, up-strokes on
// the "and"s — with rasgueado bursts (four fingers flicking out) leading
// into the bar; palmas (sordas cupped and soft, fuertes sharp and bright);
// a cajón (a low thump and a slap); a plucked bass on the root; and a
// picked falseta on top over the Andalusian cadence (Am G F E).
//
// Per scene, `energy` decides what plays:
//   0  the guitar alone, one slow strum a bar, let ring
//   1  + palmas sordas on the off-beats, a soft strum on 1 and 3
//   2  + the cajón, the full rumba strum, the bass on the root
//   3  + palmas fuertes, a rasgueado into each bar and the falseta
// Between scenes: the bar before a scene with more energy, a rising swell
// and a rasgueado roll; the bar before a breakdown, a swell alone.
import { CHORD_NOTES, SR, addMono, biquad, buffer, echo, hz, mix, noise, normalize } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

// a nylon string: Karplus–Strong, a soft thumb attack, warm decay
const nylon = (f, dur, vel = 1, mute = false) => {
  const n = Math.max(2, Math.round(SR / f));
  const buf = new Float32Array(n);
  const lp0 = biquad();
  for (let i = 0; i < n; i++) buf[i] = lp0(noise(), "lp", 3200);
  let idx = 0;
  const damp = mute ? 0.47 : 0.4975;
  const lp = biquad();
  return (t) => {
    const a = buf[idx], b = buf[(idx + 1) % n];
    buf[idx] = (a + b) * damp;
    idx = (idx + 1) % n;
    return lp(a, "lp", mute ? 1400 : 4200) * vel * Math.min(1, (dur - t) / 0.03);
  };
};
// a strum: the strings one after another, `dir` 1 down (low → high) / -1 up
const strum = (out, t0, midis, dur, vel, dir = 1, spread = 0.012, mute = false, pan = 0.5) => {
  const ms = dir > 0 ? midis : [...midis].reverse();
  ms.forEach((m, i) => addMono(out, t0 + i * spread, dur, nylon(hz(m), dur, vel * (dir > 0 ? 1 : 0.8), mute), 1 - pan, pan));
  if (mute) {
    const bp = biquad();
    addMono(out, t0, 0.05, (t) => bp(noise(), "bp", 900, 1.2) * Math.exp(-t * 90) * vel * 0.8, 1 - pan, pan);
  }
};
// palmas: a clap — `fuerte` bright and sharp, `sorda` cupped and dull
const palma = (fuerte = true, vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", fuerte ? 2600 : 900, fuerte ? 1.4 : 1) * (Math.exp(-t * (fuerte ? 70 : 45)) + (t > 0.006 ? 0.5 * Math.exp(-(t - 0.006) * 80) : 0)) * vel;
};
// cajón: the bass (a low thump) and the slap (a box edge, snare wires)
const cajonBass = (vel = 1) => {
  const lp = biquad();
  return (t) => lp(Math.sin(2 * Math.PI * (70 * t + 4 * (1 - Math.exp(-t * 40)))) * Math.exp(-t * 14) + 0.2 * noise() * Math.exp(-t * 60), "lp", 500) * vel;
};
const cajonSlap = (vel = 1) => {
  const bp = biquad(), hp = biquad();
  return (t) => (bp(noise(), "bp", 1800, 0.8) * Math.exp(-t * 30) + 0.4 * hp(noise(), "hp", 4000) * Math.exp(-t * 18) + 0.4 * Math.sin(2 * Math.PI * 220 * t) * Math.exp(-t * 40)) * vel;
};
const bassNote = (f, dur, vel = 1) => {
  const p = nylon(f, dur, 1);
  let ph = 0;
  const lp = biquad();
  return (t) => {
    ph = (ph + f / SR) % 1;
    return lp(0.7 * Math.sin(2 * Math.PI * ph) * Math.exp(-t * 3) + 0.6 * p(t), "lp", 900) * Math.min(1, t / 0.004) * Math.min(1, (dur - t) / 0.03) * vel;
  };
};
const swell = (dur, vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 300 + 4000 * (t / dur) ** 2, 1.4) * (t / dur) ** 2 * vel;
};

export const scoreFlamenco = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const drums = buffer(len), bass = buffer(len), gtr = buffer(len), lead = buffer(len), fx = buffer(len), pad = buffer(len);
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
    const voicing = notes.map((n) => (n < 40 ? n + 12 : n)).map((n) => n + 12).filter((n, i, a) => a.indexOf(n) === i).sort((a, z) => a - z);
    const root = notes[0] % 12;
    let bassM = root + 36; if (bassM < 38) bassM += 12;
    if (bar.stop) { addMono(fx, t, BAR_S, swell(BAR_S, 0.1), 0.5, 0.5); strum(gtr, t, voicing, BAR_S, 0.32, 1, 0.03); return; }
    if (energy === 0) strum(gtr, t, voicing, BAR_S, 0.4, 1, 0.035);
    if (energy === 1) {
      strum(gtr, t, voicing, BEAT_S * 2, 0.32, 1, 0.022);
      strum(gtr, t + 2 * BEAT_S, voicing, BEAT_S * 2, 0.26, 1, 0.022);
      [1, 3, 5, 7].forEach((i) => addMono(drums, t + i * E, 0.12, palma(false, 0.3), 0.4, 0.6));
    }
    if (energy >= 2) {
      // rumba: 1 down · 2 golpe · &2 up · 3 down · &3 up · 4 golpe · &4 up
      const pat = [[0, 1, false, 0.42], [2, 1, true, 0.34], [3, -1, false, 0.26], [4, 1, false, 0.36], [5, -1, false, 0.24], [6, 1, true, 0.34], [7, -1, false, 0.26]];
      pat.forEach(([i, d, m, v]) => strum(gtr, t + i * E, voicing, m ? 0.08 : E * 1.6, v, d, 0.009, m, 0.55));
      addMono(bass, t, BEAT_S * 1.5, bassNote(hz(bassM - 12), BEAT_S * 1.5, 0.9));
      addMono(bass, t + 2 * BEAT_S, BEAT_S * 1.2, bassNote(hz(bassM - 12 + 7), BEAT_S * 1.2, 0.7));
      addMono(bass, t + 3.5 * BEAT_S, E, bassNote(hz(bassM - 12), E, 0.6));
      // cajón: bass on 1 and the "and" of 2, slap on 2 and 4
      [[0, 0.9], [3, 0.6]].forEach(([i, v]) => addMono(drums, t + i * E, 0.4, cajonBass(v), 0.5, 0.5));
      [[2, 0.5], [6, 0.55], [7, 0.18]].forEach(([i, v]) => addMono(drums, t + i * E, 0.3, cajonSlap(v), 0.45, 0.55));
      [1, 3, 5, 7].forEach((i) => addMono(drums, t + i * E, 0.12, palma(false, 0.22), 0.35, 0.65));
    }
    if (energy >= 3) {
      // palmas fuertes on 2 and 4, a doubled clap the "and" before
      [2, 6].forEach((i) => addMono(drums, t + i * E, 0.12, palma(true, 0.42), 0.6, 0.4));
      [5].forEach((i) => addMono(drums, t + i * E, 0.12, palma(true, 0.25), 0.62, 0.38));
      // rasgueado into the bar: four fingers flicking out, a 32nd apart
      if (b % 2 === 1) for (let i = 0; i < 4; i++) strum(gtr, t + BAR_S - E + i * (E / 4), voicing, E / 2, 0.16 + 0.05 * i, 1, 0.004);
      // the falseta: a picked line over two bars, a Phrygian turn down to the chord
      const top = voicing[voicing.length - 1];
      const line = b % 2 === 0 ? [[0, 1, top + 3], [1, 1, top + 1], [2, 1, top], [3, 1, top - 2], [4, 2, top + 1], [6, 2, top]] : [[0, 2, top - 2], [2, 1, top - 4], [3, 1, top - 2], [4, 1, top - 4], [5, 3, top - 5]];
      line.forEach(([i, d, m]) => addMono(lead, t + i * E, d * E * 1.3, nylon(hz(m), d * E * 1.3, 0.55), 0.4, 0.6));
    }
    if (bar.build) {
      addMono(fx, t, BAR_S, swell(BAR_S, 0.12), 0.5, 0.5);
      for (let i = 0; i < 8; i++) strum(gtr, t + BAR_S / 2 + i * (E / 2), voicing, E / 2, 0.1 + 0.03 * i, i % 2 ? -1 : 1, 0.004);
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.004 : 0.0015), cutoffAt: () => 1000, xfade: 0.25 });
  echo(lead, BEAT_S * 0.75 * 1000, 0.22);
  echo(gtr, BEAT_S * 0.5 * 1000, 0.08);

  const out = buffer(len);
  mix(out, drums, 1.0);
  mix(out, bass, 0.3);
  mix(out, gtr, 1.25);
  mix(out, lead, 1.2);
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
