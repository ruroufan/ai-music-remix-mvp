// "guqin" (style sample B · 水墨国风): minimal 国风. Guqin plucks with slides
// and a slow vibrato, open-string harmonics (泛音) on the keywords, a breathy
// xiao (箫) line, a soft 堂鼓 under each keyword and a woodblock now and then.
// 76 BPM, D 羽 pentatonic (D F G A C), lots of silence.
import { SR, addMono, buffer, echo, hz, noise, normalize, biquad, rand } from "./lib.mjs";
import { pluck } from "./pluck.mjs";

const PENTA = [38, 41, 43, 45, 48, 50, 53, 55, 57, 60, 62, 65, 67, 69];
const XIAO = [[69, 2], [67, 1], [65, 1], [62, 3], [0, 1], [65, 1.5], [67, 0.5], [69, 1], [72, 1], [69, 3], [0, 2]]; // [midi, beats]

const harmonic = (out, t0, midi, g, pan) =>
  addMono(out, t0, 3.5, (t) => g * Math.exp(-t * 1.2) * Math.min(1, t / 0.004) * (Math.sin(2 * Math.PI * hz(midi) * t) + 0.12 * Math.sin(2 * Math.PI * hz(midi) * 2 * t)), 1 - pan, pan);

const xiao = (out, t0, dur, midi, g) => {
  const bp = biquad();
  const f = hz(midi);
  let ph = 0;
  addMono(out, t0, dur + 0.4, (t) => {
    const env = Math.min(1, t / 0.18) * (t > dur ? Math.exp(-(t - dur) * 8) : 1);
    const vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5.2 * t) * Math.min(1, t / 0.6);
    ph += (f * vib) / SR;
    const tone = Math.sin(2 * Math.PI * ph) + 0.18 * Math.sin(4 * Math.PI * ph) + 0.06 * Math.sin(6 * Math.PI * ph);
    const breath = bp(noise(), "bp", f * 2, 2) * 0.5;
    return g * env * (tone * 0.8 + breath);
  }, 0.45, 0.55);
};

const drum = (out, t0, g) => addMono(out, t0, 1.2, (t) => g * Math.exp(-t * 5) * (Math.sin(2 * Math.PI * (70 * t + 30 * (1 - Math.exp(-t * 20)) / 20)) + 0.3 * noise() * Math.exp(-t * 40)));
const block = (out, t0, g) => addMono(out, t0, 0.15, (t) => g * Math.exp(-t * 45) * Math.sin(2 * Math.PI * 1150 * t), 0.7, 0.5);

export const scoreGuqin = (tl) => {
  const B = tl.beatS, endS = tl.total / 30, out = buffer(endS + 1);
  const body = tl.endAt / 30;
  const qin = (t, m, g, o = {}) => pluck(out, t, m, g, 0.42, { decay: 0.9985, bright: 0.25, dur: 4.5, ...o });
  // an opening low open string with a slide up, then sparse phrases per line
  qin(0.1, 38, 0.9, { slide: 2, dur: 5 });
  tl.lines.forEach((l, li) => {
    const t0 = l.start / 30;
    const root = PENTA[2 + (li % 3)];
    qin(t0, root, 0.7, { vib: li % 2 ? 0.25 : 0 });
    qin(t0 + B * 1.5, root + 7, 0.45);
    qin(t0 + B * 2.5, PENTA[5 + (li * 2) % 5], 0.4, { slide: li % 2 ? -2 : 0 });
    if (li >= 2) qin(t0 + B * 5, PENTA[3 + (li % 4)], 0.35, { vib: 0.3 });
    if (li % 2 === 1) block(out, t0 + B, 0.12);
    for (const h of l.hits) {
      const t = h / 30;
      harmonic(out, t, PENTA[9 + (li % 4)] + 12, 0.18, 0.6);
      drum(out, t, 0.45);
    }
  });
  // the xiao enters on the third line and breathes over the rest
  let t = tl.lines[2].start / 30;
  for (const [m, b] of [...XIAO, ...XIAO]) {
    if (t > body + B * 2) break;
    if (m) xiao(out, t, b * B * 0.95, m, 0.16);
    t += b * B;
  }
  // end card: one harmonic chord and a fading low string
  qin(body, 38, 0.8, { dur: 6, vib: 0.2 });
  harmonic(out, body + B, 74, 0.2, 0.5);
  harmonic(out, body + B * 1.5, 81, 0.14, 0.6);
  drum(out, body, 0.35);
  echo(out, 420, 0.32);
  echo(out, 690, 0.22);
  const s = Math.round((endS - 2) * SR);
  for (let i = s; i < out[0].length; i++) { const g = Math.max(0, 1 - (i - s) / (2 * SR)); out[0][i] *= g; out[1][i] *= g; }
  normalize(out, -1);
  return out;
};
void rand;
