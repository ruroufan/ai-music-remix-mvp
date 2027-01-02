import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.62",
  topic: "长期主义",
  topicLatin: "LONG TERM",
};

export const episode: EpisodeData = {
  id: "longterm",
  title: "长期主义",
  bpm: 120, // 15 frames per beat; the big gong closes every four-bar cycle
  script,
  music: "gamelan", // its own set of sounds: a Javanese gamelan — bronze keyed metallophones (saron, the "balungan" melody), the kenong and kempul kettles marking the cycle, the great gong closing it, interlocking bonang figures, and a kendang hand drum; every pair of instruments tuned a few hertz apart so the bronze shimmers
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // A minor → C major. energy: 0 gong + slow saron · 1 + kenong, kempul and a
  // light kendang · 2 + the interlocking bonang · 3 + full drum and the high
  // peking doubling the melody. The cycle never changes; only the layers grow.
  moods: {
    hook: { chord: "Am Am F G", energy: 1 },
    title: { chord: "Am G", energy: 2 },
    everyday: { chord: "Am F C G", energy: 2 },
    concept: { chord: "F C G Am", energy: 1 },
    expand: { chord: "Dm Am F G", energy: 2 },
    turn: { chord: "F G C C", energy: 3 },
    ending: { chord: "F G C C", energy: 2 },
  },
};
