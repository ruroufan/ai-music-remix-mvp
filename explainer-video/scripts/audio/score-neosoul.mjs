// "neosoul": a neo-soul score (used by 《痛苦》 — pain as an alarm, not a
// punishment) — another set of sounds: a laid-back kit that sits behind the
// beat (the snare late, the hats loose), a round finger bass sliding into
// its notes, a Rhodes playing ninth chords with a slow tremolo, a soft
// two-note "alarm" figure on a sine lead — and warm strings and a
// tambourine when it opens up.
//
// Per scene, `energy` decides what plays:
//   0  the Rhodes alone
//   1  + the bass, loose hats, the two-note alarm figure
//   2  + the lazy kick and the late snare on 2 and 4, a ghost-note snare
//   3  + strings, a tambourine on 2 and 4, the bass an octave up on the 1
// The alarm figure plays while the alarm is still a threat (hook … expand);
// from the turn on it's gone, and the Rhodes takes the top line.
// Between scenes: the bar before a scene with more energy, a rising filtered
// noise and a snare drag; the bar before a breakdown, a reverse swell.
import { CHORD_NOTES, SR, addMono, biquad, buffer, echo, hz, mix, noise, normalize, rand } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

const SWING = 0.12;
const LATE = 0.028; // how far behind the beat the snare lands (s)
const kick = (vel = 1) => {
  const lp = biquad();
  return (t) => lp(Math.sin(2 * Math.PI * (48 * t + 7 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 7) * Math.min(1, t / 0.003), "lp", 900) * vel;
};
const snare = (vel = 1) => {
  const bp = biquad(), hp = biquad();
  return (t) => (Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 28) * 0.5 + bp(noise(), "bp", 2400, 0.8) * Math.exp(-t * 16) + 0.35 * hp(noise(), "hp", 6000) * Math.exp(-t * 22)) * vel;
};
const hat = (vel = 1, open = false) => {
  const hp = biquad();
  return (t) => hp(noise(), "hp", 7500) * Math.exp(-t * (open ? 14 : 55)) * vel;
};
const tamb = (vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 7800, 1.2) * Math.min(1, t / 0.004) * Math.exp(-t * 18) * (1 + 0.5 * Math.sin(2 * Math.PI * 60 * t)) * vel;
};
// a finger bass: sine + a little second harmonic, sliding up into the note
const bassNote = (f, dur, vel = 1) => {
  let ph = 0;
  const lp = biquad();
  return (t) => {
    const g = f * (1 - 0.06 * Math.exp(-t * 30));
    ph = (ph + g / SR) % 1;
    const s = Math.sin(2 * Math.PI * ph) + 0.3 * Math.sin(4 * Math.PI * ph) + 0.12 * Math.sin(6 * Math.PI * ph);
    return lp(s, "lp", 1400) * Math.min(1, t / 0.008) * Math.exp(-t * 1.8) * Math.min(1, (dur - t) / 0.04) * vel;
  };
};
// a Rhodes tine: an FM bell that softens, with a slow tremolo
const rhodes = (f, dur, vel = 1, trem = 0) => {
  let pc = rand(), pm = rand();
  return (t) => {
    pm = (pm + f / SR) % 1;
    const idx = 1.6 * Math.exp(-t * 5) + 0.25;
    pc = (pc + f / SR) % 1;
    const s = Math.sin(2 * Math.PI * pc + idx * Math.sin(2 * Math.PI * pm)) + 0.15 * Math.sin(4 * Math.PI * pc) * Math.exp(-t * 10);
    return s * Math.min(1, t / 0.003) * Math.exp(-t * 1.1) * Math.min(1, (dur - t) / 0.08) * (1 - trem * 0.5 * (1 + Math.sin(2 * Math.PI * 4.5 * t))) * vel;
  };
};
// a soft sine lead, with vibrato after a moment
const lead = (f, dur, vel = 1) => {
  let ph = 0;
  return (t) => {
    ph = (ph + (f * (1 + 0.008 * Math.min(1, t / 0.2) * Math.sin(2 * Math.PI * 5.5 * t))) / SR) % 1;
    return (Math.sin(2 * Math.PI * ph) + 0.18 * Math.sin(6 * Math.PI * ph)) * Math.min(1, t / 0.02) * Math.min(1, (dur - t) / 0.06) * vel;
  };
};
// strings: detuned saws through a lowpass, slow attack
const strings = (freqs, dur, vel = 1) => {
  const lp = biquad();
  const ph = freqs.flatMap(() => [rand(), rand(), rand()]);
  return (t) => {
    let s = 0;
    freqs.forEach((f, i) => [-0.004, 0, 0.005].forEach((d, j) => { const k = i * 3 + j; ph[k] = (ph[k] + (f * (1 + d)) / SR) % 1; s += 2 * ph[k] - 1; }));
    return lp(s / (freqs.length * 3), "lp", 2200) * Math.min(1, t / 0.35) * Math.min(1, (dur - t) / 0.3) * vel;
  };
};
const riser = (dur, vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 400 + 5000 * (t / dur) ** 2, 1.5) * (t / dur) * vel;
};

const ALARM_SCENES = new Set(["hook", "title", "everyday", "huberman", "expand"]);

export const scoreNeosoul = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const drums = buffer(len), bass = buffer(len), keys = buffer(len), ld = buffer(len), str = buffer(len), fx = buffer(len), pad = buffer(len);
  const nBars = Math.round(songEnd / BAR_S);
  const S = BEAT_S / 4;
  const at16 = (t, i) => t + i * S + (i % 2 ? SWING * S : 0);
  const loose = () => (rand() - 0.5) * 0.012;
  const bars = Array.from({ length: nBars }, (_, b) => {
    const t = b * BAR_S;
    const k = sceneAt(t + 1e-4);
    const s = scenes[k], next = scenes[k + 1];
    const last = t + BAR_S >= s.end - 1e-4;
    return { t, id: s.id, chord: chordAt(t + 1e-4), energy: s.energy, build: last && next && next.energy > s.energy && next.energy >= 2, stop: last && next && next.energy === 0 && s.energy > 0 };
  });

  bars.forEach((bar, b) => {
    const { t, energy, chord, id } = bar;
    const notes = CHORD_NOTES[chord];
    const rootPc = notes[0] % 12;
    let root = rootPc + 36; if (root < 38) root += 12;
    const minor = notes.some((n) => (n - notes[0] + 120) % 12 === 3);
    // a ninth voicing: 3rd, 5th, 7th, 9th over the root, around middle C
    const vo = [minor ? 3 : 4, 7, minor ? 10 : 11, 14].map((iv) => { let m = rootPc + iv; while (m < 58) m += 12; while (m > 76) m -= 12; return m; }).sort((a, z) => a - z);
    // Rhodes: the chord on 1 (rolled), a push on the "and" of 2, every bar
    vo.forEach((m, i) => addMono(keys, t + i * 0.018, BAR_S * 0.55, rhodes(hz(m), BAR_S * 0.55, 0.11, energy >= 2 ? 0.4 : 0.2), 0.45 + 0.04 * i, 0.6 - 0.04 * i));
    vo.slice(1).forEach((m, i) => addMono(keys, at16(t, 6) + i * 0.012, BAR_S * 0.4, rhodes(hz(m), BAR_S * 0.4, 0.07, 0.3), 0.55, 0.45));
    if (!ALARM_SCENES.has(id) && energy >= 1 && b % 2 === 1) {
      // after the turn the Rhodes sings the top line instead of the alarm
      [[10, vo[3] + 2], [12, vo[3]], [14, vo[2]]].forEach(([i, m]) => addMono(keys, at16(t, i), S * 2, rhodes(hz(m), S * 2.5, 0.08), 0.5, 0.5));
    }
    if (bar.stop) { addMono(fx, t, BAR_S, riser(BAR_S, 0.1), 0.5, 0.5); return; }
    if (energy >= 1) {
      for (let i = 0; i < 16; i += 2) addMono(drums, at16(t, i) + loose(), 0.1, hat(i % 4 === 2 ? 0.28 : 0.18), 0.35, 0.65);
      if (b % 2 === 1) addMono(drums, at16(t, 14), 0.3, hat(0.16, true), 0.35, 0.65);
      const R = hz(root - 12);
      [[0, 6, 0], [7, 2, 7], [10, 4, 0], [14, 2, 10]].forEach(([i, d, iv]) => addMono(bass, at16(t, i), d * S, bassNote(R * 2 ** (iv / 12), d * S, i ? 0.7 : 0.9)));
      if (ALARM_SCENES.has(id) && b % 2 === 0) {
        // the alarm: two notes, a fifth then a minor third down, falling
        const hi = rootPc + 79 > 84 ? rootPc + 67 : rootPc + 79;
        [[0, 4, hi + 7], [4, 4, hi + 3], [8, 4, hi + 7], [12, 4, hi + 3]].forEach(([i, d, m]) => addMono(ld, at16(t, i), d * S, lead(hz(m), d * S, 0.09), 0.5, 0.5));
      }
    }
    if (energy >= 2) {
      [[0, 0.85], [7, 0.45], [10, 0.6]].forEach(([i, v]) => addMono(drums, at16(t, i), 0.5, kick(v), 0.5, 0.5));
      [4, 12].forEach((i) => addMono(drums, at16(t, i) + LATE, 0.3, snare(0.4), 0.5, 0.5));
      [9, 15].forEach((i) => addMono(drums, at16(t, i) + LATE, 0.12, snare(0.07), 0.45, 0.55));
    }
    if (energy >= 3) {
      addMono(str, t, BAR_S, strings(vo.map((m) => hz(m)), BAR_S, 0.12), 0.45, 0.55);
      [4, 12].forEach((i) => addMono(drums, at16(t, i) + LATE, 0.2, tamb(0.22), 0.7, 0.3));
      addMono(bass, at16(t, 0), S * 3, bassNote(hz(root), S * 3, 0.25));
    }
    if (bar.build) {
      addMono(fx, t, BAR_S, riser(BAR_S, 0.13), 0.5, 0.5);
      for (let i = 12; i < 16; i++) addMono(drums, at16(t, i) + LATE, 0.15, snare(0.08 + 0.04 * (i - 12)), 0.5, 0.5);
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy === 0 ? 0.004 : 0.0016), cutoffAt: () => 1100, xfade: 0.25 });
  echo(keys, BEAT_S * 0.75 * 1000, 0.22);
  echo(ld, BEAT_S * 0.5 * 1000, 0.35);
  echo(str, BEAT_S * 1000, 0.2);

  const out = buffer(len);
  mix(out, drums, 1.0);
  mix(out, bass, 0.16);
  mix(out, keys, 1.4);
  mix(out, ld, 1.2);
  mix(out, str, 1.3);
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
