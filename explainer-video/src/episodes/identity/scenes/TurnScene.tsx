import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Halo } from "../../../channels/backlit/parts";
import { palette } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, STAMP, Spotlight, Stick, stickPose } from "../../desire/contract";
import { GOLD, Slip, greyToGold } from "../vote";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const SMALL = ["早起5分钟", "读一页", "走一圈", "喝杯水", "写一行"];

// He stands in a grey outline. 我要做什么？ hangs over him — struck out.
// 我想成为什么样的人？ takes its place. Then small votes fly into him on the
// beats, and with each his outline goes from grey to gold and the spotlight
// warms — until, on the key, 身份 swells over his head.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const strike = ramp(frame, c0 + 4 * BEAT, 8);
  const ask = ramp(frame, c1, 10);
  const voteAt = SMALL.map((_, i) => c2 + Math.round((0.5 + i) * BEAT));
  const got = voteAt.filter((a) => frame >= a + 8).length;
  const gold = Math.min(1, got / SMALL.length + (hits[1] !== undefined ? ramp(frame, hits[1], 10) * 0.2 : 0));
  const pose = { x: 960, s: 1.5, look: 0.2 + 0.4 * gold, smile: gold };
  const p = stickPose(pose);
  const chest = { x: 960, y: p.shoulder.y + 60 };
  const big = hits[1] !== undefined ? ramp(frame, hits[1], 10) : 0;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.07]} focus={{ x: 960, y: 520 }} hits={[c0 + 4 * BEAT, c1, ...voteAt.map((a) => a + 8), ...hits]}>
        <Floor />
        <Spotlight k={0.6 + 0.4 * gold} warm={gold} width={460 + 260 * gold} />
        {gold > 0.3 && <Halo x={960} y={560} r={420} intensity={0.45 * gold} rgb={GOLD} />}
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontSize: 64, fontWeight: 900, color: palette.dim, opacity: 1 - ask }}>
          <span style={{ position: "relative" }}>
            我要做什么？
            <span style={{ position: "absolute", left: -10, top: "52%", height: 6, width: `${(100 + 6) * strike}%`, background: `rgb(${STAMP})` }} />
          </span>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 150 - 20 * (1 - ask), textAlign: "center", fontSize: 72, fontWeight: 900, color: `rgb(${GOLD})`, opacity: ask * (1 - big), textShadow: `0 0 30px rgba(${GOLD},0.6)` }}>我想成为什么样的人？</div>
        {voteAt.map((at, i) => {
          const t = frame - at;
          if (t < -10 || t > 10) return null;
          const k = Math.max(0, Math.min(1, (t + 10) / 18));
          const from = { x: i % 2 ? 1700 : 220, y: 300 + (i % 3) * 120 };
          return <Slip key={i} x={from.x + (chest.x - from.x) * ease(k)} y={from.y + (chest.y - from.y) * ease(k)} text={SMALL[i]} s={0.7 - 0.4 * k} opacity={k < 0.9 ? 1 : (1 - k) * 10} rot={(1 - k) * 30} />;
        })}
        <Stick {...pose} ink={greyToGold(gold)} rgb={GOLD} glow={0.2 + 0.8 * gold} />
        {big > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: p.head.y - 220, textAlign: "center", fontSize: 140, fontWeight: 900, letterSpacing: 30, paddingLeft: 30, color: `rgb(${GOLD})`, transform: `scale(${0.6 + 0.4 * big + 0.25 * Math.exp(-(frame - (hits[1] ?? 0)) / 5)})`, textShadow: `0 0 50px rgba(${GOLD},0.8)`, opacity: big }}>身份</div>}
      </Cam>
      <Bokeh frame={frame} n={7} rgb={GOLD} opacity={0.15 + 0.3 * gold} />
      <Sfx name="stamp" at={c0 + 4 * BEAT} volume={0.4} />
      <Sfx name="whoosh" at={c1} volume={0.3} />
      {voteAt.map((a) => (
        <Sfx key={a} name="glint" at={a + 8} volume={0.22} />
      ))}
      {hits[1] !== undefined && <Sfx name="boom" at={hits[1]} volume={0.45} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
