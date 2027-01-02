import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.58",
  topic: "边界感",
  topicLatin: "BOUNDARIES",
};

export const episode: EpisodeData = {
  id: "boundary",
  title: "边界感",
  bpm: 100, // 18 frames per beat
  script,
  music: "highlife", // its own set of sounds: an easy West African highlife band — two clean electric guitars interlocking in bright off-beat arpeggios, a round walking bass, a bell (gankogui) pattern and a shaker, congas, and a horn section that answers in the big moments
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // A minor → C major: crowded by other people's asks, then a warm ring of your own.
  // energy: 0 one guitar alone · 1 + the bass, the bell and the shaker ·
  // 2 + the second guitar and the congas · 3 + the horns, full band.
  moods: {
    hook: { chord: "Am F C G", energy: 1 },
    title: { chord: "Am G", energy: 3 },
    everyday: { chord: "Am F C G", energy: 2 },
    concept: { chord: "F G Am Am", energy: 3 },
    expand: { chord: "C G Am F", energy: 2 },
    turn: { chord: "F G C C", energy: 3 },
    ending: { chord: "F G C C", energy: 1 },
  },
};
