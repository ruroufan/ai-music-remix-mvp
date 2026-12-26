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
import { Book, Family, GOLD, Path, Ring, WARM, pathAt } from "../ring";

const X = 860, FL = 840;
const TO = { x: 1860, y: 610 };

// His own road. The ring still glows, the book and his family in it; he steps
// onto the little path and walks it off into the warm distance, getting
// smaller, steady. On 永远是别人的 the ring flares. Then the channel card.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, , c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const flare = hits.reduce((a, h) => a + pulse(frame, h, 10), 0);
  const card = useRamp(c2, 12);
  const go = interpolate(frame, [BEAT, c2 + 30], [0, 1], clamp);
  const p = go < 0.12 ? { x: X + (X + 300 - X) * (go / 0.12), y: FL - 30 * (go / 0.12) } : pathAt(X + 300, FL - 30, (go - 0.12) / 0.88, TO);
  const s = 1.2 - 0.85 * go;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["别人的"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 1200, y: 560 }} hits={[...hits]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.9 * card }}>
          <Floor y={FL} />
          <Spotlight x={X} k={0.8} warm={1} width={560} floor={FL} />
          <Ring x={X} floor={FL - 14} rx={440} ry={62} k={1} glow={1.3 + flare} />
          <Path x={X + 300} floor={FL - 30} k={1} to={TO} />
          <div style={{ position: "absolute", left: TO.x - 300, top: TO.y - 300, width: 600, height: 600, borderRadius: "50%", background: `radial-gradient(rgba(${WARM},${0.3 + 0.2 * flare}), rgba(${WARM},0) 65%)` }} />
          <Book x={X - 270} y={FL - 60} s={1.1} />
          <Family x={X + 230} floor={FL + 10} s={0.62} />
          <Stick x={p.x} floor={p.y} s={s} stride={frame * 0.2} run={0.3} look={0.15} ink="255, 230, 196" rgb={GOLD} glow={0.7} />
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
