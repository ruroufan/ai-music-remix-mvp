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
import { Phone } from "../../attention/screen";
import { Sprout, Tree } from "../../enfp/field";
import { BathScale, GOLD, Stopwatch, WARM, WaterCan } from "../growth";

const X = 580, FL = 840, S = 1.2, TX = 1010;

// The stopwatch stops. 做十年: it goes gold and fades. He is holding a scale
// and a phone — on 别天天称体重 / 数粉丝 he sets them down on the floor.
// Then the watering can, steadily, and the seedling grows: a sapling, a
// trunk, a crown, the spotlight warming as it climbs. 把雪球滚大: the tree
// stands full, fruit lit, the light gold.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const h1 = hits[0] ?? c1, h2 = hits[1] ?? duration - 2 * BEAT;
  const stop = ramp(frame, c0 + BEAT, 4);
  const spin = frame < c0 + BEAT ? frame * 0.12 : (c0 + BEAT) * 0.12;
  const watch = ramp(frame, 0, 6) * (1 - ramp(frame, h1 + BEAT, 12));
  const drop = ramp(frame, c2 + BEAT, 10);
  const drop2 = ramp(frame, c2 + 3 * BEAT, 10);
  const water = frame >= c3 ? Math.sin(((frame - c3) / (2 * BEAT)) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5 : 0;
  const grow = interpolate(frame, [c3, h2 + 10], [0.02, 1], { ...clamp, easing: (t) => t * t });
  const warm = interpolate(frame, [c2, h2], [0.2, 1], clamp);
  const flash = pulse(frame, h2, 14);
  const hand = frame >= c3 ? { x: 50 + 10 * water, y: 50 - 20 * water } : { x: 46, y: 40 };
  const p = stickPose({ x: X, floor: FL, s: S, look: 0.3, handR: hand, handL: { x: -40, y: 50 } });
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["十年", "雪球"]} />
      <Cam frame={frame} duration={duration} push={[1.04, 1]} focus={{ x: 960, y: 500 }} hits={hits}>
        <Floor y={FL} />
        <Spotlight x={(X + TX) / 2} k={0.6 + 0.2 * warm} warm={warm} width={620} floor={FL} />
        <Sprout x={TX} y={FL} g={1 - ramp(frame, c3 + 2 * BEAT, 10)} size={1.6} />
        <Tree x={TX} y={FL} grow={grow} frame={frame} />
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at ${TX}px 400px, rgba(${GOLD},${0.25 * flash}), transparent 45%)` }} />
        <Stopwatch x={960} y={200} r={70} t={spin} stop={stop} k={watch} />
        <Stick x={X} floor={FL} s={S} look={0.3} gaze={0.3} handR={hand} handL={{ x: -40, y: 50 }} smile={0.5 * warm} ink="255, 236, 210" rgb={warm > 0.5 ? GOLD : WARM} glow={0.35 + 0.4 * warm} />
        {/* the scale in his left hand, then on the floor */}
        <BathScale x={p.arms[0].hand.x + (X - 260 - p.arms[0].hand.x) * drop} y={p.arms[0].hand.y + (FL - 46 - p.arms[0].hand.y) * drop} rot={-20 * (1 - drop)} k={frame < c3 + 10 ? 1 : 1 - ramp(frame, c3 + 10, 20) * 0.6} />
        {/* the phone in his right, then face down */}
        {frame < c3 && <Phone x={p.arms[1].hand.x + (X + 160 - p.arms[1].hand.x) * drop2} y={p.arms[1].hand.y + (FL - 14 - p.arms[1].hand.y) * drop2} w={46} rot={90 * drop2} glow={1 - drop2} dark={drop2} />}
        {frame >= c3 && <Phone x={X + 160} y={FL - 14} w={46} rot={90} glow={0} dark={1} opacity={0.6} />}
        {frame >= c3 && <WaterCan x={p.arms[1].hand.x + 20} y={p.arms[1].hand.y} pour={water} frame={frame} s={0.7} />}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={WARM} opacity={0.12 + 0.15 * warm} />
      <Sfx name="stamp" at={c0 + BEAT} volume={0.35} />
      <Sfx name="step" at={c2 + BEAT + 10} volume={0.25} />
      <Sfx name="step" at={c2 + 3 * BEAT + 10} volume={0.25} />
      <Sfx name="rise" at={c3} volume={0.2} />
      {hits.map((h) => <Sfx key={h} name="glint" at={h} volume={0.45} />)}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
