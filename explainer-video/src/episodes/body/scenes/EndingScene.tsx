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
import { BodyGlow, Coin, GOLD, LightPath, Sparks, WARM, chestOf, pathAt } from "../coin";

const X = 760, FL = 840;
const TO = { x: 1860, y: 600 };

// The road of light. Standing tall, the whole coin glowing in his chest, he
// walks off along a path of light into the warm distance, a trail of sparks
// behind him; on 复利 the sparks multiply all at once, filling the dark. Then
// the channel card.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, , c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const flare = hits.reduce((a, h) => a + pulse(frame, h, 10), 0);
  const boom = hits.reduce((a, h) => a + ramp(frame, h, 20), 0);
  const card = useRamp(c2, 12);
  const go = interpolate(frame, [BEAT, c2 + 30], [0, 1], clamp);
  const p = pathAt(X, FL, go, TO);
  const s = 1.2 - 0.85 * go;
  const chest = chestOf(p.x, p.y, s, 0, 0.15);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["复利"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 1200, y: 560 }} hits={[...hits]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.9 * card }}>
          <Floor y={FL} />
          <Spotlight x={X} k={0.7} warm={1} width={520} floor={FL} />
          <LightPath x={X} floor={FL} to={TO} />
          <div style={{ position: "absolute", left: TO.x - 320, top: TO.y - 320, width: 640, height: 640, borderRadius: "50%", background: `radial-gradient(rgba(${WARM},${0.3 + 0.2 * flare}), rgba(${WARM},0) 65%)` }} />
          <Sparks x={960} y={460} n={40 * boom} frame={frame} r={520} label={false} />
          <BodyGlow x={p.x} y={chest.y + 40 * s} k={0.9} s={s} rgb={WARM} />
          <Stick x={p.x} floor={p.y} s={s} stride={frame * 0.2} run={0.3} look={0.15} ink="255, 230, 196" rgb={GOLD} glow={0.7} />
          <Coin x={chest.x} y={chest.y} r={34 * s} glow={1.2 + flare} seed="end" />
          <Sparks x={chest.x} y={chest.y} n={8} frame={frame} r={110 * s} label={false} />
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.3 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c2 + BEAT} tagline="观察人性 · 理解自己" />}
      {Array.from({ length: 8 }, (_, i) => <Sfx key={i} name="step" at={BEAT + i * BEAT} volume={0.12} />)}
      {hits.map((h) => <Sfx key={h} name="glint" at={h} volume={0.5} />)}
      <Sfx name="boom" at={c2} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[2]} />
    </ObsFrame>
  );
};
