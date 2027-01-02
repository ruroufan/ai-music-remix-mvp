import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.50",
  topic: "课题分离",
  topicLatin: "SEPARATION",
};

export const episode: EpisodeData = {
  id: "separation",
  title: "课题分离",
  bpm: 120, // 15 frames per beat
  script,
  music: "ska", // its own set of sounds: a ska score — a choppy guitar and organ skank on every off-beat, a walking bass, a brass section (trumpet, sax, trombone) stabbing and playing the tune, a backbeat on 2 and 4 with a busy hi-hat
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // D minor → F major: the weight first, then the shoulders straightening.
  // energy: 0 the organ alone, held · 1 + the off-beat skank and a soft
  // hi-hat · 2 + the walking bass and the backbeat · 3 + the brass: stabs
  // on the off-beats and the tune.
  moods: {
    hook: { chord: "Dm Bb C Dm", energy: 1 },
    title: { chord: "Dm A", energy: 3 },
    everyday: { chord: "Dm Gm A Dm", energy: 3 },
    concept: { chord: "Bb C Dm Dm", energy: 2 },
    expand: { chord: "Gm C F Dm", energy: 3 },
    turn: { chord: "Bb C F F", energy: 2 },
    ending: { chord: "Bb C F F", energy: 1 },
  },
};
