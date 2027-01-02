import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.61",
  topic: "独处",
  topicLatin: "ALONE",
};

export const episode: EpisodeData = {
  id: "alone",
  title: "独处",
  bpm: 75, // 24 frames per beat
  script,
  music: "handpan", // its own set of sounds: a handpan (hang drum) alone in a quiet room — soft, ringing steel notes in D Kurd, the low ding underneath like a slow heartbeat, a palm tap on the shell, and long room reverb; sparse and unhurried
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // D minor → F major: crowded by screens, then quiet; the room warming.
  // energy: 0 single notes, far apart · 1 + the low ding on the downbeat ·
  // 2 + a slow rolling figure and the shell taps · 3 + the high notes answering.
  moods: {
    hook: { chord: "Dm Dm Bb C", energy: 0 },
    title: { chord: "Dm C", energy: 2 },
    everyday: { chord: "Dm Bb C Dm", energy: 2 },
    concept: { chord: "Bb F C Dm", energy: 1 },
    expand: { chord: "Gm Dm Bb A", energy: 2 },
    turn: { chord: "Bb C F F", energy: 3 },
    ending: { chord: "Bb C F F", energy: 1 },
  },
};
