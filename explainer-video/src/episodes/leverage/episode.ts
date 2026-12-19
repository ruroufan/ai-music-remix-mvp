import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.39",
  topic: "杠杆",
  topicLatin: "LEVERAGE",
};

export const episode: EpisodeData = {
  id: "leverage",
  title: "杠杆",
  bpm: 120, // 15 frames per beat
  script,
  music: "cumbia", // its own set of sounds: a cumbia groove — the güira scraping every 8th, conga tumbao with an open slap, a cowbell, the bass on 1 and 3 — and an accordion: chords on the off-beats, a reedy tune when it opens up
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // D minor → F major. energy: 0 the accordion's chords alone · 1 + güira,
  // congas, the bass · 2 + the kick, the cowbell · 3 + the accordion tune,
  // the bass walking up into each bar. The ending — the lever lifted —
  // lands in F.
  moods: {
    hook: { chord: "Dm Gm A Dm", energy: 2 },
    title: { chord: "Dm A", energy: 3 },
    everyday: { chord: "Dm Gm C F", energy: 2 },
    naval: { chord: "Bb C Dm Dm", energy: 1 },
    expand: { chord: "Dm Bb F C", energy: 3 },
    turn: { chord: "Bb C F Dm", energy: 2 },
    ending: { chord: "Bb C F F", energy: 1 },
  },
};
