// "ukulele" (style sample A · 纸片拼贴): bright, hand-made. Strummed ukulele
// (island strum D-DU-UDU), plucked upright bass, glockenspiel answering each
// keyword, hand claps, shaker and a soft kick. 116 BPM, C major I–V–vi–IV.
import { SR, addMono, buffer, echo, hz, noise, normalize, biquad } from "./lib.mjs";
import { pluck } from "./pluck.mjs";

const UKE = { C: [67, 60, 64, 72], G: [67, 62, 71, 74], Am: [69, 60, 64, 72], F: [69, 60, 65, 72] }; // re-entrant GCEA voicings
const BASS = { C: 36, G: 31, Am: 33, F: 29 };
const PROG = ["C", "G", "Am", "F"];
const MELODY = [76, 79, 81, 79, 76, 74, 72, 74]; // glock answer, pentatonic

const glock = (out, t0, midi, g, pan) =>
  addMono(out, t0, 1.6, (t) => {
    const f = hz(midi);
    return g * Math.exp(-t * 3.2) * (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 9) + 0.18 * Math.sin(2 * Math.PI * f * 5.4 * t) * Math.exp(-t * 18));
  }, 1 - pan, pan);

const clap = (out, t0, g) => {
  const bp = biquad();
  addMono(out, t0, 0.25, (t) => {
    const e = [0, 0.011, 0.022].reduce((s, d) => s + (t >= d ? Math.exp(-(t - d) * (d === 0.022 ? 18 : 140)) : 0), 0);
    return bp(noise(), "bp", 1400, 1.2) * e * g;
  }, 0.9, 1);
};
const shaker = (out, t0, g) => { const hp = biquad(); addMono(out, t0, 0.08, (t) => hp(noise(), "hp", 6000) * Math.exp(-t * 60) * g * Math.min(1, t / 0.01), 0.6, 1); };
const kick = (out, t0, g) => addMono(out, t0, 0.35, (t) => Math.sin(2 * Math.PI * (52 * t + 60 * (1 - Math.exp(-t * 30)) / 30)) * Math.exp(-t * 9) * g);
const slap = (out, t0, g) => { const lp = biquad(); addMono(out, t0, 0.12, (t) => lp(noise(), "lp", 2400) * Math.exp(-t * 45) * g); }; // paper slap on the stickers

export const scoreUkulele = (tl) => {
  const B = tl.beatS, endS = tl.total / 30, out = buffer(endS + 1);
  const body = tl.endAt / 30;
  const bars = Math.ceil(endS / (4 * B));
  const STRUM = [[0, "d"], [1, "d"], [1.5, "u"], [2.5, "u"], [3, "d"], [3.5, "u"]];
  for (let bar = 0; bar < bars; bar++) {
    const t0 = bar * 4 * B;
    const ch = PROG[bar % 4];
    const outro = t0 >= body;
    const intro = t0 < tl.lines[0].start / 30 - 0.01;
    for (const [b, dir] of outro ? [[0, "d"]] : STRUM) {
      const notes = dir === "d" ? UKE[ch] : [...UKE[ch]].reverse();
      notes.forEach((m, i) => pluck(out, t0 + b * B + i * 0.012, m, (dir === "d" ? 0.32 : 0.22) * (outro ? 1.3 : 1), 0.35 + i * 0.08, { decay: 0.995, bright: 0.7, dur: outro ? 4 : 1.2 }));
    }
    if (intro) continue;
    if (!outro) {
      for (const b of [0, 2.5]) pluck(out, t0 + b * B, BASS[ch], 0.75, 0.5, { decay: 0.993, bright: 0.15, dur: 1.4 });
      pluck(out, t0 + 3 * B, BASS[ch] + 7, 0.55, 0.5, { decay: 0.993, bright: 0.15, dur: 0.8 });
      for (const b of [0, 2]) kick(out, t0 + b * B, 0.55);
      for (const b of [1, 3]) clap(out, t0 + b * B, 0.5);
      for (let s = 0; s < 8; s++) shaker(out, t0 + s * B / 2, s % 2 ? 0.22 : 0.12);
    } else if (t0 < body + 0.01) {
      MELODY.slice(0, 5).forEach((m, i) => glock(out, t0 + i * B / 2, m, 0.22, 0.6));
    }
  }
  // each keyword: a glock answer, a clap and the paper slap
  let n = 0;
  for (const l of tl.lines) for (const h of l.hits) {
    const t = h / 30;
    slap(out, t, 0.6);
    clap(out, t, 0.35);
    glock(out, t, MELODY[n % MELODY.length], 0.32, 0.65);
    glock(out, t + B / 2, MELODY[(n + 2) % MELODY.length], 0.18, 0.4);
    n++;
  }
  echo(out, B * 750, 0.18);
  // fade the tail
  const s = Math.round((endS - 1.5) * SR);
  for (let i = s; i < out[0].length; i++) { const g = Math.max(0, 1 - (i - s) / (1.5 * SR)); out[0][i] *= g; out[1][i] *= g; }
  normalize(out, -1);
  return out;
};
