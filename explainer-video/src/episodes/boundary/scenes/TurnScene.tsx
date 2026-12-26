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
void random; void stickPose; void FLOOR; void GhostWord; void pulse; void Spotlight; void ramp; void Stick; void Floor; void interpolate;
import { ASK, Ask, Book, DIM, Family, GOLD, Path, Ring, WARM } from "../ring";

const X = 860, FL = 840, S = 1.2;

// The ring. On 善良不是随叫随到 the asks ping round him again — 现在过来 /
// 在吗？— and he doesn't move. On 自己排进人生 he crouches and draws a ring
// of warm light round himself; on 再分给世界 a book, his family and a little
// path glow up inside it. On 不是把人推开 the asks outside drift back to a
// respectful distance — still there, just outside. On 留出位置 the ring
// blazes, the spotlight turns warm, and he stands up tall and looks up.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const call = hits[0] ?? cues[0] + BEAT;
  const room = hits[1] ?? cues[4] + BEAT;
  const draw = interpolate(frame, [cues[1] + BEAT / 2, cues[2]], [0, 1], { ...clamp, easing: (u) => u * (2 - u) });
  const drawing = frame >= cues[1] && frame < cues[2] + 6 ? 1 : 0;
  const inside = [ramp(frame, cues[2] + BEAT / 2, 10), ramp(frame, cues[2] + BEAT * 1.5, 10), ramp(frame, cues[2] + BEAT * 2.5, 10)];
  const settle = ramp(frame, cues[3], 20);
  const warm = ramp(frame, room, 24);
  const glow = 1 + 0.9 * pulse(frame, room, 10) + 0.4 * warm;
  const sit = drawing ? 0.35 : 0.12 * (1 - warm);
  const look = drawing ? -0.6 : -0.1 + 0.6 * warm;
  // the angle round the ring his hand is at while drawing
  const ang = Math.PI + draw * Math.PI * 2;
  const handR = drawing ? { x: 40 + Math.cos(ang) * 40, y: 120 + Math.sin(ang) * 10 } : undefined;
  const calls = [
    { text: "现在过来", x: 1500, y: 360 },
    { text: "在吗？", x: 330, y: 330 },
    { text: "马上回我", x: 1540, y: 600 },
  ];
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["善良", "位置"]} />
      <Cam frame={frame} duration={duration} push={[1.04, 1]} focus={{ x: 960, y: 520 }} hits={[call, cues[2] + BEAT / 2, room]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.85} warm={Math.max(draw * 0.4, warm)} width={560} floor={FL} />
        <Ring x={X} floor={FL - 14} rx={440} ry={62} k={draw} glow={glow} />
        <Path x={X + 300} floor={FL - 30} k={inside[2]} to={{ x: 1860, y: 610 }} />
        <Book x={X - 270} y={FL - 60} k={inside[0]} s={1.1} />
        <Family x={X + 230} floor={FL + 10} k={inside[1]} s={0.62} />
        {calls.map((c, i) => {
          const k = ramp(frame, call + i * 4, 5);
          const out = 0.25 * settle;
          return <Ask key={c.text} text={c.text} x={c.x + (c.x - 960) * out} y={c.y - 60 * out} k={k * (1 - 0.55 * settle)} s={0.85 * (1 + 0.15 * pulse(frame, call + i * 4, 4))} rgb={ASK} />;
        })}
        <Stick x={X} floor={FL} s={S} sit={sit} look={look} handR={handR} smile={0.5 * warm} ink={warm > 0.4 ? "255, 230, 196" : "236, 240, 246"} rgb={warm > 0.4 ? GOLD : DIM} glow={0.4 + 0.35 * warm} />
        <div style={{ position: "absolute", left: X - 260, top: FL - 520, width: 520, height: 520, borderRadius: "50%", background: `radial-gradient(rgba(${WARM},${0.25 * warm}), rgba(${WARM},0) 70%)` }} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={warm > 0.4 ? GOLD : ASK} opacity={0.15 + 0.1 * warm} />
      {calls.map((_, i) => <Sfx key={i} name="glint" at={call + i * 4} volume={0.2} />)}
      <Sfx name="stamp" at={call} volume={0.4} />
      <Sfx name="rise" at={cues[1]} volume={0.3} />
      {inside.map((_, i) => <Sfx key={i} name="glint" at={cues[2] + BEAT / 2 + i * BEAT} volume={0.3} />)}
      <Sfx name="boom" at={room} volume={0.45} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
