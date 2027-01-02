import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.26",
  topic: "痛苦",
  topicLatin: "THE ALARM",
};

export const episode: EpisodeData = {
  id: "pain",
  title: "痛苦",
  bpm: 120, // 15 frames per beat
  script,
  music: "neosoul", // its own set of sounds: a neo-soul groove — a laid-back, behind-the-beat kit, a round finger bass, a Rhodes playing ninth chords, a soft two-note alarm motif on a sine lead — and warm strings when it opens up
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // C minor → Eb major. energy: 0 the Rhodes alone · 1 + the bass, brushed
  // hats, the alarm motif · 2 + the lazy kick and the snare on 2 and 4 ·
  // 3 + strings, a tambourine, the bass an octave up. The ending — the
  // alarm gone quiet — lands in Eb.
  moods: {
    hook: { chord: "Cm Ab Fm G", energy: 2 },
    title: { chord: "Cm G", energy: 3 },
    everyday: { chord: "Cm Fm Ab G", energy: 2 },
    huberman: { chord: "Ab Bb Cm Cm", energy: 1 },
    expand: { chord: "Cm Ab Eb Bb", energy: 3 },
    turn: { chord: "Ab Bb Eb Cm", energy: 2 },
    ending: { chord: "Ab Bb Eb Eb", energy: 1 },
  },
};
