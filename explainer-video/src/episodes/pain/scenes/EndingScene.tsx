import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { EndCard } from "../../../channels/backlit/EndCard";
import { Halo } from "../../../channels/backlit/parts";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, Spotlight, Stick } from "../../desire/contract";
import { AMBER, Beacon, Beams, Wash } from "../beacon";
import { FRONT } from "./TurnScene";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// The lamp, warm now, turning slowly in front of him — 信号. On 走出它 it
// slows, and goes out. He sits down, quietly, in a warm light. Then the
// channel card: 背光观察室 / 观察人性 · 理解自己.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const outAt = hits[1] ?? c1 + BEAT;
  const k = interpolate(frame, [outAt, outAt + 3 * BEAT], [1, 0], clamp);
  const spin = 0.35 * k;
  const sit = interpolate(frame, [outAt + BEAT, outAt + 3 * BEAT], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const card = useRamp(c2, 12);
  return (
    <ObsFrame duration={duration}>
      <Wash frame={frame} k={k * 0.6} warm={1} spin={Math.max(spin, 0.01)} x={FRONT.x} y={FRONT.y} />
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1.05, 1]} focus={{ x: 1060, y: 480 }} hits={[...hits]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.92 * card }}>
          <Floor />
          <Spotlight x={880} k={0.8} warm={1} width={760} />
          <Halo x={FRONT.x} y={FRONT.y - 30} r={320} intensity={0.4 * k} rgb={AMBER} />
          <Beams x={FRONT.x} y={FRONT.y} frame={frame} s={1.6} k={k} warm={1} spin={Math.max(spin, 0.01)} beams={0.6} />
          <Stick x={880} floor={FLOOR} s={1.35} sit={sit} stool gaze={1 - 0.8 * sit} look={0.35 - 0.45 * sit} smile={0.6 + 0.3 * sit} ink="255, 226, 176" rgb={AMBER} glow={0.7} />
          <Beacon x={FRONT.x} y={FRONT.y} frame={frame} s={1.6} k={k} warm={1} spin={Math.max(spin, 0.01)} />
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={AMBER} opacity={0.3 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c2 + BEAT} tagline="观察人性 · 理解自己" />}
      {hits[0] !== undefined && <Sfx name="glint" at={hits[0]} volume={0.35} />}
      <Sfx name="whoosh" at={outAt} volume={0.2} />
      <Sfx name="boom" at={c2} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[2]} />
    </ObsFrame>
  );
};
