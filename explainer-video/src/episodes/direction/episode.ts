import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.27",
  topic: "方向",
  topicLatin: "DIRECTION",
};

export const episode: EpisodeData = {
  id: "direction",
  title: "方向",
  bpm: 120, // 15 frames per beat
  script,
  music: "amapiano", // its own set of sounds: an amapiano groove — a soft four-on-the-floor, the log drum (a pitched, gliding, woody bass), 16th shakers, a woodblock and an off-beat clap, jazzy piano chords — and a breathy flute line when it opens up
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // A minor → C major. energy: 0 the piano alone · 1 + shakers, the woodblock,
  // the log drum softly · 2 + the kick, the clap, the log drum in full · 3 +
  // the flute, the hi-hat, a second log-drum line. The ending — on the right
  // road — lands in C.
  moods: {
    hook: { chord: "Am F C G", energy: 3 },
    title: { chord: "Am E", energy: 2 },
    everyday: { chord: "Am Dm E Am", energy: 2 },
    naval: { chord: "F G Am Am", energy: 1 },
    expand: { chord: "Am F C G", energy: 3 },
    turn: { chord: "F G C Am", energy: 2 },
    ending: { chord: "F G C C", energy: 1 },
  },
};
