// The style samples' timeline, computed exactly as src/samples/timing.ts does,
// so each score can put its accents on the keyword hits.
import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("../../src/samples/script.json", import.meta.url), "utf8"));
export const FPS = 30;
export const SAMPLE_BPM = { paper: 116, ink: 76, neon: 100 };

export const sampleTimeline = (bpm) => {
  const beatS = 60 / bpm;
  const snap = (s, unit = beatS) => Math.round(s / unit) * unit;
  const f = (s) => Math.round(s * FPS);
  let t = data.intro;
  const lines = data.lines.map((l) => {
    const start = snap(t);
    t = start + l.sec;
    let at = 0;
    const hits = [];
    for (const [text, key] of l.segs) {
      if (key === 1) hits.push(f(snap(start + at / data.readCharsPerSec + 0.2, beatS / 2)));
      at += text.replace(/\n/g, "").length;
    }
    return { start: f(start), end: f(start + l.sec), hits };
  });
  const endAt = f(snap(t));
  return { bpm, beatS, lines, endAt, total: f(snap(t) + data.end) };
};
