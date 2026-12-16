import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { FocusBox } from "../../../channels/backlit/parts";
import { fonts } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { BASE, Checklist, FOG, Fog, SpeedLines, Treadmill, WARM } from "../road";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });

// Late at night he's still on the treadmill; beside him a to-do list ticks
// itself off, line after line. Then the belt stops. He doubles over, hands
// on his knees, heaving — and in front of him, where a road should be,
// fog rolls in. A big ？ over his head. On 迷路, the fog closes right in.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const stop = ramp(frame, c1, 12);
  const speed = 1 - stop;
  const running = speed > 0.05;
  const done = interpolate(frame, [c0 + 4, c1], [0, 9], clamp);
  const pump = Math.sin(frame / 2.4) * speed;
  const heave = stop * 6 * Math.sin(frame / 5);
  const bend = stop;
  const base = { x: BASE.x - 20, floor: BASE.y - 10 + heave * 0.3, s: 1.25, sit: 0.35 * bend };
  const bp = stickPose(base);
  const kneeL = bp.legs[0].knee, kneeR = bp.legs[1].knee;
  const toKnee = (k: { x: number; y: number }) => ({ x: (k.x - bp.shoulder.x) / base.s, y: (k.y - bp.shoulder.y) / base.s - 6 });
  const handL = bend > 0.5 ? toKnee(kneeL) : { x: -20 - 30 * pump, y: 70 };
  const handR = bend > 0.5 ? toKnee(kneeR) : { x: 20 + 30 * pump, y: 70 };
  const fog = ramp(frame, c1 + BEAT, 3 * BEAT) * 0.7 + (hits[1] !== undefined ? 0.3 * ramp(frame, hits[1], 8) : 0);
  const q = ramp(frame, c2, 6);
  const qs = hits[0] !== undefined && frame >= hits[0] ? 1 + 0.3 * Math.exp(-(frame - hits[0]) / 6) : 1;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.08]} focus={{ x: 960, y: 520 }} hits={[c1, ...hits]}>
        <Floor />
        <Spotlight x={BASE.x} k={0.45} width={760} />
        <SpeedLines frame={frame} k={0.8 * speed} />
        <div style={{ position: "absolute", left: 1480, top: 170, fontFamily: fonts.mono, fontSize: 56, letterSpacing: 6, color: "rgba(200,206,220,0.55)", opacity: 1 - stop }}>23:{String(10 + Math.floor(done * 5)).padStart(2, "0")}</div>
        <Checklist x={240} y={200} done={done} opacity={1 - ramp(frame, c2, 10)} />
        <Treadmill x={BASE.x} floor={BASE.y} s={1.2} frame={frame} speed={speed} />
        <Stick {...base} stride={running ? frame / 2.2 : 0} run={speed} look={-0.1 - 0.5 * bend} handL={handL} handR={handR} ink="232, 236, 242" glow={0.35} />
        <Fog frame={frame} k={fog} x={1300} w={1300} />
        <FocusBox x={BASE.x} y={BASE.y - 20} w={440} h={80} progress={ramp(frame, c1 + 2 * BEAT, 8) * (1 - ramp(frame, c2, 8))} label="原地" color={`rgb(${FOG})`} />
        {q > 0 && (
          <div style={{ position: "absolute", left: bp.head.x - 60, top: bp.head.y - 260, width: 120, textAlign: "center", fontSize: 180, fontWeight: 900, color: `rgb(${WARM})`, opacity: q, transform: `scale(${(0.6 + 0.4 * q) * qs}) rotate(${6 * Math.sin(frame / 8)}deg)`, textShadow: `0 0 30px rgba(${WARM},0.7)` }}>？</div>
        )}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={FOG} opacity={0.12} />
      {Array.from({ length: 9 }, (_, i) => <Sfx key={i} name="step" at={Math.round(c0 + 4 + ((c1 - c0 - 4) * i) / 9)} volume={0.1} />)}
      <Sfx name="shutter" at={c1} volume={0.4} />
      <Sfx name="whoosh" at={c1 + BEAT} volume={0.25} />
      {hits[0] !== undefined && <Sfx name="glint" at={hits[0]} volume={0.35} />}
      {hits[1] !== undefined && <Sfx name="boom" at={hits[1]} volume={0.5} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
