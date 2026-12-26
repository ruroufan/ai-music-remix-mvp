import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { COLD, GOLD, RainCloud, Umbrella } from "../homework";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FL = 820, S = 1.1;
const WORDS = ["不行", "一般", "就这？", "差评", "他说", "奇怪", "不懂事", "装"];

// A storm cloud over the stage, and the rain is other people's opinions —
// some of the drops are words (不行 · 一般 · 就这？). On 天气, lightning.
// On 带伞 he opens an umbrella and walks calmly across; the rain stops at
// the umbrella. On 还回去 the words that hit it fly back up into the cloud.
// On 自己的人生 the rain thins and the light turns warm.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, , c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const bolt = hits[0] ?? cues[1] + BEAT;
  const giveBack = hits[1] ?? cues[4] + BEAT;
  const life = hits[2] ?? cues[7] + BEAT;
  const flash = frame >= bolt ? Math.exp(-(frame - bolt) / 4) * (1 + Math.sin((frame - bolt) * 2)) / 2 : 0;
  const open = ramp(frame, c3, 10);
  const x = interpolate(frame, [c3 + 8, life], [380, 1380], clamp);
  const walking = frame > c3 + 8 && frame < life;
  const handR = { x: 40, y: -20 };
  const pose = stickPose({ x, floor: FL, s: S, handR, stride: walking ? frame / 6 : 0, run: walking ? 0.3 : 0 });
  const hand = pose.arms[1].hand;
  const rr = 130 * (0.15 + 0.85 * open);
  const uy = hand.y - 200 + 40 * open;
  const calm = ramp(frame, life, 20);
  const cloudK = ramp(frame, c0, 10);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 460 }} hits={[c3, ...hits]}>
        <Floor y={FL} />
        <Spotlight x={x} k={0.85} warm={calm} width={520} floor={FL} />
        <RainCloud x={960} y={150} w={1100} frame={frame} k={cloudK * (1 - 0.5 * calm)} rain={cloudK * (1 - 0.8 * calm)} words={WORDS} umbrella={open > 0.5 ? { x0: hand.x - rr, x1: hand.x + rr, y: uy } : undefined} floor={FL} flash={flash} />
        {flash > 0.05 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <path d="M1180 210 L1120 320 L1170 330 L1090 470" stroke={`rgba(230,240,255,${flash})`} strokeWidth={6} fill="none" style={{ filter: "drop-shadow(0 0 16px rgba(200,220,255,0.9))" }} />
          </svg>
        )}
        {/* 还回去: the words fly back up off the umbrella */}
        {frame >= giveBack && frame < giveBack + 30 &&
          ["不行", "差评", "就这？"].map((w, i) => {
            const u = (frame - giveBack) / 30;
            return <div key={w} style={{ position: "absolute", left: hand.x + (i - 1) * 90 + (i - 1) * 120 * u, top: uy - 40 - 300 * ease(u), transform: "translateX(-50%)", fontSize: 34, fontWeight: 900, color: `rgba(${COLD},${1 - u})` }}>{w}</div>;
          })}
        {open > 0 && <Umbrella x={hand.x} y={hand.y} open={open} rgb={GOLD} tilt={walking ? 3 * Math.sin(frame / 6) : 0} />}
        <Stick x={x} floor={FL} s={S} handR={open > 0 ? handR : undefined} stride={walking ? frame / 6 : 0} run={walking ? 0.3 : 0} look={open > 0 ? 0.1 : -0.4} gaze={walking ? 1 : 0} smile={0.3 + 0.4 * calm} ink="240, 236, 228" rgb={GOLD} glow={0.35 + 0.3 * calm} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={calm > 0.5 ? GOLD : COLD} opacity={0.12} />
      <Sfx name="boom" at={bolt} volume={0.5} />
      <Sfx name="glitch" at={bolt} volume={0.2} />
      <Sfx name="shutter" at={c3} volume={0.35} />
      {Array.from({ length: 8 }, (_, i) => <Sfx key={i} name="step" at={c3 + 8 + i * 12} volume={0.1} />)}
      <Sfx name="whoosh" at={giveBack} volume={0.35} />
      <Sfx name="glint" at={life} volume={0.4} />
      <Sfx name="rise" at={c2} volume={0.15} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
