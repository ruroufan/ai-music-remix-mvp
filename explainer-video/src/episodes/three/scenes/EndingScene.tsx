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
import { LightPath, pathAt } from "../../body/coin";
import { Card, GOLD, WARM } from "../cards";

const X = 700, FL = 840;
const TO = { x: 1860, y: 600 };
const TEXTS = ["身体", "赚钱", "家人"];

// The three cards float in a row over his head; a red tick stamps onto each
// in turn — 行动才多, 三件就够, 件件落地. Then he looks up and walks off along
// the path of light, the three ticked cards shining over where he stood.
// Then the channel card.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const ticks = [hits[0] ?? c0 + BEAT, c1 + BEAT, c2 + BEAT / 2];
  const card = useRamp(c3, 12);
  const go = interpolate(frame, [c2 + BEAT, c3 + 30], [0, 1], clamp);
  const p = pathAt(X, FL, go, TO);
  const s = 1.15 - 0.8 * go;
  const flare = ticks.reduce((a, h) => a + pulse(frame, h, 10), 0);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["行动"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 1000, y: 500 }} hits={ticks}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.9 * card }}>
          <Floor y={FL} />
          <Spotlight x={X} k={0.65} warm={1} width={480} floor={FL} />
          <LightPath x={X} floor={FL} to={TO} />
          <div style={{ position: "absolute", left: TO.x - 320, top: TO.y - 320, width: 640, height: 640, borderRadius: "50%", background: `radial-gradient(rgba(${WARM},${0.25 + 0.2 * flare}), rgba(${WARM},0) 65%)` }} />
          {[0, 1, 2].map((i) => <Card key={i} x={720 + i * 240} y={270} text={TEXTS[i]} s={0.9} check={ramp(frame, ticks[i], 6)} k={ramp(frame, i * 3, 6)} glow={0.6 + pulse(frame, ticks[i], 10)} rot={(i - 1) * 4} />)}
          <Stick x={p.x} floor={p.y} s={s} stride={go > 0 ? frame * 0.15 : 0} look={go > 0 ? 0.1 : -0.5} ink="255, 230, 196" rgb={GOLD} glow={0.6 + 0.3 * flare} />
        </div>
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.22 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c3 + BEAT} tagline="观察人性 · 理解自己" />}
      {ticks.map((h) => <Sfx key={h} name="stamp" at={h} volume={0.4} />)}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} name="step" at={c2 + BEAT + i * 2 * BEAT} volume={0.1} />)}
      <Sfx name="boom" at={c3} volume={0.25} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[3]} />
    </ObsFrame>
  );
};
