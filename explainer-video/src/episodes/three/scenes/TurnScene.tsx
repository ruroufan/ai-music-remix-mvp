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
import { BigList, Card, DIM, GOALS, GOLD, RED, Scraps, WARM } from "../cards";

const X = 700, FL = 840, S = 1.15;
const TEXTS = ["身体", "赚钱", "家人"];

// The long list hangs beside him once more — then tears apart into paper
// scraps that blow away. 三件: three small cards drop out of the dark and
// land, steady, in his hands; the spotlight warms. 贪多的人: on the right a
// grey figure staggers under an armful of goals piled to his chin; on 什么都
// 没留住 they all tumble out of his arms and vanish.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const h1 = hits[0] ?? c1 + BEAT, h2 = hits[hits.length - 1] ?? duration - 2 * BEAT;
  const tear = interpolate(frame, [c0 + 2 * BEAT, c1 + 2 * BEAT], [0, 1], clamp);
  const land = (i: number) => interpolate(frame, [h1 + i * 5, h1 + i * 5 + 10], [0, 1], { ...clamp, easing: ease });
  const warm = interpolate(frame, [h1, c2], [0.1, 1], clamp);
  const greedy = ramp(frame, c2, 8);
  const spill = interpolate(frame, [h2, h2 + 24], [0, 1], clamp);
  const me = stickPose({ x: X, floor: FL, s: S, handL: { x: -10, y: 70 }, handR: { x: 30, y: 70 } });
  const GX = 1400;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["三件", "留住"]} />
      <Cam frame={frame} duration={duration} push={[1.04, 1]} focus={{ x: 960, y: 500 }} hits={hits}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.6 + 0.2 * warm} warm={warm} width={460} floor={FL} />
        {tear < 0.05 && <BigList x={880} y={150} n={10} rot={Math.sin(frame / 25) * 1.5} k={ramp(frame, 0, 8)} />}
        <Scraps x={1030} y={150} u={tear} />
        <Stick x={X} floor={FL} s={S} look={0.2} gaze={0.5} handL={{ x: -10, y: 70 }} handR={{ x: 30, y: 70 }} smile={0.6 * warm} ink="255, 236, 210" rgb={warm > 0.5 ? GOLD : WARM} glow={0.35 + 0.4 * warm} />
        {[0, 1, 2].map((i) => {
          const u = land(i);
          const hx = (me.arms[0].hand.x + me.arms[1].hand.x) / 2;
          const tx = hx + (i - 1) * 100, ty = me.arms[0].hand.y - 20 - i * 6;
          return <Card key={i} x={tx} y={-100 + (ty + 100) * u} text={TEXTS[i]} s={0.6} rot={(i - 1) * 8 * (1 - 0.5 * u)} k={u > 0 ? 1 : 0} glow={0.6 + 0.4 * warm} />;
        })}
        {/* the greedy one */}
        {greedy > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: greedy * (1 - 0.5 * spill) }}>
            <Spotlight x={GX} k={0.3} width={300} floor={FL} />
            <Stick x={GX + 6 * Math.sin(frame / 5) * (1 - spill)} floor={FL} s={1.05} look={-0.2} handL={{ x: -40, y: 30 }} handR={{ x: 40, y: 30 }} ink="170, 176, 188" rgb={DIM} glow={0.1} />
            {GOALS.map((g, i) => {
              const fall = spill * (0.6 + 0.4 * random(`f${i}`));
              const bx = GX - 70 + (i % 2) * 20 + (random(`fx${i}`) - 0.5) * 600 * fall;
              const by = 600 - i * 30 + 260 * fall * fall + 80 * fall;
              return <div key={g} style={{ position: "absolute", left: bx, top: by, width: 130, height: 30, borderRadius: 4, background: "rgba(200,196,188,0.9)", color: "rgb(40,36,32)", fontSize: 20, fontWeight: 900, textAlign: "center", lineHeight: "30px", opacity: 1 - ramp(frame, h2 + 16, 14), transform: `rotate(${(random(`fr${i}`) - 0.5) * 20 + 200 * fall * (i % 2 ? 1 : -1)}deg)` }}>{g}</div>;
            })}
            {spill > 0 && <div style={{ position: "absolute", left: GX - 100, top: 360, width: 200, textAlign: "center", fontFamily: "monospace", fontSize: 64, fontWeight: 900, color: `rgba(${RED},${spill})` }}>0</div>}
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={WARM} opacity={0.12 + 0.15 * warm} />
      <Sfx name="shatter" at={c0 + 2 * BEAT} volume={0.3} />
      {[0, 1, 2].map((i) => <Sfx key={i} name="stamp" at={h1 + i * 5 + 10} volume={0.25} />)}
      <Sfx name="whoosh" at={h2} volume={0.35} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
