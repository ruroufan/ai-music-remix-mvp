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
import { Bubble } from "../../attention/screen";
import { DIM, GOLD, RED, WARM } from "../quiet";

const X = 960, FL = 840, S = 1.2;

// The party. A ring of figures, bubbles and glitter round the one who always
// needs a crowd; he lights up only while they're there. 别人一走: they walk
// off left and right, the lights go out, and the hollow in his chest flashes
// red. Then a second man, alone in a steady spotlight — 不怕冷场, 不怕落单 —
// the stage around him empties and he does not move; on 证明自己存在 the
// light holds firm and a shockwave goes out from him.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3, c4] = cues;
  const hits = keyHits(lines, cues, duration);
  const leave = ramp(frame, c1, 22);
  const empty = pulse(frame, hits[0] ?? c1 + BEAT, 12);
  const party = ramp(frame, c0, 8) * (1 - ramp(frame, c2, 10));
  const calm = ramp(frame, c2, 10);
  const lone = ramp(frame, c3, 6);
  void c4; void stickPose;
  const crowd = [-380, -250, -130, 130, 250, 380];
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["空了", "存在"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 520 }} hits={hits}>
        <Floor y={FL} />
        {party > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: party }}>
            <Spotlight x={X} k={0.75 * (1 - 0.7 * leave)} warm={0.6} width={700} floor={FL} />
            {crowd.map((d, i) => (
              <Stick key={i} x={X + d + Math.sign(d) * 900 * leave} floor={FL} s={1.0} stride={leave > 0 ? frame * 0.3 : 0} run={0.3 * leave} look={leave > 0 ? Math.sign(d) * 0.5 : -Math.sign(d) * 0.4} handR={leave === 0 && i % 2 ? { x: 30, y: -80 + 10 * Math.sin(frame / 4 + i) } : undefined} ink="210, 214, 224" rgb={WARM} glow={0.3} opacity={1 - leave} />
            ))}
            {leave < 1 && ["哈哈哈", "再来一杯！", "太好玩了"].map((t, i) => <Bubble key={t} x={700 + i * 270} y={300 + (i % 2) * 70} text={t} k={ramp(frame, c0 + i * 6, 5) * (1 - leave)} s={0.9} />)}
            <Stick x={X} floor={FL} s={S} look={leave > 0 ? 0.4 * Math.sin(frame / 6) : 0} smile={1 - leave} ink="236, 232, 222" rgb={leave > 0.5 ? DIM : GOLD} glow={0.6 * (1 - leave)} />
            {/* the hollow in his chest */}
            <div style={{ position: "absolute", left: X - 34, top: FL - 260, width: 68, height: 68, borderRadius: "50%", border: `4px dashed rgba(${RED},${0.9 * leave})`, boxShadow: `0 0 ${30 * empty}px rgba(${RED},${empty})` }} />
          </div>
        )}
        {calm > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: calm }}>
            <Spotlight x={X} k={0.8} warm={0.3} width={420} floor={FL} />
            {/* the people who drift past and away */}
            {[0, 1, 2, 3].map((i) => {
              const at = c2 + i * 14;
              const u = interpolate(frame, [at, at + 50], [0, 1], clamp);
              const d = i % 2 ? 1 : -1;
              return u > 0 && u < 1 ? <Stick key={i} x={X + d * (250 + 900 * u)} floor={FL} s={0.95} stride={frame * 0.3} look={d * 0.5} ink="160, 166, 178" rgb={DIM} glow={0} opacity={(1 - u) * 0.8} /> : null;
            })}
            <Stick x={X} floor={FL} s={S} look={0.05} ink="236, 232, 222" rgb={GOLD} glow={0.5 + 0.3 * lone} />
            {[["不怕冷场", 560], ["不怕落单", 1360]].map(([t, x], i) => (
              <div key={t} style={{ position: "absolute", left: (x as number) - 160, top: 360, width: 320, textAlign: "center", fontSize: 44, fontWeight: 900, letterSpacing: 6, color: `rgba(${GOLD},${0.85 * ramp(frame, c3 + i * 2 * BEAT, 8)})` }}>{t}</div>
            ))}
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.25 * party * (1 - leave)} />
      <Sfx name="whoosh" at={c1} volume={0.3} />
      {hits.map((h) => <Sfx key={h} name="boom" at={h} volume={0.4} />)}
      <Sfx name="step" at={c3} volume={0.2} />
      <Sfx name="step" at={c3 + 2 * BEAT} volume={0.2} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
