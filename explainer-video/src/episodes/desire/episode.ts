import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.23",
  topic: "欲望",
  topicLatin: "DESIRE",
};

export const episode: EpisodeData = {
  id: "desire",
  title: "欲望",
  bpm: 120, // 15 frames per beat
  script,
  music: "tango", // its own set of sounds: a bandoneon, a pizzicato contrabass, a marcato piano, the violin's chicharra scrape — and a violin line when it peaks
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // A minor → C major. energy: 0 the bandoneon alone · 1 + a pizzicato
  // contrabass, a soft marcato piano · 2 + the 3-3-2 marcato, the chicharra
  // scrape, a knock on the body · 3 + the violin line, piano octaves, the
  // arrastre dragging into every bar. The ending — the paper plane — is the
  // bandoneon and the bass, settling in C.
  moods: {
    hook: { chord: "Am Dm E Am", energy: 2 },
    title: { chord: "Am E", energy: 3 },
    everyday: { chord: "Am Dm G C", energy: 2 },
    naval: { chord: "F Dm E E", energy: 1 },
    expand: { chord: "Am Dm E Am", energy: 3 },
    turn: { chord: "F G C Am", energy: 1 },
    ending: { chord: "F G C C", energy: 1 },
  },
};
