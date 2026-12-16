import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { BASE, Beacon, Clock, MapSheet, Roads, WARM, onRoad } from "../road";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
export const TURN_END = 0.22; // how far down the road he is when the scene ends

// He's walking towards the fork — and on 停下来 he stops. He holds the map
// up and looks at it, head raised; then head down again. He folds it away
// and steps onto the straight road: not fast, but steady, every step on
// the beat. The spotlight on him warms. On 你这边, a clock falls in beside
// him, walking too.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const stopAt = hits[0] ?? BEAT * 2;
  const approach = interpolate(frame, [0, stopAt], [0, 1], clamp);
  const up = ramp(frame, c1, 8) * (1 - ramp(frame, c1 + 4 * BEAT, 8));
  const mapOpen = ramp(frame, c1, 8) * (1 - ramp(frame, c2, 8));
  const p = interpolate(frame, [c2 + 4, duration], [0, TURN_END], clamp);
  const onWay = frame >= c2 + 4;
  const pos = onWay ? onRoad(p) : { x: BASE.x - 260 + 260 * approach, floor: BASE.y, s: 1.25 };
  const walking = frame < stopAt || onWay;
  const warm = interpolate(frame, [c2, duration], [0, 1], clamp);
  const mapUp = mapOpen > 0.05;
  const handL = mapUp ? { x: 50, y: 10 - 50 * up } : undefined;
  const handR = mapUp ? { x: 110, y: 20 - 50 * up } : undefined;
  const sp = stickPose({ ...pos, handL, handR });
  const clock = hits[1] !== undefined ? ramp(frame, hits[1], 10) : 0;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 1000, y: 560 }} hits={[stopAt, c1, ...hits]}>
        <Floor />
        <Beacon k={0.5 + 0.4 * warm} frame={frame} />
        <Roads straight={1} loop={1} warm={0.3 + 0.6 * warm} loopDim={0.5 + 0.5 * warm} />
        <Spotlight x={pos.x} k={0.45 + 0.3 * warm} warm={warm} width={600} floor={pos.floor} />
        <Stick {...pos} handL={handL} handR={handR} stride={walking ? frame / 7.5 : 0} run={walking ? 0.3 : 0} gaze={mapUp ? 1 : 0} look={mapUp ? 0.2 + 0.7 * up - 0.5 * (1 - up) : 0.05} ink={`255, ${Math.round(236 - 20 * warm)}, ${Math.round(226 - 60 * warm)}`} rgb={WARM} glow={0.4 + 0.4 * warm} />
        <MapSheet x={sp.shoulder.x + 120 * pos.s} y={sp.shoulder.y - 10 - 60 * up} open={mapOpen} s={pos.s / 1.25} frame={frame} glow={0.4} />
        {clock > 0 && <Clock x={pos.x + 110 * pos.s} y={pos.floor - 90 * pos.s + 6 * Math.sin(frame / 3.75)} r={40 * pos.s} frame={frame} opacity={clock} />}
      </Cam>
      <Bokeh frame={frame} n={7} rgb={WARM} opacity={0.12 + 0.25 * warm} />
      <Sfx name="stamp" at={stopAt} volume={0.4} />
      <Sfx name="shutter" at={c1} volume={0.35} />
      <Sfx name="shutter" at={c2} volume={0.25} />
      {Array.from({ length: Math.max(0, Math.floor((duration - c2 - 4) / BEAT)) }, (_, i) => <Sfx key={i} name="step" at={c2 + 4 + i * BEAT} volume={0.14} />)}
      {hits[1] !== undefined && <Sfx name="glint" at={hits[1]} volume={0.4} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
