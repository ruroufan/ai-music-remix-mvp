import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Beacon, Beams, Need, Plug, RED, Wash, overHead } from "../beacon";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const NEEDS = [
  { kind: "link", label: "连接", x: 560 },
  { kind: "compass", label: "方向", x: 960 },
  { kind: "rest", label: "休息", x: 1360 },
] as const;

// 0 · he walks — and stops dead: a red flare at his knee (the body's pain);
//     then one at his chest (心的痛也一样).
// 1–3 · three icons in a row over him — 连接 · 方向 · 休息 — each one
//     lighting on its beat.
// 4 · a plug in the wall feeds the beacon; on 拔掉电源 it's yanked out,
//     sparks — and the beacon goes on turning, faster.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, , , c4] = cues;
  const hits = keyHits(lines, cues, duration);
  const walk = interpolate(frame, [0, c0 + 2 * BEAT], [0, 1], clamp);
  const walking = frame < c0 + 2 * BEAT;
  const x = 760 + 200 * walk;
  const knee = ramp(frame, c0 + 2 * BEAT, 4) * Math.exp(-Math.max(0, frame - c0 - 2 * BEAT) / 18);
  const heart = ramp(frame, c0 + 5 * BEAT, 4) * Math.exp(-Math.max(0, frame - c0 - 5 * BEAT) / 18);
  const icons = ramp(frame, c1 - 6, 10) * (1 - ramp(frame, c4, 10));
  const plugK = ramp(frame, c4, 10);
  const pulled = hits[3] !== undefined ? ramp(frame, hits[3], 6) : 0;
  const spin = 1 + 0.8 * pulled;
  const pose = { x, floor: FLOOR, s: 1.25, look: -0.1, stride: walking ? frame / 5 : 0, run: walking ? 0.35 : 0, handL: heart > 0.1 ? { x: 20, y: 40 } : undefined, handR: knee > 0.1 ? { x: 20, y: 150 } : undefined };
  const p = stickPose(pose);
  const b = overHead(p.head, p.r);
  const kneeAt = p.legs[1].knee, chest = { x: p.neck.x, y: p.neck.y + 40 };
  const flare = (at: { x: number; y: number }, k: number) => k > 0.02 && (
    <div style={{ position: "absolute", left: at.x - 90, top: at.y - 90, width: 180, height: 180, borderRadius: 90, background: `radial-gradient(circle, rgba(${RED},${0.9 * k}) 0%, rgba(${RED},0) 70%)` }} />
  );
  const socket = { x: 1500, y: 680 };
  return (
    <ObsFrame duration={duration}>
      <Wash frame={frame} spin={spin} cover={1 - 0.6 * plugK} y={b.y} />
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 460 }} hits={[c0 + 2 * BEAT, c0 + 5 * BEAT, ...hits]}>
        <Floor />
        <Spotlight x={x} k={0.35} width={700} />
        <Beams x={b.x} y={b.y} frame={frame} spin={spin} cover={icons > 0.5 ? 1 : 0} beams={icons > 0.5 ? 0.5 : 1} />
        {plugK > 0 && <div style={{ position: "absolute", inset: 0, opacity: plugK }}><Plug x={socket.x} y={socket.y} out={pulled} to={{ x: b.x + 30, y: b.y - 4 }} frame={frame} /></div>}
        <Stick {...pose} ink="232, 236, 242" rgb={RED} glow={0.35} />
        {flare(kneeAt, knee)}
        {flare(chest, heart)}
        <Beacon x={b.x} y={b.y} frame={frame} s={1.1} spin={spin} />
        {icons > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: icons }}>
            {NEEDS.map((n, i) => {
              const h = hits[i];
              const on = h !== undefined ? ramp(frame, h, 4) : 0;
              return <Need key={n.kind} kind={n.kind} label={n.label} x={n.x} y={200} on={on} t={h !== undefined ? frame - h : -1} size={170} />;
            })}
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={RED} opacity={0.12} />
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} name="step" at={i * 10} volume={0.12} />)}
      <Sfx name="stamp" at={c0 + 2 * BEAT} volume={0.4} />
      <Sfx name="stamp" at={c0 + 5 * BEAT} volume={0.35} />
      {hits.slice(0, 3).map((h, i) => <Sfx key={i} name="glint" at={h} volume={0.4} />)}
      {hits[3] !== undefined && <Sfx name="shatter" at={hits[3]} volume={0.35} />}
      {hits[3] !== undefined && <Sfx name="glitch" at={hits[3] + BEAT} volume={0.3} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
