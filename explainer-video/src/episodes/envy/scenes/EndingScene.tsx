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
void random; void stickPose; void FLOOR; void GhostWord; void pulse; void Spotlight; void ramp; void Stick; void Floor;
import { EndCard } from "../../../channels/backlit/EndCard";
import { useRamp } from "../timing";
import { DIM, Fork, GOLD, Stage, WARM } from "../stage";

const X0 = 960, FL = 840;

// His own road. The fork again; the far stage dims on the left. He turns onto
// the quiet path and walks it toward the warm lamp, his back to us, getting
// smaller; on 吃不了的苦 the lamp flares. Then the channel card.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const flare = hits.reduce((a, h) => a + pulse(frame, h, 10), 0);
  const card = useRamp(c2, 12);
  const go = interpolate(frame, [BEAT, c2 + 30], [0, 1], clamp);
  // along the quiet path's curve
  const u = go;
  const bez = (a: number, b: number, c: number, d: number) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d;
  const x = bez(X0 - 20, X0 + 160, X0 + 420, X0 + 760), floor = bez(FL + 40, FL - 40, FL - 30, FL - 120) - 20;
  const s = 1.1 - 0.7 * go;
  void c1;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["苦"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 1200, y: 560 }} hits={[...hits]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.9 * card }}>
          <Floor y={FL} />
          <Fork x={X0} floor={FL} left={0} right={1} />
          <Stage x={420} y={330} w={300} k={0.5 * (1 - go)} glare={0.5} s={0.45} />
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <line x1={1700} y1={720} x2={1700} y2={560} stroke={`rgba(${DIM},0.9)`} strokeWidth={6} />
            <circle cx={1700} cy={548} r={18 + 6 * flare} fill={`rgb(${WARM})`} style={{ filter: `drop-shadow(0 0 ${50 + 60 * flare}px rgba(${WARM},0.95))` }} />
          </svg>
          <div style={{ position: "absolute", left: 1700 - 400, top: 548 - 400, width: 800, height: 800, borderRadius: "50%", background: `radial-gradient(rgba(${WARM},${0.25 + 0.2 * flare}), rgba(${WARM},0) 65%)` }} />
          <Stick x={x} floor={floor} s={s} stride={frame * 0.22} run={0.3} look={0.15} ink="255, 230, 196" rgb={GOLD} glow={0.7} />
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.3 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c2 + BEAT} tagline="观察人性 · 理解自己" />}
      {Array.from({ length: 8 }, (_, i) => <Sfx key={i} name="step" at={BEAT + i * 15} volume={0.12} />)}
      {hits.map((h) => <Sfx key={h} name="glint" at={h} volume={0.5} />)}
      <Sfx name="boom" at={c2} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[2]} />
    </ObsFrame>
  );
};
