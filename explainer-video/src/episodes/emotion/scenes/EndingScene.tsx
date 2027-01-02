import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { EndCard } from "../../../channels/backlit/EndCard";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { GOLD, Lantern } from "../fire";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Lamp in hand, he walks calmly away into the dark — smaller and smaller,
// the little light swaying with his steps. Then the channel card.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, , c2] = cues;
  const u = interpolate(frame, [0, c2], [0, 1], clamp);
  const s = 1.15 - 0.6 * u;
  const floor = 820 - 260 * u;
  const x = 760 + 520 * u;
  const handR = { x: 34, y: 96 };
  const pose = stickPose({ x, floor, s, handR });
  const sway = 0.06 * Math.sin(frame / 4);
  const card = useRamp(c2, 12);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1.04, 1]} focus={{ x: 960, y: 460 }} hits={[...keyHits(lines, cues, duration)]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.9 * card }}>
          <Floor y={820} />
          <Spotlight x={x} k={0.7 * (1 - u * 0.6)} warm={1} width={600 * s} floor={floor} />
          <Stick x={x} floor={floor} s={s} stride={frame / 7} run={0.25} look={0.15} gaze={0.8} smile={0.6} handR={handR} ink="255, 226, 186" rgb={GOLD} glow={0.6} />
          <div style={{ position: "absolute", inset: 0, transformOrigin: `${pose.arms[1].hand.x}px ${pose.arms[1].hand.y}px`, transform: `rotate(${sway}rad)` }}>
            <Lantern x={pose.arms[1].hand.x} y={pose.arms[1].hand.y} s={s * 1.1} frame={frame} />
          </div>
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.3 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c2 + BEAT} tagline="观察人性 · 理解自己" />}
      {Array.from({ length: Math.floor(c2 / BEAT) }, (_, i) => <Sfx key={i} name="step" at={i * BEAT} volume={0.1 * (1 - i / 20)} />)}
      <Sfx name="boom" at={c2} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[2]} />
    </ObsFrame>
  );
};
