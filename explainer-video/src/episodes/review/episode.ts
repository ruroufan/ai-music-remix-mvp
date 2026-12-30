import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.60",
  topic: "复盘",
  topicLatin: "REVIEW",
};

export const episode: EpisodeData = {
  id: "review",
  title: "复盘",
  bpm: 150, // 12 frames per beat
  script,
  music: "krautrock", // its own set of sounds: 1970s German krautrock — the motorik beat (a dead-straight kick, snare and closed hats that never change), an eighth-note bass that locks to the root, a droning organ, a pulsing analogue-synth sequence, and a fuzz guitar that lifts the big moments
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // E minor → G major: the same day looped, then one small change a day.
  // energy: 0 the organ drone and the sequence · 1 + the motorik beat and the
  // bass · 2 + the open hats and the second synth · 3 + the fuzz guitar.
  moods: {
    hook: { chord: "Em Em C D", energy: 1 },
    title: { chord: "Em D", energy: 3 },
    everyday: { chord: "Em Em C D", energy: 2 },
    concept: { chord: "C G D Em", energy: 1 },
    expand: { chord: "Am Em B Em", energy: 3 },
    turn: { chord: "C D G G", energy: 2 },
    ending: { chord: "C D G G", energy: 1 },
  },
};
