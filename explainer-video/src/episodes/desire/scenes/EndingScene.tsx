import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { EndCard } from "../../../channels/backlit/EndCard";
import { Halo } from "../../../channels/backlit/parts";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Contract, Floor, PAPER, Plane, Spotlight, Stick, WARM, stickPose } from "../contract";
import { HOLD } from "./TurnScene";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });

// He lifts his head. The one contract in his hands folds into a paper plane;
// he throws it, and it climbs out of the warm spotlight and away. Then the
// channel card: 背光观察室 / 观察人性 · 理解自己.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1] = cues;
  const look = ramp(frame, BEAT, 2 * BEAT);
  const fold = ramp(frame, 3 * BEAT, BEAT);
  const throwAt = 5 * BEAT;
  const arm = interpolate(frame, [throwAt - 6, throwAt, throwAt + 12], [0, 1, 0.6], clamp);
  const handR = { x: HOLD.handR.x + (70 - HOLD.handR.x) * arm, y: HOLD.handR.y + (-110 - HOLD.handR.y) * arm };
  const handL = { x: HOLD.handL.x + (-30 - HOLD.handL.x) * arm, y: HOLD.handL.y + (128 - HOLD.handL.y) * arm };
  const pose = { x: 960, s: 1.5, look, handL, handR, smile: 0.6 };
  const p = stickPose(pose);
  const hold = { x: 960, y: p.shoulder.y + 126 };
  // the flight: from the hands up and out to the top right
  const f = interpolate(frame, [throwAt, throwAt + 6 * BEAT], [0, 1], clamp);
  const fx = hold.x + 1100 * f, fy = hold.y - 760 * Math.sin((f * Math.PI) / 2) + 80 * f * f;
  const rot = -28 + 10 * Math.sin(frame / 8);
  const card = useRamp(c1, 12);
  const glow = 0.6 + 0.6 * ramp(frame, keyHits(lines, cues, duration)[0] ?? 1e9, 10);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1.04, 1]} focus={{ x: 960, y: 520 }} hits={[throwAt, ...keyHits(lines, cues, duration)]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.92 * card }}>
          <Floor />
          <Spotlight k={1} warm={1} width={760} />
          <Halo x={960} y={520} r={460} intensity={0.45} rgb={WARM} />
          {frame >= throwAt && (
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <path d={Array.from({ length: 30 }, (_, i) => {
                const g = (i / 29) * f;
                return `${i ? "L" : "M"}${hold.x + 1100 * g} ${hold.y - 760 * Math.sin((g * Math.PI) / 2) + 80 * g * g}`;
              }).join(" ")} fill="none" stroke={`rgba(${PAPER},0.5)`} strokeWidth={3} strokeDasharray="10 14" />
            </svg>
          )}
          <Stick {...pose} glow={glow} rgb={WARM} />
          {fold < 1 && <Contract x={hold.x} y={hold.y} w={110} glow={1} opacity={1 - fold} rot={-20 * fold} open={1 - 0.6 * fold} />}
          {fold > 0 && <Plane x={frame < throwAt ? hold.x : fx} y={frame < throwAt ? hold.y : fy} size={120 * (1 - 0.4 * f)} rot={frame < throwAt ? -10 : rot} opacity={fold * (1 - ramp(frame, throwAt + 5 * BEAT, BEAT))} />}
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={WARM} opacity={0.35 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c1 + BEAT} tagline="观察人性 · 理解自己" />}
      <Sfx name="rise" at={BEAT} volume={0.2} />
      <Sfx name="shutter" at={3 * BEAT} volume={0.3} />
      <Sfx name="whoosh" at={throwAt} volume={0.5} />
      <Sfx name="glint" at={throwAt + 4 * BEAT} volume={0.3} />
      <Sfx name="boom" at={c1} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[1]} />
    </ObsFrame>
  );
};
