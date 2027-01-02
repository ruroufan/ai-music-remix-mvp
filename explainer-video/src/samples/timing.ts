// Shared timing for the three style samples. Lines start on the beat; the
// caption types on at ~7 characters a second; each keyword "hits" on the
// half-beat nearest to when the typing reaches it. scripts/audio/samples.mjs
// computes exactly the same numbers so the music's accents land on the hits.
import data from "./script.json";

export const FPS = 30;
export type Seg = { text: string; key: boolean; from: number; to: number }; // from/to: char offsets in the line (newlines excluded)
export type Line = { segs: Seg[]; start: number; end: number; hits: number[]; chars: number };
export type SampleTimeline = { bpm: number; beat: number; lines: Line[]; endAt: number; total: number };

const clean = (s: string) => s.replace(/\n/g, "");

export const sampleTimeline = (bpm: number): SampleTimeline => {
  const beatS = 60 / bpm;
  const snap = (s: number, unit = beatS) => Math.round(s / unit) * unit;
  const f = (s: number) => Math.round(s * FPS);
  let t = data.intro;
  const lines: Line[] = data.lines.map((l) => {
    const start = snap(t);
    t = start + l.sec;
    let at = 0;
    const segs: Seg[] = l.segs.map(([text, key]) => {
      const n = clean(text as string).length;
      const seg = { text: text as string, key: key === 1, from: at, to: at + n };
      at += n;
      return seg;
    });
    const hits = segs.filter((s) => s.key).map((s) => f(snap(start + s.from / data.readCharsPerSec + 0.2, beatS / 2)));
    return { segs, start: f(start), end: f(start + l.sec), hits, chars: at };
  });
  const endAt = f(snap(t));
  return { bpm, beat: FPS * beatS, lines, endAt, total: f(snap(t) + data.end) };
};

// how many characters of a line are showing at `frame`
export const typed = (line: Line, frame: number) => Math.max(0, Math.min(line.chars, Math.floor(((frame - line.start) / FPS) * data.readCharsPerSec) + 1));

// the line on screen at `frame` (−1 before the first / during the end card)
export const lineAt = (tl: SampleTimeline, frame: number) => {
  if (frame >= tl.endAt) return -1;
  for (let i = tl.lines.length - 1; i >= 0; i--) if (frame >= tl.lines[i].start) return i;
  return -1;
};

// deterministic pseudo-random from a string key
export const rnd = (key: string) => {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return ((h >>> 0) % 100000) / 100000;
};

export const BPM = { paper: 116, ink: 76, neon: 100 } as const;
export const SAMPLE_TEXT = data.lines.flatMap((l) => l.segs.map((s) => s[0] as string)).join("");
