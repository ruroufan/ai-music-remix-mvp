import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.48",
  topic: "时间",
  topicLatin: "TIME",
};

export const episode: EpisodeData = {
  id: "schedule",
  title: "时间",
  bpm: 120, // 15 frames per beat
  script,
  music: "baroque", // its own set of sounds: a baroque score with a modern pulse — a harpsichord running 16th-note figures, a walking continuo bass, a pizzicato string section, a ticking clock — and a soft kick and clap under it when it drives
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // E minor → G major. energy: 0 bowed strings alone · 1 + the
  // harpsichord's 16th-note broken chords and the clock tick · 2 + the
  // walking continuo bass, a soft kick on 1 and 3, a clap on 2 and 4 · 3 +
  // pizzicato off-beats and a harpsichord descant. The ending — himself
  // back in the first slot — lands in G.
  moods: {
    hook: { chord: "Em C D Em", energy: 2 },
    title: { chord: "Em B", energy: 3 },
    everyday: { chord: "Em Am B Em", energy: 3 },
    concept: { chord: "C D Em Em", energy: 1 },
    expand: { chord: "G D Em C", energy: 2 },
    turn: { chord: "Am B Em Em", energy: 3 },
    ending: { chord: "C D G G", energy: 1 },
  },
};
