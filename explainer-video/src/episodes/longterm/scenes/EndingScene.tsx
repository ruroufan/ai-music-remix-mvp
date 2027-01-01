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
import { EndCard } from "../../../channels/backlit/EndCard";
import { useRamp } from "../timing";
import { LightPath, Sparks, pathAt } from "../../body/coin";
import { GOLD, Snowball, SnowHill, WARM } from "../growth";

const X = 760, FL = 840;
const TO = { x: 1860, y: 600 };

// The road of light. He walks off along it, steady; behind him the snowball
// keeps rolling after him and growing — and then, behind it, a whole snow
// mountain rises from the floor. On 就是快 the path flares. Then the card.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, , , c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const flare = hits.reduce((a, h) => a + pulse(frame, h, 10), 0);
  const card = useRamp(c3, 12);
  const go = interpolate(frame, [BEAT, c3 + 30], [0, 1], clamp);
  const p = pathAt(X, FL, go, TO);
  const s = 1.2 - 0.85 * go;
  const ball = interpolate(frame, [BEAT, c3], [0, 1], clamp);
  const hill = interpolate(frame, [cues[1], c3], [0, 1], { ...clamp, easing: ease });
  const bx = 150 + 420 * ball, br = 40 + 90 * ball;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["就是快"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 1100, y: 560 }} hits={[...hits]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.9 * card }}>
          <SnowHill x={260} floor={FL} h={460 * hill} k={0.9} />
          <Floor y={FL} />
          <Spotlight x={X} k={0.65} warm={1} width={480} floor={FL} />
          <LightPath x={X} floor={FL} to={TO} />
          <div style={{ position: "absolute", left: TO.x - 320, top: TO.y - 320, width: 640, height: 640, borderRadius: "50%", background: `radial-gradient(rgba(${WARM},${0.25 + 0.25 * flare}), rgba(${WARM},0) 65%)` }} />
          <Snowball x={bx} floor={FL} r={br} rot={bx / 60} glow={0.5} />
          <Sparks x={1200} y={480} n={12 + 12 * flare} frame={frame} r={460} label={false} rgb={GOLD} />
          <Stick x={p.x} floor={p.y} s={s} stride={frame * 0.15} look={0.1} ink="255, 230, 196" rgb={GOLD} glow={0.6 + 0.3 * flare} />
        </div>
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.22 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c3 + BEAT} tagline="观察人性 · 理解自己" />}
      {Array.from({ length: 10 }, (_, i) => <Sfx key={i} name="step" at={BEAT + i * 2 * BEAT} volume={0.1} />)}
      {hits.map((h) => <Sfx key={h} name="glint" at={h} volume={0.45} />)}
      <Sfx name="rise" at={cues[1]} volume={0.2} />
      <Sfx name="boom" at={c3} volume={0.25} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[3]} />
    </ObsFrame>
  );
};
