import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { EndCard } from "../../../channels/backlit/EndCard";
import { Halo } from "../../../channels/backlit/parts";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, Spotlight, Stick } from "../../desire/contract";
import { CX, GOLD, Ring } from "../ring";
import { LIGHT } from "./TurnScene";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// He stands in the light and looks back over his shoulder at the ring, far
// off now — and smiles. Then the channel card: 背光观察室 / 观察人性 · 理解自己.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1] = cues;
  const back = interpolate(frame, [BEAT, 2 * BEAT], [0, -1], clamp);
  const smile = interpolate(frame, [2 * BEAT, 3 * BEAT], [0.5, 1], clamp);
  const wave = interpolate(frame, [4 * BEAT, 5 * BEAT, 7 * BEAT, 8 * BEAT], [0, 1, 1, 0], clamp);
  const handL = { x: -26 - 90 * wave, y: 128 - 210 * wave + 12 * wave * Math.sin(frame / 3) };
  const card = useRamp(c1, 12);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1.05, 1]} focus={{ x: 1200, y: 500 }} hits={[...keyHits(lines, cues, duration)]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.92 * card }}>
          <Floor />
          <div style={{ position: "absolute", inset: 0, transformOrigin: `${CX - 300}px 500px`, transform: "translateX(-260px) scale(0.55)", opacity: 0.55, filter: "blur(2px)" }}>
            <Spotlight k={0.3} width={1100} />
            <Ring frame={frame} middle={null} />
          </div>
          <Spotlight x={LIGHT} k={1} warm={1} width={640} />
          <Halo x={LIGHT} y={500} r={460} intensity={0.6} rgb={GOLD} />
          <Stick x={LIGHT} floor={FLOOR} s={1.35} gaze={back} smile={smile} look={0.1} handL={handL} ink="255, 220, 160" rgb={GOLD} glow={1} />
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.35 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c1 + BEAT} tagline="观察人性 · 理解自己" />}
      <Sfx name="glint" at={2 * BEAT} volume={0.35} />
      <Sfx name="whoosh" at={4 * BEAT} volume={0.2} />
      <Sfx name="boom" at={c1} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[1]} />
    </ObsFrame>
  );
};
