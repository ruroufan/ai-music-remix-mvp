import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.49",
  topic: "情绪",
  topicLatin: "EMOTION",
};

export const episode: EpisodeData = {
  id: "emotion",
  title: "情绪",
  bpm: 120, // 15 frames per beat
  script,
  music: "flamenco", // its own set of sounds: a rumba flamenca — nylon-string guitar strummed in rasgueado bursts, palmas (hand claps) on the compás, a cajón, a picked falseta over the Andalusian cadence
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // A minor, the Andalusian cadence (Am G F E) — the fire; the ending
  // settles in A major-ish light on C and the open E. energy: 0 a lone
  // guitar, chords let ring · 1 + palmas sordas and soft single strums ·
  // 2 + the cajón and the rumba strum pattern, a bass on the root ·
  // 3 + palmas fuertes, rasgueado bursts and a picked falseta on top.
  moods: {
    hook: { chord: "Am G F E", energy: 2 },
    title: { chord: "Am E", energy: 3 },
    everyday: { chord: "Am G F E", energy: 3 },
    concept: { chord: "F E Am Am", energy: 1 },
    expand: { chord: "Dm Am E Am", energy: 2 },
    turn: { chord: "F G Am E", energy: 3 },
    ending: { chord: "F G C C", energy: 1 },
  },
};
