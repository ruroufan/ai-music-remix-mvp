import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Halo } from "../../../channels/backlit/parts";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, Spotlight, Stick } from "../../desire/contract";
import { CX, GOLD, MIDDLE, Ring, greyToGold } from "../ring";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
export const LIGHT = 1460; // where the beam of light falls

// He gets up and walks out of the ring, towards a beam of light. The ring
// doesn't vanish — it only gets further away. The spotlight on him warms.
// In the light: a book, and a screen — each with someone in it.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const stand = ramp(frame, c0 + BEAT, 8);
  const walk = interpolate(frame, [c0 + 2 * BEAT, c1 + 2 * BEAT], [0, 1], clamp);
  const x = MIDDLE.x + (LIGHT - MIDDLE.x) * walk;
  const floor = MIDDLE.floor + (FLOOR - MIDDLE.floor) * walk;
  const away = ramp(frame, c0 + 2 * BEAT, 3 * BEAT);
  const warm = interpolate(frame, [c0 + 2 * BEAT, c2], [0, 1], clamp);
  const moving = walk > 0 && walk < 1;
  const things = ramp(frame, c2 + BEAT, 10);
  const screen = hits[2] !== undefined ? ramp(frame, hits[2], 8) : 0;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 1200, y: 500 }} hits={[...hits]}>
        <Floor />
        <div style={{ position: "absolute", inset: 0, transformOrigin: `${CX - 300}px 500px`, transform: `translateX(${-260 * away}px) scale(${1 - 0.45 * away})`, opacity: 1 - 0.45 * away, filter: away > 0.1 ? `blur(${2 * away}px)` : undefined }}>
          <Spotlight k={0.6 - 0.3 * away} width={1100} />
          <Ring frame={frame} middle={null} />
        </div>
        <Spotlight x={LIGHT} k={0.4 + 0.6 * warm} warm={warm} width={520} />
        <Halo x={LIGHT} y={480} r={380} intensity={0.25 + 0.4 * warm} rgb={GOLD} />
        <Stick x={x} floor={floor} s={1.2 + 0.15 * walk} sit={1 - stand} stride={moving ? frame / 5 : 0} run={moving ? 0.5 : 0} look={0.2 * walk} smile={0.5 * warm} ink={greyToGold(0.3 + 0.7 * warm)} rgb={GOLD} glow={0.4 + 0.5 * warm} />
        {things > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: things }}>
            {/* a book, open */}
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <g transform={`translate(${LIGHT - 260} 330)`}>
                <path d="M0 0 L-110 -20 L-110 120 L0 140 Z" fill="rgb(246,236,212)" />
                <path d="M0 0 L110 -20 L110 120 L0 140 Z" fill="rgb(236,224,196)" />
                <circle cx={-55} cy={40} r={12} fill="rgba(90,60,30,0.7)" />
                <path d="M-55 52 L-55 92 M-55 64 L-72 80 M-55 64 L-38 80" stroke="rgba(90,60,30,0.7)" strokeWidth={4} />
                {[10, 30, 50, 70].map((y) => <line key={y} x1={20} y1={y} x2={90} y2={y - 8} stroke="rgba(90,60,30,0.35)" strokeWidth={4} />)}
              </g>
            </svg>
            {/* a screen with someone talking in it */}
            <div style={{ position: "absolute", left: LIGHT + 140, top: 250, width: 220, height: 150, borderRadius: 12, border: `4px solid rgba(${GOLD},0.9)`, background: `rgba(${GOLD},${0.15 + 0.3 * screen})`, boxShadow: `0 0 ${30 + 50 * screen}px rgba(${GOLD},0.6)`, overflow: "hidden" }}>
              <Stick x={110} floor={190} s={0.55} smile={0.8} ink="255, 230, 190" rgb={GOLD} glow={0.6} handR={{ x: 60, y: 20 + 20 * Math.sin(frame / 4) }} />
            </div>
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={7} rgb={GOLD} opacity={0.15 + 0.3 * warm} />
      <Sfx name="rise" at={c0 + BEAT} volume={0.2} />
      {Array.from({ length: 8 }, (_, i) => (
        <Sfx key={i} name="step" at={c0 + 2 * BEAT + i * 10} volume={0.16} />
      ))}
      {hits[0] !== undefined && <Sfx name="glint" at={hits[0]} volume={0.35} />}
      <Sfx name="whoosh" at={c2 + BEAT} volume={0.3} />
      {hits[2] !== undefined && <Sfx name="glint" at={hits[2]} volume={0.4} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
