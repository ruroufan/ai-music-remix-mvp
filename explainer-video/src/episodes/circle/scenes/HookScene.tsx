import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { FocusBox } from "../../../channels/backlit/parts";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, GhostWord, Spotlight } from "../../desire/contract";
import { CX, GOLD, GREY, Ring, greyToGold, middleHead } from "../ring";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Black; a spotlight; five stick figures seated in a ring, grey, and one in
// the middle, gold. Slowly — beat by beat — his colour drains into theirs,
// until you can't tell him from them. Behind it all: 平均值.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [hit] = keyHits(lines, cues, duration);
  const spot = interpolate(frame, [0, 3], [0, 1], clamp);
  // the drain steps down on the beats
  const steps = Math.floor(interpolate(frame, [2 * BEAT, duration - 2 * BEAT], [0, 8], clamp));
  const k = 1 - steps / 8;
  const head = middleHead();
  const ghostT = hit !== undefined && frame >= hit ? frame - hit : frame - 2 * BEAT;
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="平均值" t={ghostT} size={300} y={300} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.08]} focus={{ x: CX, y: 420 }} hits={[0, ...keyHits(lines, cues, duration)]}>
        <Floor />
        <Spotlight k={spot} width={1100} />
        <Ring frame={frame} middle={{ ink: greyToGold(k), rgb: k > 0.3 ? GOLD : GREY, glow: 0.3 + 0.6 * k, look: -0.3 }} />
        <FocusBox x={CX} y={head.y + 130} w={220} h={360} progress={interpolate(frame, [cues[1] + 4, cues[1] + 14], [0, 1], clamp)} label={k > 0.1 ? "你" : "你？"} color={`rgb(${GOLD})`} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.15} />
      <Sfx name="shutter" at={0} volume={0.55} />
      {Array.from({ length: 8 }, (_, i) => (
        <Sfx key={i} name="step" at={Math.round(2 * BEAT + ((duration - 4 * BEAT) * (i + 1)) / 8)} volume={0.12} />
      ))}
      <Sfx name="rise" at={2 * BEAT} volume={0.2} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
