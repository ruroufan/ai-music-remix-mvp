import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.52",
  topic: "羡慕",
  topicLatin: "ENVY",
};

export const episode: EpisodeData = {
  id: "envy",
  title: "羡慕",
  bpm: 120, // 15 frames per beat
  script,
  music: "cabaret", // its own set of sounds: a dark Weimar-style cabaret — an oom-pah tuba on 1 and 3, a slightly out-of-tune upright piano answering on 2 and 4, a muted trumpet and a clarinet trading the tune, brushes and a rim on the backbeat, a glockenspiel twinkle for the stage lights
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // D minor → F major: the glare of someone else's stage, then your own road.
  // energy: 0 the piano alone · 1 + the tuba and the brushes · 2 + the
  // clarinet's tune · 3 + the muted trumpet and the glockenspiel, full band.
  moods: {
    hook: { chord: "Dm A Dm A", energy: 1 },
    title: { chord: "Dm A", energy: 3 },
    everyday: { chord: "Dm Gm A Dm", energy: 2 },
    concept: { chord: "Gm Dm A Dm", energy: 3 },
    expand: { chord: "Bb F Gm A", energy: 2 },
    turn: { chord: "Bb C F F", energy: 3 },
    ending: { chord: "Bb C F F", energy: 1 },
  },
};
