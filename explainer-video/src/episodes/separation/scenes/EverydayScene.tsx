import React from "react";
import { useCurrentFrame, interpolate, random } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { COLD, Slip } from "../homework";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const X = 940, FL = 820, S = 1.2;
const BIG = ["那个眼神", "未回复", "评论区"];
const SMALL = ["他怎么想", "是不是我", "会不会", "怎么看我", "不满意", "又说错了", "他生气了", "想多了吗", "要不要解释", "删掉吧", "怕", "对不起"];

// The slips come down on the beat: 那个眼神 · 未回复 · 评论区 — each one
// lands and sticks to him, and each time he bends a little lower. On 为别人
// 的心情打工 they pour down, dozens of them, until he's doubled over under
// them.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const flood = hits[0] ?? cues[4] + BEAT;
  const lands = [0, 1, 2].map((i) => cues[i] + BEAT);
  const n = lands.filter((l) => frame >= l).length;
  const pour = ramp(frame, flood, 30);
  const bend = 0.16 * n + 0.4 * pour;
  const jolt = lands.reduce((a, l) => a + (frame >= l ? 10 * Math.exp(-(frame - l) / 5) : 0), 0) + (frame >= flood ? 14 * Math.exp(-(frame - flood) / 6) : 0);
  const pose = stickPose({ x: X, floor: FL + jolt * 0.3, s: S, sit: bend, look: -0.3 - 0.8 * Math.min(1, bend) });
  const spots = [
    { x: pose.head.x + 10, y: pose.head.y - 6, rot: -8 },
    { x: pose.shoulder.x - 50, y: pose.shoulder.y + 40, rot: 10 },
    { x: pose.hip.x + 40, y: pose.hip.y - 40, rot: -5 },
  ];
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["打工"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 480 }} hits={[...lands, ...hits]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.9} warm={0.2} width={560} floor={FL} />
        <div style={{ position: "absolute", inset: 0, transformOrigin: `${X}px ${FL}px`, transform: `rotate(${-14 * Math.min(1, bend)}deg)` }}>
        <Stick x={X} floor={FL + jolt * 0.3} s={S} sit={bend} look={-0.3 - 0.8 * Math.min(1, bend)} ink="232, 236, 242" glow={0.3} />
        {/* the small slips, pouring down and sticking all over */}
        {pour > 0 &&
          SMALL.map((t, i) => {
            const at = flood + i * 2;
            const u = ramp(frame, at, 10);
            if (u <= 0) return null;
            const tx = X + (random(`px${i}`) - 0.5) * 300, ty = pose.neck.y + random(`py${i}`) * 260 - 40;
            return <Slip key={t} x={tx + (random(`fx${i}`) - 0.5) * 300 * (1 - u)} y={ty - 500 * (1 - u)} text={t} k={u} rot={(random(`r${i}`) - 0.5) * 40} s={0.7} />;
          })}
        {/* the three big ones, falling on the beat */}
        {BIG.map((t, i) => {
          const at = lands[i];
          const u = interpolate(frame, [at - 12, at], [0, 1], { ...clamp, easing: (v) => v * v });
          if (frame < at - 12) return null;
          const p = spots[i];
          return <Slip key={t} x={p.x + 200 * (1 - u) * (i % 2 ? -1 : 1)} y={p.y - 520 * (1 - u)} text={t} k={1} rot={p.rot + 30 * (1 - u)} s={1 + 0.3 * (frame >= at ? Math.exp(-(frame - at) / 4) : 0)} />;
        })}
        </div>
      </Cam>
      <Bokeh frame={frame} n={5} rgb={COLD} opacity={0.12} />
      {lands.map((l) => <Sfx key={l} name="stamp" at={l} volume={0.4} />)}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={`p${i}`} name="step" at={flood + i * 4} volume={0.15} />)}
      <Sfx name="boom" at={flood} volume={0.45} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
