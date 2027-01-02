// "bluegrass": an Appalachian string band (used by 《三件就够》 — three
// things, done every week) — another set of sounds, all strings: a five-string
// banjo playing Scruggs-style forward rolls (three fingers, eighth notes, the
// high drone string ringing through), an upright bass walking boom-chick
// between root and fifth, a mandolin "chop" on 2 and 4, a flat-picked guitar
// strum, and a fiddle whose long bowed notes carry the big moments.
//
// Per scene, `energy` decides what plays:
//   0  guitar strums and a fiddle drone
//   1  + the upright bass and the mandolin chop
//   2  + the banjo rolls
//   3  + the fiddle melody and a guitar run into each bar
// The bar before a scene with more energy: a bass walk-up and a banjo roll
// that climbs; before a breakdown, the band stops on beat 3.
import { CHORD_NOTES, SR, SAW, TABLE_SIZE, addMono, biquad, buffer, echo, hz, mix, noise, normalize, reseed } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";
import { pluck } from "./pluck.mjs";

const DRONE = 67; // the banjo's short fifth string, open G4

// the mandolin chop: a muted, percussive chord
const chop = (vel = 1) => {
  const bp = biquad(), hp = biquad();
  return (t) => (bp(noise(), "bp", 2200, 1.5) * 0.7 + hp(noise(), "hp", 6000) * 0.4) * Math.exp(-t * 60) * vel;
};
// the upright bass: a round plucked sine with a bit of thump
const ubass = (f, dur, vel = 1) => (t) => (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 8)) * Math.exp(-t * 5) * Math.min(1, t / 0.004) * Math.min(1, (dur - t) / 0.03) * vel;
// the fiddle: a bowed saw pair with vibrato and a soft attack
const fiddle = (f, dur, vel = 1) => {
  let a = 0, b = 0;
  const lp = biquad(), bp = biquad();
  return (t) => {
    const vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5.6 * t) * Math.min(1, t / 0.3);
    a = (a + (f * vib) / SR) % 1; b = (b + (f * 1.004 * vib) / SR) % 1;
    const s = SAW[(a * TABLE_SIZE) | 0] + 0.6 * SAW[(b * TABLE_SIZE) | 0] + 0.03 * noise();
    return (lp(s, "lp", 3800) * 0.7 + bp(s, "bp", 2800, 2) * 0.5) * Math.min(1, t / 0.08) * Math.min(1, (dur - t) / 0.12) * vel;
  };
};

export const scoreBluegrass = (ep, tl, fps) => {
  reseed(63);
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const banjo = buffer(len), gtr = buffer(len), mando = buffer(len), low = buffer(len), fid = buffer(len), pad = buffer(len);
  const nBars = Math.round(songEnd / BAR_S);
  const E = BEAT_S / 2;
  for (let b = 0; b < nBars; b++) {
    const t = b * BAR_S;
    const k = sceneAt(t + 1e-4);
    const s = scenes[k], next = scenes[k + 1];
    const energy = s.energy;
    const last = t + BAR_S >= s.end - 1e-4;
    const build = last && next && next.energy > energy;
    const stop = last && next && next.energy < energy;
    for (let half = 0; half < 2; half++) {
      const th = t + half * 2 * BEAT_S;
      const chord = chordAt(th + 1e-4);
      const notes = CHORD_NOTES[chord];
      let root = (notes[0] % 12) + 36; if (root > 45) root -= 12;
      const fifth = root + 7;
      const tones = [...new Set(notes.map((n) => n % 12))].map((p) => { let m = p; while (m < 55) m += 12; return m; }).sort((a, z) => a - z);
      const cut = stop && half === 1;
      // guitar: bass note on the beat, strum on the "and"
      [0, 1].forEach((bt) => {
        if (cut && bt === 1) return;
        const at = th + bt * BEAT_S;
        pluck(gtr, at, bt ? fifth + 12 : root + 12, 0.35, 0.4, { decay: 0.994, bright: 0.4, dur: 0.6 });
        tones.forEach((m, j) => pluck(gtr, at + E + j * 0.008, m - 12 + 12, 0.14, 0.35 + 0.05 * j, { decay: 0.992, bright: 0.6, dur: 0.35 }));
      });
      if (energy === 0) { if (half === 0) addMono(fid, th, 2 * BEAT_S * 2, fiddle(hz(tones[0] + 12), 4 * BEAT_S, 0.035), 0.6, 0.4); continue; }
      // bass: root on 1, fifth on 2 (a walk-up before a lift)
      if (!(cut)) {
        addMono(low, th, BEAT_S * 0.9, ubass(hz(root), BEAT_S * 0.9, 0.8), 0.5, 0.5);
        const walk = build && half === 1;
        addMono(low, th + BEAT_S, BEAT_S * 0.9, ubass(hz(walk ? root + 2 : fifth - 12), BEAT_S * 0.9, 0.75), 0.5, 0.5);
        if (walk) addMono(low, th + 1.5 * BEAT_S, E * 0.9, ubass(hz(root + 4), E * 0.9, 0.7), 0.5, 0.5);
      } else addMono(low, th, BEAT_S * 1.5, ubass(hz(root), BEAT_S * 1.5, 0.85), 0.5, 0.5);
      // mandolin chop on the backbeat (beat 2 and 4 of the bar)
      if (!cut) addMono(mando, th + BEAT_S, 0.1, chop(0.5), 0.7, 0.3);
      if (energy >= 2 && !cut) {
        // the forward roll: thumb–index–middle over eight eighths, drone on top
        const roll = [tones[0], tones[1] ?? tones[0] + 4, DRONE, tones[2] ?? tones[0] + 7, tones[0] + 12, DRONE, tones[1] + 12 > 79 ? tones[1] : tones[1] + 12, DRONE];
        const climb = build && half === 1;
        for (let i = 0; i < 4; i++) {
          const m = climb ? tones[0] + 12 + [0, 2, 4, 7][i] : roll[(half * 4 + i) % 8];
          pluck(banjo, th + i * E, m, 0.2 + (i === 0 ? 0.05 : 0), i % 2 ? 0.7 : 0.55, { decay: 0.985, bright: 0.95, dur: 0.5 });
        }
      }
      if (energy >= 3) {
        // the fiddle takes the tune: a long note on the chord's top, a pickup
        const top = tones[tones.length - 1] + 12;
        addMono(fid, th, 1.5 * BEAT_S, fiddle(hz(top), 1.5 * BEAT_S, 0.05), 0.35, 0.65);
        addMono(fid, th + 1.5 * BEAT_S, E, fiddle(hz(top - (half ? 3 : 2)), E, 0.045), 0.35, 0.65);
        if (half === 1) [0, 2, 4].forEach((d, j) => pluck(gtr, th + 1.5 * BEAT_S + j * (E / 3), root + 12 + d, 0.18, 0.4, { decay: 0.99, bright: 0.6, dur: 0.3 }));
      }
    }
  }

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.002 : 0.0008), cutoffAt: () => 1000, xfade: 0.2 });
  echo(fid, 180, 0.2);
  echo(banjo, 120, 0.12);

  const out = buffer(len);
  mix(out, gtr, 1.0);
  mix(out, banjo, 1.0);
  mix(out, mando, 1.0);
  mix(out, low, 0.2);
  mix(out, fid, 1.0);
  mix(out, pad, 1);
  for (const ch of out) {
    const a = biquad(), b2 = biquad();
    for (let i = 0; i < ch.length; i++) ch[i] += 0.5 * b2(a(ch[i], "hp", 2500), "hp", 2500);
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
