import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.63",
  topic: "三件就够",
  topicLatin: "JUST THREE",
};

export const episode: EpisodeData = {
  id: "three",
  title: "三件就够",
  bpm: 120, // 15 frames per beat
  script,
  music: "bluegrass", // its own set of sounds: an Appalachian string band — a five-string banjo playing three-finger forward rolls, an upright bass on boom-chick roots and fifths, a mandolin chop on the backbeat, a guitar strum, and a fiddle's long notes for the lift
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // G major. energy: 0 guitar and fiddle alone · 1 + bass and the mandolin
  // chop · 2 + the banjo rolls · 3 + the fiddle's melody on top, the band
  // at full tilt. The list's clutter sits in minor chords; the three cards
  // come home to G.
  moods: {
    hook: { chord: "G Em C D", energy: 1 },
    title: { chord: "G D", energy: 2 },
    everyday: { chord: "Em C G D", energy: 2 },
    concept: { chord: "C G Am D", energy: 1 },
    expand: { chord: "G C G D", energy: 2 },
    turn: { chord: "C D G G", energy: 3 },
    ending: { chord: "C D G G", energy: 2 },
  },
};
