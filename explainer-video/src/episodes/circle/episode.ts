import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.25",
  topic: "圈子",
  topicLatin: "THE CIRCLE",
};

export const episode: EpisodeData = {
  id: "circle",
  title: "圈子",
  bpm: 120, // 15 frames per beat
  script,
  music: "garage", // its own set of sounds: a UK-garage 2-step — a swung shuffle, skippy kicks, a rimshot on 2 and 4, an organ stab, a warm sub — and chopped "oh" vocal stabs when it peaks
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // G minor → Bb major. energy: 0 a warm electric piano alone · 1 + the sub,
  // swung hats · 2 + the 2-step kick and the rimshot, organ stabs · 3 + the
  // chopped vocal stabs, a shaker, the bass doubling an octave up. The
  // ending — in the light — lands in Bb.
  moods: {
    hook: { chord: "Gm Eb F Gm", energy: 2 },
    title: { chord: "Gm F", energy: 3 },
    everyday: { chord: "Gm Cm D Gm", energy: 2 },
    rohn: { chord: "Eb F Gm Gm", energy: 1 },
    expand: { chord: "Gm Eb Bb F", energy: 3 },
    turn: { chord: "Eb F Bb Gm", energy: 2 },
    ending: { chord: "Eb F Bb Bb", energy: 1 },
  },
};
