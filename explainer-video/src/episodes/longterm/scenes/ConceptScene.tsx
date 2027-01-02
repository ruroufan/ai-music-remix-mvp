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
import { Sprout } from "../../enfp/field";
import { DIM, GOLD, RED, Roots, Snowball, Soil } from "../growth";

const FL = 620, X = 560;

// The ground cut open. Above: a tiny sprout, him beside it; below: its roots,
// spreading a little further every bar. Two bars on the left: 一年 — a tall
// guess, a small truth; 十年 — a small guess and a truth that shoots past the
// top. To the right a snowball starts rolling and grows as it goes. Behind:
// 复利. 短期波动: a jagged red line jitters across; the snowball rolls on.
// 不慌: the roots glow.
export const ConceptScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, , c4] = cues;
  const hits = keyHits(lines, cues, duration);
  const h1 = hits[0] ?? c1, h2 = hits[1] ?? duration - 2 * BEAT;
  const tG = frame >= h1 ? frame - h1 : -1;
  const grow = interpolate(frame, [0, duration], [0.1, 1], clamp);
  const bars = ramp(frame, c0, 8) * (1 - ramp(frame, c2, 10));
  const ten = interpolate(frame, [c1, c1 + 24], [0, 1], { ...clamp, easing: ease });
  const roll = interpolate(frame, [c2, duration], [0, 1], clamp);
  const bx = 900 + 760 * roll, br = 18 + 70 * roll * roll;
  const wobble = ramp(frame, c4, 6) * (1 - ramp(frame, c4 + 2 * BEAT + 6, 8));
  const calm = pulse(frame, h2, 14);
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="复利" t={tG} size={340} y={330} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["十年", ""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 560 }} hits={hits}>
        <Soil y={FL} depth={240} />
        <Floor y={FL} opacity={0.8} />
        <Spotlight x={X} k={0.6} warm={0.3 + 0.4 * grow} width={380} floor={FL} />
        <Roots x={X + 90} y={FL} g={grow} spread={1.1} depth={200} glow={Math.min(1, calm + 0.2 * grow)} />
        <Sprout x={X + 90} y={FL} g={1} size={1.2 + 0.6 * grow} />
        <Stick x={X - 40} floor={FL} s={0.85} look={0.4} gaze={0.5} ink="236, 232, 222" rgb={GOLD} glow={0.4} />
        {/* 一年 vs 十年: guess (outline) and truth (filled) */}
        {bars > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: bars }}>
            {[{ x: 1120, lab: "一年", guess: 260, real: 70 }, { x: 1440, lab: "十年", guess: 120, real: 120 + 290 * ten }].map((b) => (
              <React.Fragment key={b.lab}>
                <div style={{ position: "absolute", left: b.x - 60, top: FL - 20 - b.guess, width: 120, height: b.guess, border: `4px dashed rgba(${DIM},0.9)`, boxSizing: "border-box" }} />
                <div style={{ position: "absolute", left: b.x - 44, top: FL - 20 - b.real, width: 88, height: b.real, background: `rgba(${b.lab === "十年" ? GOLD : RED},0.85)`, boxShadow: `0 0 20px rgba(${b.lab === "十年" ? GOLD : RED},0.5)` }} />
                <div style={{ position: "absolute", left: b.x - 80, top: FL + 20, width: 160, textAlign: "center", fontSize: 40, fontWeight: 900, color: "rgba(236,232,222,0.9)" }}>{b.lab}</div>
              </React.Fragment>
            ))}
          </div>
        )}
        {roll > 0 && <Snowball x={bx} floor={FL} r={br} rot={(bx - 900) / Math.max(20, br)} k={ramp(frame, c2, 6)} />}
        {wobble > 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: wobble }}>
            <polyline points={Array.from({ length: 30 }, (_, i) => `${800 + i * 38},${330 + 90 * Math.sin(i * 1.7 + frame * 0.6) * random(`w${i}`)}`).join(" ")} stroke={`rgb(${RED})`} strokeWidth={5} fill="none" strokeLinejoin="round" />
          </svg>
        )}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={GOLD} opacity={0.12 + 0.1 * grow} />
      <Sfx name="rise" at={c1} volume={0.25} />
      <Sfx name="glitch" at={c4} volume={0.25} />
      {hits.map((h) => <Sfx key={h} name="glint" at={h} volume={0.45} />)}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
