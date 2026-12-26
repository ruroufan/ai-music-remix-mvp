import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Halo } from "../../../channels/backlit/parts";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, Spotlight, Stick } from "../../desire/contract";
import { Boulder, DIM, GOLD, Lever, leverEnds } from "../lever";
import { SLOPE } from "./HookScene";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
export const SEESAW = { x: 960, len: 1000 };
export const TILT = 0.32; // radians: how high the far end goes

// He's back pushing the boulder uphill (我今天多努力了？). Then the slope
// levels out and the boulder melts down into a fulcrum; a plank lies across
// it — a seesaw. He steps onto the near end and presses, lightly — and the
// far end swings up high. On 消耗 a grey tag drops away from his end; on
// 资产 a golden one rises on the high end. The spotlight warms.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const morph = ramp(frame, c1, 2 * BEAT);
  const level = SLOPE * (1 - morph);
  const pressAt = hits[0] ?? c2 + BEAT;
  const tilt = TILT * interpolate(frame, [pressAt, pressAt + 10], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 2) * Math.cos(t * 3) });
  const warm = interpolate(frame, [pressAt, duration], [0, 1], clamp);
  const e = leverEnds(SEESAW.x, FLOOR, SEESAW.len, tilt); // his (left) end goes down, the far end up
  const pushing = morph < 0.5;
  const step = ramp(frame, c1 + 2 * BEAT, 12);
  const meX = pushing ? 740 : interpolate(step, [0, 1], [560, e.left.x + 60]);
  const meFloor = pushing ? FLOOR : interpolate(step, [0, 1], [FLOOR, e.left.y + 20]);
  const strain = Math.sin(frame / 9);
  const waste = ramp(frame, c3, 8);
  const asset = hits[1] !== undefined ? ramp(frame, hits[1], 8) : 0;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 520 }} hits={[c1, pressAt, ...hits]}>
        <Floor />
        <Spotlight x={pushing ? 860 : 960} k={0.55 + 0.3 * warm} warm={warm} width={900} />
        <Halo x={e.right.x} y={e.right.y - 60} r={260} intensity={0.4 * asset} rgb={GOLD} />
        <div style={{ position: "absolute", inset: 0, transformOrigin: "900px 820px", transform: `rotate(${level}deg)` }}>
          {pushing && <Boulder x={990} y={FLOOR - 150} r={150} spin={4 * strain} />}
          {!pushing && <Boulder x={SEESAW.x} y={FLOOR - 120 * (1 - morph) - 30 * morph} r={120 - 90 * morph} opacity={1 - morph} />}
        </div>
        {morph > 0.3 && <Lever x={SEESAW.x} floor={FLOOR} len={SEESAW.len} tilt={tilt} rgb={GOLD} glow={0.3 + 0.7 * warm} opacity={ramp(frame, c1 + BEAT, 10)} />}
        <div style={{ position: "absolute", inset: 0, transformOrigin: "900px 820px", transform: `rotate(${pushing ? level : 0}deg)` }}>
          <Stick x={meX} floor={meFloor} s={1.25} stride={pushing ? frame / 9 : step > 0 && step < 1 ? frame / 6 : 0} run={pushing ? 0.35 : step > 0 && step < 1 ? 0.3 : 0} look={pushing ? -0.25 : 0.1 + 0.4 * warm} handL={pushing ? { x: 74, y: 78 + 6 * strain } : undefined} handR={pushing ? { x: 86, y: 92 - 6 * strain } : undefined} gaze={pushing ? 0 : 0.6 * warm} smile={0.5 * warm} ink="240, 232, 216" rgb={GOLD} glow={0.35 + 0.4 * warm} />
        </div>
        {waste > 0 && (
          <div style={{ position: "absolute", left: meX - 60, top: meFloor - 330 + 60 * waste, opacity: waste * (1 - 0.6 * asset), padding: "4px 18px", border: `2px solid rgb(${DIM})`, borderRadius: 8, fontSize: 36, fontWeight: 800, color: `rgb(${DIM})` }}>消耗</div>
        )}
        {asset > 0 && (
          <div style={{ position: "absolute", left: e.right.x - 80, top: e.right.y - 130 - 30 * asset, opacity: asset, transform: `scale(${1 + 0.3 * Math.exp(-(frame - (hits[1] ?? 0)) / 6)})`, padding: "6px 22px", border: `3px solid rgb(${GOLD})`, borderRadius: 10, background: "rgba(10,12,16,0.85)", fontSize: 46, fontWeight: 900, letterSpacing: 8, color: `rgb(${GOLD})`, boxShadow: `0 0 30px rgba(${GOLD},0.6)` }}>资产</div>
        )}
      </Cam>
      <Bokeh frame={frame} n={7} rgb={GOLD} opacity={0.12 + 0.25 * warm} />
      {Array.from({ length: Math.floor(c1 / (2 * BEAT)) }, (_, i) => <Sfx key={i} name="step" at={i * 2 * BEAT} volume={0.15} />)}
      <Sfx name="whoosh" at={c1} volume={0.3} />
      <Sfx name="stamp" at={pressAt} volume={0.4} />
      <Sfx name="rise" at={pressAt} volume={0.3} />
      {hits[1] !== undefined && <Sfx name="glint" at={hits[1]} volume={0.45} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
