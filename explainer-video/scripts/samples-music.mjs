// Scores for the three style samples (src/samples): writes
// public/music/sample-{paper,ink,neon}.wav.
import { mkdirSync } from "node:fs";
import { reseed, writeWav } from "./audio/lib.mjs";
import { SAMPLE_BPM, sampleTimeline } from "./audio/samples-timeline.mjs";
import { scoreUkulele } from "./audio/score-ukulele.mjs";
import { scoreGuqin } from "./audio/score-guqin.mjs";
import { scoreSynthwave } from "./audio/score-synthwave.mjs";

const root = new URL("../public/music/", import.meta.url);
mkdirSync(root, { recursive: true });
for (const [id, score] of [["paper", scoreUkulele], ["ink", scoreGuqin], ["neon", scoreSynthwave]]) {
  reseed(7);
  writeWav(new URL(`sample-${id}.wav`, root), score(sampleTimeline(SAMPLE_BPM[id])));
}
