// "cumbia": a cumbia score (used by 《杠杆》 — the work that keeps working;
// small pushes, compounding) — another set of sounds: the güira scraping
// every 8th (a long scrape and a short one), conga tumbao with an open slap
// on the "and" of 4, a cowbell, the bass on 1 and 3 — and an accordion:
// chords on the off-beats, and a reedy tune when it opens up.
//
// Per scene, `energy` decides what plays:
//   0  the accordion's chords alone, held
//   1  + güira, congas, the bass on 1 and 3
//   2  + a soft kick, the cowbell on the beats, accordion off-beat chops
//   3  + the accordion tune, the bass walking up into each bar
// Between scenes: the bar before a scene with more energy, a rising filtered
// noise and a conga roll; the bar before a breakdown, a reverse swell.
import { CHORD_NOTES, SR, addMono, biquad, buffer, echo, hz, mix, noise, normalize, rand } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

const kick = (vel = 1) => {
  const lp = biquad();
  return (t) => lp(Math.sin(2 * Math.PI * (50 * t + 7 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 11) * Math.min(1, t / 0.003), "lp", 800) * vel;
};
// the güira: a metal scraper — bandpassed noise with a ribbed amplitude
const guira = (dur, vel = 1) => {
  const bp = biquad(), hp = biquad();
  return (t) => {
    const rib = 0.55 + 0.45 * Math.sin(2 * Math.PI * 95 * t);
    return hp(bp(noise(), "bp", 6500, 1.2), "hp", 3500) * rib * Math.min(1, t / 0.01) * Math.min(1, (dur - t) / 0.015) * Math.exp(-t * 3) * vel;
  };
};
// a conga: a pitched membrane; `slap` brighter and shorter
const conga = (f, vel = 1, slap = false) => {
  let ph = 0;
  const bp = biquad();
  return (t) => {
    ph = (ph + (f * (1 + 0.25 * Math.exp(-t * 40))) / SR) % 1;
    const body = Math.sin(2 * Math.PI * ph) * Math.exp(-t * (slap ? 22 : 12));
    const skin = bp(noise(), "bp", slap ? 2600 : 1200, 1.5) * Math.exp(-t * (slap ? 60 : 90));
    return (body + (slap ? 0.9 : 0.35) * skin) * Math.min(1, t / 0.001) * vel;
  };
};
const cowbell = (vel = 1) => {
  const bp = biquad();
  return (t) => bp(Math.sign(Math.sin(2 * Math.PI * 560 * t)) + Math.sign(Math.sin(2 * Math.PI * 845 * t)), "bp", 800, 2.5) * Math.exp(-t * 16) * vel;
};
const bassNote = (f, dur, vel = 1) => {
  let ph = 0;
  const lp = biquad();
  return (t) => {
    ph = (ph + f / SR) % 1;
    const s = Math.sin(2 * Math.PI * ph) + 0.35 * Math.sin(4 * Math.PI * ph) + 0.12 * Math.sin(6 * Math.PI * ph);
    return lp(s, "lp", 1200) * Math.min(1, t / 0.006) * Math.exp(-t * 2.5) * Math.min(1, (dur - t) / 0.03) * vel;
  };
};
// an accordion reed: two slightly detuned pulse-ish waves through a lowpass, with bellows swell
const reed = (freqs, dur, vel = 1, swell = 0.04) => {
  const lp = biquad();
  const ph = freqs.flatMap(() => [rand(), rand()]);
  return (t) => {
    let s = 0;
    freqs.forEach((f, i) => [0, 0.0045].forEach((d, j) => {
      const k = i * 2 + j;
      ph[k] = (ph[k] + (f * (1 + d)) / SR) % 1;
      s += (ph[k] < 0.32 ? 1 : -0.47) + 0.3 * Math.sin(2 * Math.PI * ph[k]);
    }));
    return lp(s / (freqs.length * 2), "lp", 3000) * Math.min(1, t / swell) * Math.min(1, (dur - t) / 0.04) * (1 + 0.04 * Math.sin(2 * Math.PI * 6 * t)) * vel;
  };
};
const riser = (dur, vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 400 + 5000 * (t / dur) ** 2, 1.5) * (t / dur) * vel;
};

export const scoreCumbia = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const drums = buffer(len), bass = buffer(len), acc = buffer(len), tune = buffer(len), fx = buffer(len), pad = buffer(len);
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
    if (energy === 0 || energy === 1) addMono(acc, t, BAR_S * 0.95, reed(tones.map((m) => hz(m)), BAR_S * 0.95, 0.12, 0.3), 0.45, 0.55);
    if (bar.stop) { addMono(fx, t, BAR_S, riser(BAR_S, 0.12), 0.5, 0.5); return; }
    if (energy >= 1) {
      for (let i = 0; i < 8; i++) addMono(drums, t + i * E, i % 2 ? E * 0.4 : E * 0.85, guira(i % 2 ? E * 0.4 : E * 0.85, i % 2 ? 0.28 : 0.42), 0.6, 0.4);
      // tumbao: muted tones on 1 and 3, a slap on the "and" of 2, open tones on 4 and its "and"
      [[0, 210, 0.35, false], [2, 210, 0.3, false], [3, 330, 0.5, true], [6, 180, 0.5, false], [7, 180, 0.55, false]].forEach(([i, f, v, sl]) => addMono(drums, t + i * E, 0.4, conga(f, v, sl), 0.4, 0.6));
      const R = hz(root - 12);
      addMono(bass, t, BEAT_S * 1.6, bassNote(R, BEAT_S * 1.6, 0.9));
      addMono(bass, t + 2 * BEAT_S, BEAT_S * 1.6, bassNote(R * 2 ** (7 / 12), BEAT_S * 1.6, 0.8));
    }
    if (energy >= 2) {
      [0, 2].forEach((i) => addMono(drums, t + i * BEAT_S, 0.4, kick(0.7), 0.5, 0.5));
      [0, 1, 2, 3].forEach((i) => addMono(drums, t + i * BEAT_S, 0.2, cowbell(i === 0 ? 0.16 : 0.1), 0.35, 0.65));
      [1, 3, 5, 7].forEach((i) => addMono(acc, t + i * E, E * 0.7, reed(tones.map((m) => hz(m)), E * 0.7, 0.11, 0.01), 0.45, 0.55));
    }
    if (energy >= 3) {
      // the tune: an arpeggio up and a falling answer over two bars
      const tn = tones.map((m) => m + 12);
      const line = b % 2 === 0 ? [[0, 1, tn[0]], [1, 1, tn[1] ?? tn[0]], [2, 2, tn[2] ?? tn[0]], [4, 1, tn[1] ?? tn[0]], [5, 3, tn[2] ?? tn[0]]] : [[0, 2, (tn[2] ?? tn[0]) + 2], [2, 1, tn[2] ?? tn[0]], [3, 1, tn[1] ?? tn[0]], [4, 4, tn[0]]];
      line.forEach(([i, d, m]) => addMono(tune, t + i * E, d * E, reed([hz(m)], d * E, 0.13, 0.015), 0.55, 0.45));
      [[6, 0], [7, 2]].forEach(([i, iv]) => addMono(bass, t + i * E, E * 0.9, bassNote(hz(root - 12 + 9 + iv), E * 0.9, 0.5)));
    }
    if (bar.build) {
      addMono(fx, t, BAR_S, riser(BAR_S, 0.14), 0.5, 0.5);
      for (let i = 0; i < 8; i++) addMono(drums, t + BAR_S / 2 + i * (E / 2), 0.2, conga(200 + 20 * i, 0.2 + 0.05 * i), 0.5, 0.5);
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.004 : 0.0015), cutoffAt: () => 1000, xfade: 0.25 });
  echo(tune, BEAT_S * 0.75 * 1000, 0.25);
  echo(acc, BEAT_S * 0.5 * 1000, 0.12);

  const out = buffer(len);
  mix(out, drums, 1.0);
  mix(out, bass, 0.19);
  mix(out, acc, 1.2);
  mix(out, tune, 1.2);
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
