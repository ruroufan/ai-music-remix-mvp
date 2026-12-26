import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Calendar, DIM, GOLD, PAPER, type Cell } from "../calendar";
import { DAY } from "./ConceptScene";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, HALF_BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const G = { ...DAY, x: 520 };
const MINE = [
  { cell: 6, text: "运动" },
  { cell: 13, text: "阅读" },
  { cell: 20, text: "独处" },
];
const FILL = ["睡觉", "睡觉", "睡觉", "睡觉", "睡觉", "睡觉", "工作", "工作", "会议", "工作", "通勤", "吃饭", "工作", "消息", "工作", "工作", "会议", "家务", "吃饭", "消息", "工作"];

// The same empty planner. With a pen of light he writes three squares
// first — 运动 · 阅读 · 独处 — each one on a beat, each one lighting up
// gold. Only then does everything else pour into the gaps. On 排, the three
// gold squares flare.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, , c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const writeAt = MINE.map((_, i) => c1 + (1 + 2 * i) * BEAT);
  const flare = hits[1] !== undefined && frame >= hits[1] ? Math.exp(-(frame - hits[1]) / 10) : 0;
  const lock = hits[0] !== undefined && frame >= hits[0] ? Math.exp(-(frame - hits[0]) / 8) : 0;
  let f = 0;
  const cells: Cell[] = Array.from({ length: 24 }, (_, i) => {
    const m = MINE.findIndex((x) => x.cell === i);
    if (m >= 0) {
      const k = ramp(frame, writeAt[m], 5);
      return { text: MINE[m].text, k, rgb: GOLD, glow: k * (0.7 + 0.3 * lock + 0.6 * flare) };
    }
    const j = f++;
    return { text: FILL[j], k: ramp(frame, c3 + j * (HALF_BEAT / 3), 4), rgb: FILL[j] === "睡觉" ? DIM : PAPER };
  });
  // which square is he writing right now
  const cur = writeAt.findIndex((w) => frame >= w - 8 && frame < w + 8);
  const target = cur >= 0 ? MINE[cur].cell : -1;
  const tx = G.x + (target % G.cols) * G.cw + G.cw / 2, ty = G.y + Math.floor(target / G.cols) * G.ch + G.ch / 2;
  const handR = cur >= 0 ? { x: 70, y: -50 + 20 * Math.sin(frame / 2) } : { x: 40, y: 60 };
  const pose = stickPose({ x: 300, floor: 800, s: 1.1, handR });
  const hand = pose.arms[1].hand;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 1000, y: 420 }} hits={[...writeAt, ...hits]}>
        <Floor y={800} opacity={0.6} />
        <Spotlight x={300} k={0.8} warm={0.6} width={460} floor={800} />
        <Calendar {...G} cells={cells} frame={frame} fontSize={34} hours />
        {cur >= 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <line x1={hand.x} y1={hand.y} x2={tx} y2={ty} stroke={`rgba(${GOLD},0.7)`} strokeWidth={3} strokeDasharray="10 10" strokeDashoffset={-frame * 3} style={{ filter: `drop-shadow(0 0 8px rgba(${GOLD},0.9))` }} />
          </svg>
        )}
        <Stick x={300} floor={800} s={1.1} handR={handR} look={0.2} gaze={1} ink="255, 230, 190" rgb={GOLD} glow={0.6} />
        {/* the pen */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <line x1={hand.x - 6} y1={hand.y + 10} x2={hand.x + 18} y2={hand.y - 26} stroke={`rgb(${GOLD})`} strokeWidth={8} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px rgba(${GOLD},0.9))` }} />
        </svg>
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.18} />
      {writeAt.map((w) => <Sfx key={w} name="glint" at={w} volume={0.4} />)}
      {Array.from({ length: 7 }, (_, i) => <Sfx key={`f${i}`} name="step" at={c3 + i * HALF_BEAT} volume={0.12} />)}
      {hits.map((h) => <Sfx key={h} name="boom" at={h} volume={0.4} />)}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
