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
import { DIM, Fork, GOLD, RED, STAGE, Stage, WARM } from "../stage";

const X = 960, FL = 840, S = 1.1;

// The fork. A steep, rocky road climbs left to the far stage; a quiet path
// bends off to the right toward a small warm lamp. He stops where they part
// and looks one way, then the other. On 他的苦，我愿意吃吗 a red question
// mark slams over him. On 去吃那个苦 the steep road lights and a small
// figure is already on it, climbing, slipping, climbing. On 好好过自己的日子
// the quiet path glows warm and the lamp comes on.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const ask = hits[0] ?? cues[1] + BEAT;
  const home = hits[1] ?? cues[4] + 2 * BEAT;
  const left = ramp(frame, cues[2] + BEAT, 10) * (1 - 0.6 * ramp(frame, cues[3], 12));
  const right = ramp(frame, home, 14);
  const gaze = frame < cues[2] ? Math.sin(frame / 18) * 0.9 : frame < cues[3] ? -0.9 : 0.9 * ramp(frame, cues[3], 12);
  const qk = ramp(frame, ask, 6) * (1 - ramp(frame, cues[2] + BEAT, 10));
  const q = pulse(frame, ask, 5);
  // the climber on the steep road: up, a slip back, up again
  const cu = frame >= cues[2] ? ((frame - cues[2]) / 90) % 1 : 0;
  const climb = cu - 0.25 * Math.max(0, Math.sin(cu * Math.PI * 3)) ** 8;
  const cx = X - 80 - 420 * climb, cy = FL + 30 - (FL - 330) * climb;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["愿意吗", "自己的日子"]} />
      <Cam frame={frame} duration={duration} push={[1.02, 1.07]} focus={{ x: 960, y: 520 }} hits={[...hits, cues[2] + BEAT]}>
        <Floor y={FL} />
        <Fork x={X} floor={FL} left={left} right={right} />
        <Stage x={420} y={330} w={300} k={0.8} glare={0.8 + 0.6 * left} s={0.45} />
        {/* the lamp at the end of his own path */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <line x1={1700} y1={720} x2={1700} y2={560} stroke={`rgba(${DIM},0.9)`} strokeWidth={6} />
          <circle cx={1700} cy={548} r={18} fill={`rgba(${WARM},${0.3 + 0.7 * right})`} style={{ filter: `drop-shadow(0 0 ${10 + 40 * right}px rgba(${WARM},0.9))` }} />
        </svg>
        {left > 0.05 && <Stick x={cx} floor={cy} s={0.45} run={0.5} stride={frame * 0.4} look={0.3} ink="220, 224, 232" rgb={STAGE} glow={0.5} opacity={left} />}
        <Spotlight x={X} k={0.75} warm={right} width={460} floor={FL} />
        <Stick x={X} floor={FL} s={S} look={0.1} gaze={gaze} ink={right > 0.5 ? "255, 230, 196" : "232, 236, 242"} rgb={right > 0.5 ? GOLD : DIM} glow={0.4 + 0.3 * right} />
        {qk > 0 && <div style={{ position: "absolute", left: X - 60, top: FL - 330 * S - 210, width: 120, textAlign: "center", fontSize: 170, fontWeight: 900, lineHeight: 1, color: `rgb(${RED})`, opacity: qk, transform: `scale(${1 + 0.5 * q})`, textShadow: `0 0 30px rgba(${RED},0.8)` }}>?</div>}
        <div style={{ position: "absolute", left: 1500, top: 470, fontSize: 34, fontWeight: 900, letterSpacing: 6, color: `rgba(${WARM},${right})`, whiteSpace: "nowrap" }}>自己的日子</div>
      </Cam>
      <Bokeh frame={frame} n={6} rgb={right > 0.5 ? GOLD : STAGE} opacity={0.15} />
      <Sfx name="step" at={0} volume={0.2} />
      <Sfx name="stamp" at={ask} volume={0.5} />
      <Sfx name="rise" at={cues[2]} volume={0.25} />
      <Sfx name="glint" at={home} volume={0.5} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
