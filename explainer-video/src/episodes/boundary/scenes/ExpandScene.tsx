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
import { ASK, Ask, DIM, GOLD, WARM } from "../ring";

const X = 960, FL = 840, S = 1.2;
const SWARM = [
  { text: "帮个忙", a: -2.6, r: 520 },
  { text: "就这一次", a: -0.5, r: 560 },
  { text: "在吗？", a: -1.6, r: 470 },
  { text: "周末有空吗", a: -0.15, r: 640 },
  { text: "顺便一下", a: -2.95, r: 600 },
  { text: "你最好了", a: -1.05, r: 500 },
];
const EXPLAIN = ["因为……", "其实我……", "不好意思……", "真的是……"];

// He stands up straight. The bubbles swarm in on him; he lifts one hand,
// gently, palm out — and everything goes dark but four words, 这次不行. The
// bubbles back off, one by one. On 解释越多 little apologetic bubbles sprout
// round his own head (因为…… 其实我……) and he shrinks; they pop. On 听不懂的
// 人 a pile of ten explanations stacks up at the side — and on 解释十句也没用
// it falls apart.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const no = hits[0] ?? cues[1] + BEAT;
  const pile = hits[1] ?? cues[4] + BEAT;
  const swarm = ramp(frame, 0, 30) * (1 - 0.15 * ramp(frame, cues[0] + BEAT, 20));
  const back = SWARM.map((_, i) => ramp(frame, no + BEAT + i * 4, 14));
  const dark = ramp(frame, no, 3) * (1 - ramp(frame, cues[2] - 6, 12));
  const words = ramp(frame, no, 4) * (1 - 0.75 * ramp(frame, cues[2], 12));
  const hand = ramp(frame, no - 6, 6) * (1 - ramp(frame, cues[2], 12));
  const explain = ramp(frame, cues[2] + BEAT, 8) * (1 - ramp(frame, cues[3], 6));
  const shrink = explain;
  const stack = ramp(frame, cues[4], 8);
  const fall = ramp(frame, pile, 18);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["不行", "十句"]} />
      <Cam frame={frame} duration={duration} push={[1.02, 1.07]} focus={{ x: 960, y: 520 }} hits={[...hits, cues[3]]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.85} width={480} warm={0.4 * words} floor={FL} />
        {SWARM.map((b, i) => {
          const r = b.r * (1.15 - 0.45 * swarm + 1.1 * back[i]);
          return <Ask key={b.text} text={b.text} x={X + Math.cos(b.a) * r} y={560 + Math.sin(b.a) * r * 0.62} k={Math.min(1, swarm * 1.5) * (1 - back[i])} s={0.9 - 0.3 * back[i]} />;
        })}
        <Stick x={X} floor={FL} s={S} sit={0.1 * shrink} look={0.05 - 0.4 * shrink} handR={hand > 0 ? { x: 40 + 50 * hand, y: 70 - 120 * hand } : undefined} ink="236, 240, 246" rgb={words > 0.3 ? WARM : DIM} glow={0.4} />
        {EXPLAIN.map((e, i) => <Ask key={e} text={e} x={X + (i % 2 ? 190 : -190)} y={FL - 470 - (i >> 1) * 90} k={explain * ramp(frame, cues[2] + BEAT + i * 5, 5)} s={0.7} rgb="200, 206, 216" dark />)}
        {/* ten explanations piling up, then falling apart */}
        {Array.from({ length: 10 }, (_, i) => {
          const k = ramp(frame, cues[4] + i * 3, 5) * stack;
          const dx = (random(`fx${i}`) - 0.5) * 500 * fall, dy = fall * fall * 500 * (0.5 + random(`fy${i}`));
          return <Ask key={i} text={i % 2 ? "其实我……" : "因为……"} x={1520 + dx + (i % 2) * 30} y={FL - 60 - i * 54 + dy} k={k * (1 - fall)} s={0.62} rgb={ASK} dark />;
        })}
      </Cam>
      {/* only four words are lit */}
      <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${0.82 * dark})` }} />
      {words > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontSize: 190, fontWeight: 900, letterSpacing: 30, paddingLeft: 30, color: `rgb(255,236,206)`, opacity: words, transform: `scale(${1 + 0.1 * pulse(frame, no, 5)})`, textShadow: `0 0 50px rgba(${GOLD},0.85), 0 0 120px rgba(${WARM},0.5)` }}>这次不行</div>}
      <Bokeh frame={frame} n={6} rgb={ASK} opacity={0.12} />
      <Sfx name="stamp" at={no} volume={0.6} />
      {SWARM.map((_, i) => <Sfx key={i} name="whoosh" at={no + BEAT + i * 4} volume={0.1} />)}
      <Sfx name="glitch" at={cues[2] + BEAT} volume={0.2} />
      <Sfx name="shatter" at={pile} volume={0.35} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
