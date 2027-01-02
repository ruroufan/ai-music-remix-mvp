import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { EndCard } from "../../../channels/backlit/EndCard";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick } from "../../desire/contract";
import { Door, FLOOR, GOLD } from "../vote";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const DOOR = 1300;

// Gold now, he walks to a door at the back of the stage, pushes it open —
// light floods out — and walks in, smaller, into the light. Then the channel
// card: 背光观察室 / 观察人性 · 理解自己.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1] = cues;
  const walk = interpolate(frame, [BEAT, 4 * BEAT], [0, 1], clamp);
  const push = interpolate(frame, [4 * BEAT, 5 * BEAT], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const inside = interpolate(frame, [5 * BEAT, 8 * BEAT], [0, 1], clamp);
  const x = 700 + (DOOR - 70 - 700) * walk + 70 * inside;
  const s = 1.4 - 0.5 * inside;
  const floor = FLOOR - 40 * inside;
  const moving = (walk > 0 && walk < 1) || (inside > 0 && inside < 1);
  const handR = push > 0 && push < 1 ? { x: 110, y: 30 } : { x: 26, y: 128 };
  const card = useRamp(c1, 12);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1.02, 1.08]} focus={{ x: DOOR, y: 560 }} hits={[4 * BEAT, ...keyHits(lines, cues, duration)]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.92 * card }}>
          <Floor />
          <Spotlight x={x} k={1} warm={1} width={520} />
          <Door x={DOOR} floor={FLOOR} w={300} h={500} open={push} light={0.3 + 1.2 * push} rgb={GOLD} />
          {push > 0 && <div style={{ position: "absolute", left: DOOR - 150, top: FLOOR, width: 300, height: 220, background: `linear-gradient(180deg, rgba(${GOLD},${0.35 * push}), transparent)`, transform: "perspective(400px) rotateX(55deg)", transformOrigin: "50% 0%" }} />}
          <div style={{ position: "absolute", inset: 0, opacity: 1 - interpolate(inside, [0.6, 1], [0, 1], clamp) }}>
            <Stick x={x} s={s} floor={floor} stride={moving ? frame / 5 : 0} run={moving ? 0.5 : 0} handR={handR} ink="255, 214, 150" rgb={GOLD} glow={1} smile={0.7} look={0.2} />
          </div>
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.35 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c1 + BEAT} tagline="观察人性 · 理解自己" />}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Sfx key={i} name="step" at={BEAT + i * 8} volume={0.18} />
      ))}
      <Sfx name="whoosh" at={4 * BEAT} volume={0.4} />
      <Sfx name="glint" at={4 * BEAT + 6} volume={0.4} />
      <Sfx name="boom" at={c1} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[1]} />
    </ObsFrame>
  );
};
