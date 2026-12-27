import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.59",
  topic: "身体",
  topicLatin: "BODY",
};

export const episode: EpisodeData = {
  id: "body",
  title: "身体",
  bpm: 100, // 18 frames per beat
  script,
  music: "bhangra", // its own set of sounds: Punjabi bhangra — the dhol's chaal (the deep dagga and the cracking tilli), a tumbi's bright one-string riff, chimta jingles on the off-beats, a harmonium holding the chords, a bouncing bass, and an algoze-like flute on top in the big moments
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // D minor → F major: running the body down at night, then saving into it.
  // energy: 0 the tumbi and a drone · 1 + the dhol's dagga, the chimta and the
  // bass · 2 + the tumbi riff and the harmonium · 3 + the tilli rolls and the flute.
  moods: {
    hook: { chord: "Dm Bb C Dm", energy: 0 },
    title: { chord: "Dm C", energy: 3 },
    everyday: { chord: "Dm Bb C Dm", energy: 2 },
    concept: { chord: "Bb F C Dm", energy: 3 },
    expand: { chord: "Gm Dm A Dm", energy: 2 },
    turn: { chord: "Bb C F F", energy: 3 },
    ending: { chord: "Bb C F F", energy: 1 },
  },
};
