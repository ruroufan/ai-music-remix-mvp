import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { EndCard } from "../../../channels/backlit/EndCard";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Desk, GOLD } from "../homework";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FL = 820, DX = 1040, X = 1020, S = 1.15;
const TOP = FL - 150;

// His desk, his book open on it — 我的课题 at the top of the page. He
// picks up the pen, and on 不用交给他批改 the first line goes down in gold
// ink. Then the channel card.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const write = hits[0] ?? c1 + BEAT;
  const ink = interpolate(frame, [c1, write + 2 * BEAT], [0, 1], clamp);
  const writing = frame >= c1 && frame < write + 2 * BEAT;
  const card = useRamp(c2, 12);
  const page = { x: DX - 160, y: TOP - 64, w: 320, h: 64 };
  const sh = stickPose({ x: X, floor: FL, s: S, sit: 0.1 }).shoulder;
  const tip = { x: page.x + 30 + 209 * ink, y: page.y + 46 + (writing ? 5 * Math.sin(frame * 1.4) : 0) };
  const handR = { x: (tip.x - X) / S, y: (tip.y + 20 - sh.y) / S };
  const pose = stickPose({ x: X, floor: FL, s: S, handR, sit: 0.1, look: -0.4 });
  const hand = pose.arms[1].hand;
  const pts = Array.from({ length: 20 }, (_, i) => `${i ? "L" : "M"}${page.x + 30 + i * 11} ${page.y + 46 + (i % 2 ? -5 : 4) + 3 * Math.sin(i * 1.7)}`).join(" ");
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["批改"]} />
      <Cam frame={frame} duration={duration} push={[1.05, 1]} focus={{ x: 960, y: 520 }} hits={[...hits]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.9 * card }}>
          <Floor y={FL} />
          <Spotlight x={(X + DX) / 2} k={0.95} warm={1} width={700} floor={FL} />
          <Stick x={X} floor={FL} s={S} sit={0.1} look={-0.4} gaze={-0.3} handR={handR} smile={0.7} ink="255, 226, 186" rgb={GOLD} glow={0.7} />
          <Desk x={DX} floor={FL} w={420} label="" rgb={GOLD} glow={0.4} />
          {/* the open book, tilted up toward us */}
          <div style={{ position: "absolute", left: page.x, top: page.y, width: page.w, height: page.h, background: "rgba(245,242,232,0.97)", borderRadius: 6, border: `3px solid rgb(${GOLD})`, boxShadow: `0 0 30px rgba(${GOLD},0.5)` }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 4, textAlign: "center", fontSize: 22, fontWeight: 900, color: "rgb(40,40,46)", letterSpacing: 6 }}>我的课题</div>
            <div style={{ position: "absolute", left: page.w / 2 - 1, top: 0, width: 2, height: page.h, background: "rgba(0,0,0,0.12)" }} />
          </div>
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <path d={pts} stroke={`rgb(200,140,40)`} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ink} />
            <line x1={hand.x} y1={hand.y} x2={hand.x + 12} y2={hand.y - 30} stroke={`rgb(${GOLD})`} strokeWidth={7} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px rgba(${GOLD},0.9))` }} />
          </svg>
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.3 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c2 + BEAT} tagline="观察人性 · 理解自己" />}
      <Sfx name="step" at={c1} volume={0.2} />
      <Sfx name="glint" at={write} volume={0.45} />
      <Sfx name="boom" at={c2} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[2]} />
    </ObsFrame>
  );
};
