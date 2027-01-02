import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Book, COLD, GOLD } from "../homework";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FL = 820, X = 960, S = 1.2;
const SIDES = [
  { x: 420, name: "他", rgb: "120, 130, 150" },
  { x: 1500, name: "她", rgb: "150, 120, 110" },
];

// He holds just one book now — his own. The spotlight warms and slowly his
// shoulders straighten. Two others appear at the sides (不在乎任何人 — they
// are still there); on 分得清 a line of light drops between them and him,
// and each of them holds a book of their own. On 谁做主 his book glows.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, , c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const split = hits[0] ?? cues[2] + 15;
  const own = hits[1] ?? cues[4] + 15;
  const up = interpolate(frame, [0, duration * 0.8], [0, 1], { ...clamp, easing: (u) => u * u * (3 - 2 * u) });
  const others = ramp(frame, c1, 12);
  const lineK = ramp(frame, split, 10);
  const theirs = ramp(frame, c3, 10);
  const glow = ramp(frame, own, 8);
  const handL = { x: 26, y: 72 - 12 * up }, handR = { x: 54, y: 72 - 12 * up };
  const pose = stickPose({ x: X, floor: FL, s: S, sit: 0.25 * (1 - up), look: -0.5 + 0.75 * up, handL, handR });
  const bx = (pose.arms[0].hand.x + pose.arms[1].hand.x) / 2, by = pose.arms[0].hand.y - 10;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 480 }} hits={[c1, c3, ...hits]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.9} warm={up} width={560} floor={FL} />
        {SIDES.map((sd) => {
          const p = stickPose({ x: sd.x, floor: FL, s: 1.05, handL: { x: 26, y: 70 }, handR: { x: 54, y: 70 } });
          return (
            <div key={sd.x} style={{ position: "absolute", inset: 0, opacity: 0.6 * others }}>
              <Spotlight x={sd.x} k={0.4} width={400} floor={FL} />
              <Stick x={sd.x} floor={FL} s={1.05} handL={theirs > 0 ? { x: 26, y: 70 } : undefined} handR={theirs > 0 ? { x: 54, y: 70 } : undefined} look={0.1} gaze={sd.x < X ? 0.6 : -0.6} ink="190, 196, 210" rgb={COLD} glow={0.2} />
              {theirs > 0 && <Book x={(p.arms[0].hand.x + p.arms[1].hand.x) / 2} y={p.arms[0].hand.y - 10} name={sd.name} rgb={sd.rgb} w={110} opacity={theirs} />}
            </div>
          );
        })}
        {lineK > 0 &&
          [690, 1230].map((lx) => (
            <div key={lx} style={{ position: "absolute", left: lx - 2, top: 120, width: 4, height: (FL - 120) * lineK, background: `rgba(${GOLD},0.75)`, boxShadow: `0 0 20px rgba(${GOLD},0.8)` }} />
          ))}
        <Stick x={X} floor={FL} s={S} sit={0.25 * (1 - up)} look={-0.5 + 0.75 * up} handL={handL} handR={handR} smile={0.6 * glow} ink="255, 230, 196" rgb={GOLD} glow={0.35 + 0.5 * up} />
        <Book x={bx} y={by} name="我" rgb={GOLD} w={120} glow={0.3 + glow} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.12 + 0.15 * up} />
      <Sfx name="whoosh" at={c1} volume={0.25} />
      <Sfx name="stamp" at={split} volume={0.4} />
      <Sfx name="step" at={c3} volume={0.25} />
      <Sfx name="glint" at={own} volume={0.45} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
