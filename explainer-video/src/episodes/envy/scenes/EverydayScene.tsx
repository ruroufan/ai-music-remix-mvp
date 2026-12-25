import React from "react";
import { useCurrentFrame, interpolate, random } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, GhostWord, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const pulse = (frame: number, at: number, tau = 5) => (frame >= at ? Math.exp(-(frame - at) / tau) : 0);
void random; void stickPose; void FLOOR; void GhostWord; void pulse; void Spotlight; void ramp; void Stick; void Floor;
import { DIM, Photo, type PhotoKind } from "../stage";
import { FaceGlow, Phone, SCREEN } from "../../attention/screen";
import { HOLD, phoneAt } from "../../attention/hold";

const X = 900, FL = 820, S = 1.2;
const PICS: { kind: PhotoKind; caption: string; x: number; y: number; rot: number }[] = [
  { kind: "body", caption: "好身材", x: 1340, y: 330, rot: 6 },
  { kind: "travel", caption: "到处旅行", x: 520, y: 330, rot: -7 },
  { kind: "work", caption: "自由职业", x: 1420, y: 560, rot: -4 },
];

// He scrolls. Out of the screen, on the beat, the photos fly up and hang
// round him — 好身材 · 到处旅行 · 自由职业 — and every one that lands
// bends him a little. He turns the phone off: the light goes, the photos
// stay. On 哪哪都不对 they slam down on top of him, and he's doubled over.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const crush = hits[0] ?? cues[3] + BEAT;
  const lands = [cues[0] + BEAT, cues[1] + BEAT, cues[1] + 3 * BEAT];
  const n = lands.filter((l) => frame >= l).length;
  const off = ramp(frame, cues[2] + BEAT, 6);
  const fall = ramp(frame, crush, 10);
  const sit = 0.1 * n + 0.3 * fall;
  const look = -0.2 - 0.25 * n - 0.4 * fall;
  const ph = phoneAt(X, FL, S, sit);
  const pose = stickPose({ x: X, floor: FL, s: S, sit, look, handL: HOLD.l, handR: HOLD.r });
  const jolt = lands.reduce((a, l) => a + 10 * pulse(frame, l), 0) + 16 * pulse(frame, crush, 6);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["不对"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 480 }} hits={[...lands, ...hits]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.85} width={560} floor={FL} />
        {PICS.map((p, i) => {
          const at = lands[i];
          if (frame < at - 10) return null;
          const u = ramp(frame, at - 10, 10);
          // from the phone up to its place; on the crush, down onto his back
          const tx = p.x + (pose.shoulder.x + (i - 1) * 60 - p.x) * fall, ty = p.y + (pose.shoulder.y - 40 - i * 20 - p.y) * fall;
          const x = ph.x + (tx - ph.x) * u, y = ph.y + (ty - ph.y) * u;
          return <Photo key={p.kind} kind={p.kind} caption={p.caption} x={x} y={y} rot={p.rot * (1 - fall) + (i - 1) * 12 * fall} s={(0.3 + 0.7 * u) * (1 + 0.15 * pulse(frame, at, 4)) * (1 - 0.35 * fall)} />;
        })}
        <FaceGlow x={pose.head.x + 10} y={pose.head.y + 20} k={1 - off} />
        <Stick x={X} floor={FL + jolt * 0.3} s={S} sit={sit} look={look} handL={HOLD.l} handR={HOLD.r} ink="232, 236, 242" rgb={off > 0.5 ? DIM : SCREEN} glow={0.35} />
        <Phone x={ph.x} y={ph.y} w={40} rot={-12} scroll={frame * 3 * (1 - off)} dark={off} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={SCREEN} opacity={0.12} />
      {lands.map((l) => <Sfx key={l} name="shutter" at={l} volume={0.4} />)}
      <Sfx name="step" at={cues[2] + BEAT} volume={0.3} />
      <Sfx name="boom" at={crush} volume={0.5} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
