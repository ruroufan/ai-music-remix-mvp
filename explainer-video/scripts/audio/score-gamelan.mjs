// "gamelan": a Javanese gamelan (used by 《长期主义》 — the same cycle, over
// and over, with a layer added each time) — another set of sounds: bronze.
// Keyed metallophones (saron) play the balungan, the core melody, in steady
// quarter notes; the bonang's kettles interlock in eighths; the small peking
// doubles the melody an octave up; kenong and kempul kettles mark the half
// and quarter points of the cycle; the great gong closes every four bars.
// Every instrument is a pair tuned a few hertz apart ("ombak"), so the bronze
// beats and shimmers. A kendang hand drum keeps the time.
//
// The notes are pelog-ish: chord tones from the episode's moods, taken from a
// five-note A-minor pentatonic (A C D E G).
//
// Per scene, `energy` decides what plays:
//   0  gong + saron in half notes
//   1  + kenong and kempul, saron in quarters, a light kendang
//   2  + the interlocking bonang
//   3  + the peking doubling the melody, a fuller kendang
// The bar before a scene with more energy: the kendang speeds up (ngelik).
import { CHORD_NOTES, addMono, biquad, buffer, echo, hz, mix, noise, normalize } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

const PENTA = [0, 3, 5, 7, 10].map((p) => (p + 9) % 12); // A C D E G
const inScale = (m) => PENTA.includes(((m % 12) + 12) % 12);

// a bronze bar / kettle: inharmonic partials, a detuned twin for the shimmer
const bronze = (f, vel = 1, ring = 1.6, parts = [[1, 1], [2.76, 0.35], [5.4, 0.2], [8.93, 0.14], [13.3, 0.08]], ombak = 5) => (t) => {
  let s = 0;
  for (const [r, g] of parts) {
    const d = Math.exp(-t / (ring / Math.sqrt(r)));
    s += (Math.sin(2 * Math.PI * f * r * t) + Math.sin(2 * Math.PI * (f * r + ombak) * t)) * 0.5 * g * d;
  }
  return s * Math.min(1, t / 0.002) * vel;
};
// the gong: low, long, slowly swelling beat
const gong = (f, vel = 1) => (t) => {
  const b = 1 + 0.5 * Math.sin(2 * Math.PI * 1.2 * t);
  return (Math.sin(2 * Math.PI * f * t) * b + Math.sin(2 * Math.PI * f * 2.02 * t) * 0.3 + Math.sin(2 * Math.PI * f * 2.98 * t) * 0.12) * Math.exp(-t / 3.5) * Math.min(1, t / 0.03) * vel;
};
// kendang: dhung (low, bent) and tak (slap)
const dhung = (vel = 1) => (t) => Math.sin(2 * Math.PI * (110 - 40 * Math.min(1, t * 8)) * t) * Math.exp(-t * 14) * vel;
const tak = (vel = 1) => {
  const bp = biquad(), hp = biquad();
  return (t) => (bp(noise(), "bp", 1400, 1.5) + hp(noise(), "hp", 5000) * 1.4) * Math.exp(-t * 40) * vel;
};

const pick = (chord, around) => {
  const pcs = new Set(CHORD_NOTES[chord].map((n) => n % 12));
  const cands = [];
  for (let m = around - 7; m <= around + 7; m++) if (inScale(m)) cands.push(m);
  const inChord = cands.filter((m) => pcs.has(m % 12));
  const pool = inChord.length ? inChord : cands;
  return pool.reduce((b, m) => (Math.abs(m - around) < Math.abs(b - around) ? m : b), pool[0]);
};

export const scoreGamelan = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 5;
  const saron = buffer(len), bonang = buffer(len), peking = buffer(len), kettles = buffer(len), gongs = buffer(len), drum = buffer(len), pad = buffer(len);
  const nBars = Math.round(songEnd / BAR_S);
  const E = BEAT_S / 2;
  // a fixed balungan contour, one note per beat, over a four-bar cycle
  const CONTOUR = [0, 2, 1, 3, 2, 4, 3, 1, 0, 1, 3, 2, 4, 3, 2, 0];
  for (let b = 0; b < nBars; b++) {
    const t = b * BAR_S;
    const k = sceneAt(t + 1e-4);
    const s = scenes[k], next = scenes[k + 1];
    const energy = s.energy;
    const last = t + BAR_S >= s.end - 1e-4;
    const build = last && next && next.energy > energy;
    const root = CHORD_NOTES[chordAt(t + 1e-4)][0] % 12;
    const cyc = b % 4;
    // saron: the core melody
    const notes = [];
    for (let i = 0; i < 4; i++) {
      const chord = chordAt(t + i * BEAT_S + 1e-4);
      const around = 64 + CONTOUR[cyc * 4 + i] * 2 - 3;
      notes.push(pick(chord, around));
    }
    notes.forEach((m, i) => {
      if (energy === 0 && i % 2) return;
      addMono(saron, t + i * BEAT_S, 2.2, bronze(hz(m), 0.32, 1.3), 0.55, 0.45);
    });
    // gong at the end of the cycle (on the first beat of the next)
    if (cyc === 0) addMono(gongs, t, 7, gong(hz(33 + ((root - 9 + 12) % 12 > 6 ? 0 : 0)), 0.55), 0.5, 0.5);
    if (energy >= 1) {
      // kenong on beat 3 and kempul on beat 2/4 of alternate bars
      addMono(kettles, t + 2 * BEAT_S, 2.5, bronze(hz(notes[2] - 12), 0.25, 1.8, [[1, 1], [2.0, 0.4], [4.1, 0.1]], 3), 0.4, 0.6);
      if (cyc % 2 === 1) addMono(kettles, t + 1 * BEAT_S, 3, bronze(hz(notes[1] - 24), 0.3, 2.2, [[1, 1], [2.4, 0.3]], 2), 0.6, 0.4);
      // kendang: dhung on 1, tak on the "and" of 2 and 4
      addMono(drum, t, 0.3, dhung(0.55), 0.5, 0.5);
      addMono(drum, t + 1.5 * BEAT_S, 0.15, tak(0.18), 0.45, 0.55);
      addMono(drum, t + 3.5 * BEAT_S, 0.15, tak(0.18), 0.55, 0.45);
      if (energy >= 3) {
        addMono(drum, t + 2 * BEAT_S, 0.3, dhung(0.4), 0.5, 0.5);
        [0.5, 1, 2.5, 3].forEach((x) => addMono(drum, t + x * BEAT_S, 0.12, tak(0.12), 0.5, 0.5));
      }
    }
    if (energy >= 2) {
      // bonang: two players interlocking on the eighths, around the next note
      for (let i = 0; i < 8; i++) {
        const target = notes[Math.min(3, (i >> 1) + 1)] ?? notes[3];
        const m = pick(chordAt(t + i * E + 1e-4), target + 12 + (i % 2 ? 2 : -1));
        addMono(bonang, t + i * E, 1.2, bronze(hz(m), 0.13, 0.7, [[1, 1], [3.9, 0.25], [7.8, 0.15], [11.6, 0.08]], 4), i % 2 ? 0.75 : 0.25, i % 2 ? 0.25 : 0.75);
      }
    }
    if (energy >= 3) notes.forEach((m, i) => addMono(peking, t + i * BEAT_S + E, 1.2, bronze(hz(m + 24), 0.12, 0.8), 0.35, 0.65));
    if (build) for (let i = 0; i < 8; i++) addMono(drum, t + BAR_S / 2 + i * (E / 2), 0.12, i % 2 ? tak(0.1 + 0.03 * i) : dhung(0.2 + 0.03 * i), 0.5, 0.5);
  }

  renderPad(pad, { chordAt, levelAt: (t) => 0.0012 + 0.0005 * scenes[sceneAt(t)].energy, cutoffAt: () => 900, xfade: 0.3 });
  echo(saron, 260, 0.25); echo(bonang, 340, 0.2); echo(peking, 420, 0.2); echo(gongs, 500, 0.2);

  const out = buffer(len);
  mix(out, saron, 1.0);
  mix(out, bonang, 1.0);
  mix(out, peking, 1.0);
  mix(out, kettles, 1.0);
  mix(out, gongs, 1.0);
  mix(out, drum, 1.0);
  mix(out, pad, 1);
  for (const ch of out) {
    const a = biquad(), b2 = biquad();
    for (let i = 0; i < ch.length; i++) ch[i] += 4.5 * b2(a(ch[i], "hp", 2500), "hp", 2500);
  }
  normalize(out, -3);
  for (let i = 0; i < out[0].length; i++) {
    out[0][i] = Math.tanh(1.2 * out[0][i]);
    out[1][i] = Math.tanh(1.2 * out[1][i]);
  }
  fadeTail(out, songEnd);
  normalize(out, -1);
  return out;
};
