import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { EndCard } from "../../../channels/backlit/EndCard";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Calendar, GOLD, PAPER, type Cell } from "../calendar";
import { NAMES, WEEK } from "./HookScene";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const C = { x: 700, y: 330, cw: 150, ch: 100, cols: 7, rows: 4 };

// The calendar, everyone else's names gone faint. He walks up to it, and
// on 排进日程里 writes 我 into the very first square — it lights gold and
// the spotlight warms. Then the channel card.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, , c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const write = hits[0] ?? cues[1] + BEAT;
  const x = interpolate(frame, [0, 3 * BEAT], [340, 760], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const walking = frame < 3 * BEAT;
  const reach = ramp(frame, write - 8, 8) * (1 - ramp(frame, write + 2 * BEAT, 10));
  const handR = reach > 0 ? { x: 14 + 50 * reach, y: 60 - 150 * reach } : undefined;
  const hand = stickPose({ x, floor: 840, s: 1.2, handR }).arms[1].hand;
  const lit = ramp(frame, write, 6);
  const warm = ramp(frame, write, 24);
  const card = useRamp(c2, 12);
  const cells: Cell[] = Array.from({ length: 28 }, (_, i) => (i === 0 ? { text: "我", k: lit, rgb: GOLD, glow: lit } : { text: NAMES[i], k: 1, rgb: PAPER, glow: 0 }));
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1.04, 1]} focus={{ x: 900, y: 460 }} hits={[...hits]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.9 * card }}>
          <Floor />
          <Spotlight x={x} k={0.9} warm={warm} width={640} />
          <div style={{ position: "absolute", inset: 0, opacity: 1 }}>
            <Calendar {...C} cells={cells.map((c, i) => (i === 0 ? c : { ...c, k: 1 - 0.65 * warm }))} headers={WEEK} frame={frame} fontSize={30} />
          </div>
          <Stick x={x} floor={840} s={1.2} stride={walking ? frame / 6 : 0} run={walking ? 0.3 : 0} look={0.3} gaze={walking ? 0.5 : 0} handR={handR} smile={0.8 * warm} ink="255, 222, 168" rgb={GOLD} glow={0.4 + 0.5 * warm} />
          {reach > 0 && (
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <line x1={hand.x - 6} y1={hand.y + 10} x2={hand.x + 18} y2={hand.y - 26} stroke={`rgb(${GOLD})`} strokeWidth={8} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px rgba(${GOLD},0.9))` }} />
            </svg>
          )}
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.35 * (1 - card) * (0.3 + 0.7 * warm)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c2 + BEAT} tagline="观察人性 · 理解自己" />}
      {Array.from({ length: 3 }, (_, i) => <Sfx key={i} name="step" at={i * BEAT} volume={0.14} />)}
      <Sfx name="glint" at={write} volume={0.45} />
      <Sfx name="boom" at={c2} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[2]} />
    </ObsFrame>
  );
};
