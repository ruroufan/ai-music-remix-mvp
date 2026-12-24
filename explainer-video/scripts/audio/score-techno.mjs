// "techno": a driving minimal techno (used by 《注意力》 — the day harvested
// in small pieces by a screen) — another set of sounds: a hard four-on-the-
// floor kick, a clock "tick" on every 16th (the time running out), an off-beat
// sub bass pumping under the kick, notification pings ("ding") as the hook,
// a filtered chord stab with a dotted-eighth echo, a clap on 2 and 4, and at
// the peaks open hats and a rumble (a dark, smeared tail of the kick).
//
// Per scene, `energy` decides what plays:
//   0  the ticking and a held pad
//   1  + the kick and the off-beat sub
//   2  + the clap and the notification pings
//   3  + the stab, the open hats and the rumble
// Between scenes: the bar before a scene with more energy, a clap roll and a
// noise riser (the kick drops out for its last beat); before a breakdown, a
// swell alone. The bass, the stab and the pad duck under every kick.
import { CHORD_NOTES, SR, SAW, TABLE_SIZE, addMono, biquad, buffer, echo, hz, mix, noise, normalize } from "./lib.mjs";
import { arrangement, renderPad } from "./arrange.mjs";
import { fadeTail } from "./score-ambient.mjs";

const kick = (vel = 1) => {
  const lp = biquad();
  return (t) => {
    const body = Math.sin(2 * Math.PI * (48 * t + 95 * (1 - Math.exp(-t * 28)) / 28)) * Math.exp(-t * 7.5);
    const click = t < 0.004 ? noise() * 0.5 : 0;
    return Math.tanh(1.6 * lp(body + click, "lp", 3000)) * Math.min(1, t / 0.002) * vel;
  };
};
// the rumble: a low, smeared, filtered echo of the kick
const rumble = (vel = 1) => {
  const lp = biquad(), lp2 = biquad();
  return (t) => lp2(lp(noise(), "lp", 110, 3), "lp", 140) * Math.exp(-t * 6) * Math.min(1, t / 0.04) * vel * 6;
};
const tick = (vel = 1) => {
  const hp = biquad(), bp = biquad();
  return (t) => (hp(noise(), "hp", 9000) * 0.6 + bp(noise(), "bp", 4200, 6) * 2 + 0.25 * Math.sin(2 * Math.PI * 3800 * t)) * Math.exp(-t * 140) * vel;
};
const openHat = (vel = 1) => {
  const hp = biquad();
  return (t) => hp(noise(), "hp", 7000) * Math.exp(-t * 11) * vel;
};
const clap = (vel = 1) => {
  const bp = biquad();
  return (t) => {
    const e = [0, 0.009, 0.019].reduce((s, d) => s + (t >= d ? Math.exp(-(t - d) * (d === 0.019 ? 16 : 120)) : 0), 0);
    return bp(noise(), "bp", 1300, 0.9) * e * vel;
  };
};
const sub = (f, dur, vel = 1) => {
  let ph = 0;
  return (t) => {
    ph = (ph + f / SR) % 1;
    return Math.tanh(1.4 * (Math.sin(2 * Math.PI * ph) + 0.2 * Math.sin(4 * Math.PI * ph))) * Math.min(1, t / 0.004) * Math.min(1, (dur - t) / 0.01) * Math.exp(-t * 3) * vel;
  };
};
// a notification ping: a bright bell with a fast decay
const ping = (f, vel = 1) => (t) => (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2.01 * t) * Math.exp(-t * 14) + 0.12 * Math.sin(2 * Math.PI * f * 3 * t) * Math.exp(-t * 30)) * Math.exp(-t * 7) * Math.min(1, t / 0.002) * vel;
// a filtered chord stab
const stab = (freqs, dur, vel = 1, cut = 1800) => {
  const ph = freqs.map((_, i) => [i * 0.1, i * 0.37]);
  const lp = biquad();
  return (t) => {
    let s = 0;
    freqs.forEach((f, i) => [0.996, 1.004].forEach((d, j) => { ph[i][j] = (ph[i][j] + (f * d) / SR) % 1; s += SAW[(ph[i][j] * TABLE_SIZE) | 0]; }));
    return lp(s / (freqs.length * 2), "lp", 400 + cut * Math.exp(-t * 14), 2.2) * Math.min(1, t / 0.003) * Math.min(1, (dur - t) / 0.02) * vel;
  };
};
const riser = (dur, vel = 1) => {
  const bp = biquad();
  return (t) => bp(noise(), "bp", 400 + 6000 * (t / dur) ** 2, 1.6) * (t / dur) ** 2 * vel;
};

export const scoreTechno = (ep, tl, fps) => {
  const { BEAT_S, BAR_S, songEnd, scenes, sceneAt, chordAt } = arrangement(ep, tl, fps);
  const len = songEnd + 3;
  const drums = buffer(len), low = buffer(len), keys = buffer(len), bells = buffer(len), fx = buffer(len), pad = buffer(len);
  const nBars = Math.round(songEnd / BAR_S);
  const Q = BEAT_S / 4;
  const kicks = [];
  const bars = Array.from({ length: nBars }, (_, b) => {
    const t = b * BAR_S;
    const k = sceneAt(t + 1e-4);
    const s = scenes[k], next = scenes[k + 1];
    const last = t + BAR_S >= s.end - 1e-4;
    return { t, chord: chordAt(t + 1e-4), energy: s.energy, build: last && next && next.energy > s.energy && next.energy >= 2, stop: last && next && next.energy === 0 && s.energy > 0 };
  });
  // the ping hook: 16th-step positions and which chord tone, over two bars
  const HOOK = [[[2, 2], [6, 1], [10, 0], [11, 1], [14, 2]], [[2, 2], [5, 3], [8, 2], [12, 1], [14, 0]]];

  bars.forEach((bar, b) => {
    const { t, energy, chord } = bar;
    const notes = CHORD_NOTES[chord];
    let root = (notes[0] % 12) + 36; if (root > 43) root -= 12;
    const tones = [...new Set(notes.map((n) => n % 12))].map((p) => { let m = p; while (m < 60) m += 12; return m; }).sort((a, z) => a - z);
    // the ticking never stops
    for (let i = 0; i < 16; i++) addMono(drums, t + i * Q, 0.05, tick(i % 4 === 2 ? 0.45 : i % 2 ? 0.2 : 0.3), i % 2 ? 0.65 : 0.4, i % 2 ? 0.35 : 0.6);
    if (bar.stop) { addMono(fx, t, BAR_S, riser(BAR_S, 0.08), 0.5, 0.5); return; }
    if (energy >= 1) {
      const nK = bar.build ? 3 : 4;
      for (let i = 0; i < nK; i++) { addMono(drums, t + i * BEAT_S, 0.5, kick(0.6), 0.5, 0.5); kicks.push(t + i * BEAT_S); }
      for (let i = 0; i < 4; i++) addMono(low, t + i * BEAT_S + BEAT_S / 2, BEAT_S * 0.45, sub(hz(root), BEAT_S * 0.45, 1), 0.5, 0.5);
    }
    if (energy >= 2) {
      [1, 3].forEach((i) => addMono(drums, t + i * BEAT_S, 0.3, clap(0.7), 0.46, 0.54));
      HOOK[b % 2].forEach(([step, j]) => addMono(bells, t + step * Q, 0.8, ping(hz(tones[j % tones.length] + 12), 0.16), j % 2 ? 0.35 : 0.65, j % 2 ? 0.65 : 0.35));
    }
    if (energy >= 3) {
      [3, 6, 11, 14].forEach((s) => addMono(keys, t + s * Q, Q * 1.6, stab(tones.map((m) => hz(m - 12)), Q * 1.6, 0.42, 2200 + 600 * (b % 4)), 0.5, 0.5));
      for (let i = 0; i < 4; i++) addMono(drums, t + i * BEAT_S + BEAT_S / 2, 0.3, openHat(0.2), 0.6, 0.4);
      for (let i = 0; i < 4; i++) addMono(low, t + i * BEAT_S + 0.02, BEAT_S * 0.9, rumble(0.5), 0.5, 0.5);
    }
    if (bar.build) {
      addMono(fx, t, BAR_S, riser(BAR_S, 0.12), 0.5, 0.5);
      for (let i = 0; i < 8; i++) addMono(drums, t + BAR_S / 2 + i * (Q), 0.2, clap(0.12 + 0.05 * i), 0.5, 0.5);
    }
  });

  renderPad(pad, { chordAt, levelAt: (t) => (scenes[sceneAt(t)].energy <= 1 ? 0.004 : 0.0018), cutoffAt: (t) => 700 + 300 * scenes[sceneAt(t)].energy, xfade: 0.25 });
  echo(keys, BEAT_S * 0.75 * 1000, 0.3);
  echo(bells, BEAT_S * 0.75 * 1000, 0.28);

  // side-chain: duck the bass, stab and pad under each kick
  const duck = new Float32Array(low[0].length).fill(1);
  for (const k of kicks) {
    const s0 = Math.round(k * SR);
    for (let i = 0; i < 0.22 * SR && s0 + i < duck.length; i++) duck[s0 + i] = Math.min(duck[s0 + i], 1 - 0.75 * Math.exp(-i / (0.07 * SR)));
  }
  for (const buf of [low, keys, pad]) for (const ch of buf) for (let i = 0; i < ch.length; i++) ch[i] *= duck[i];

  const out = buffer(len);
  mix(out, drums, 1.0);
  mix(out, low, 0.1);
  mix(out, keys, 1.8);
  mix(out, bells, 2.4);
  mix(out, fx, 1);
  mix(out, pad, 1);
  // a little air: a parallel high shelf
  [0, 1].forEach((ch) => {
    const h1 = biquad(), h2 = biquad();
    const src = out[ch];
    for (let i = 0; i < src.length; i++) src[i] += h2(h1(src[i], "hp", 2500), "hp", 2500) * 1.2;
  });
  for (let i = 0; i < out[0].length; i++) {
    out[0][i] = Math.tanh(out[0][i]);
    out[1][i] = Math.tanh(out[1][i]);
  }
  fadeTail(out, songEnd);
  normalize(out, -1);
  return out;
};
