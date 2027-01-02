import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.51",
  topic: "注意力",
  topicLatin: "ATTENTION",
};

export const episode: EpisodeData = {
  id: "attention",
  title: "注意力",
  bpm: 120, // 15 frames per beat
  script,
  music: "techno", // its own set of sounds: a driving minimal techno — a hard four-on-the-floor kick with a rumble tail, a clock-tick 16th hat, notification "pings" as the melodic hook, a pulsing acid-free sub bass and a filtered stab that opens up scene by scene
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // A minor → C major: hooked first, then the light coming in.
  // energy: 0 the ticking and a held pad · 1 + the kick and the sub ·
  // 2 + the pings and the clap · 3 + the stab and the open hats, the rumble.
  moods: {
    hook: { chord: "Am Am F G", energy: 1 },
    title: { chord: "Am E", energy: 3 },
    everyday: { chord: "Am F C G", energy: 2 },
    concept: { chord: "Am F Dm E", energy: 3 },
    expand: { chord: "Dm Am E Am", energy: 3 },
    turn: { chord: "F G C C", energy: 2 },
    ending: { chord: "F G C C", energy: 1 },
  },
};
