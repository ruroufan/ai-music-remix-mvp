import type { Brand, EpisodeData } from "../../types.ts";
import { script } from "./script.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const brand: Brand = {
  ...channel,
  series: "观察 No.24",
  topic: "身份",
  topicLatin: "IDENTITY",
};

export const episode: EpisodeData = {
  id: "identity",
  title: "身份",
  bpm: 120, // 15 frames per beat
  script,
  music: "dub", // its own set of sounds: a one-drop kit, a deep sub bass, off-beat skank chords thrown into a tape echo, a melodica — and a spring-reverb siren when it peaks
  timing: { readCharsPerSec: 7, readPadding: 0.8, minSeconds: 2.5, sceneUnitBeats: 4 },
  // E minor → G major. energy: 0 an organ bubble and the echo alone · 1 + the
  // sub bass, a rimshot one-drop · 2 + the skank on the off-beats, hi-hats,
  // the kick on 3 · 3 + the melodica line, the siren, dub throws on the snare.
  // The ending — the lit door — lands in G.
  moods: {
    hook: { chord: "Em C D Em", energy: 2 },
    title: { chord: "Em D", energy: 3 },
    everyday: { chord: "Em Am D Em", energy: 2 },
    clear: { chord: "C D Em Em", energy: 1 },
    expand: { chord: "Em Am C D", energy: 3 },
    turn: { chord: "C D G Em", energy: 2 },
    ending: { chord: "C D G G", energy: 1 },
  },
};
