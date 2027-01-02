// Karplus–Strong plucked string, shared by the ukulele and guqin scores.
import { SR, hz, rand } from "./lib.mjs";

// slide: semitones the pitch glides by over the note (guqin 吟猱 / 绰注)
export const pluck = (out, t0, midi, gain, pan, { decay = 0.996, bright = 0.5, dur = 3, slide = 0, vib = 0 } = {}) => {
  const s0 = Math.round(t0 * SR), n = Math.round(dur * SR);
  const f0 = hz(midi);
  const maxLen = Math.ceil(SR / (f0 * 2 ** (-Math.abs(slide) / 12))) + 4;
  const buf = new Float32Array(maxLen);
  const P0 = SR / f0;
  for (let i = 0; i < maxLen; i++) buf[i] = (rand() * 2 - 1) * (i < P0 ? 1 : 0);
  // soften the excitation for a darker string
  for (let k = 0; k < (1 - bright) * 6; k++) for (let i = 1; i < P0; i++) buf[i] = 0.5 * (buf[i] + buf[i - 1]);
  let w = 0;
  const L = out[0], R = out[1];
  const len = (i) => {
    const t = i / SR;
    const semis = slide * Math.min(1, t / 0.35) + vib * Math.sin(2 * Math.PI * 5 * t) * Math.min(1, t / 0.4);
    return SR / (f0 * 2 ** (semis / 12));
  };
  let last = 0;
  for (let i = 0; i < n && s0 + i < L.length; i++) {
    const p = len(i);
    const rp = w - p;
    const a = Math.floor(rp), fr = rp - a;
    const x0 = buf[((a % maxLen) + maxLen) % maxLen], x1 = buf[(((a + 1) % maxLen) + maxLen) % maxLen];
    const y = x0 + (x1 - x0) * fr;
    const v = decay * 0.5 * (y + last);
    last = y;
    buf[w % maxLen] = i < P0 ? buf[w % maxLen] : v;
    w++;
    if (s0 + i < 0) continue;
    const env = Math.min(1, i / 40) * (i > n - 2000 ? (n - i) / 2000 : 1);
    L[s0 + i] += y * gain * env * (1 - pan);
    R[s0 + i] += y * gain * env * pan;
  }
};
