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
import { Sprout } from "../../enfp/field";
import { Counter, DIM, Dumbbell, Mirror, Piggy, RED } from "../growth";

const FL = 840;

// Three places, the same stuck number. A gym — he curls a dumbbell in front
// of a mirror: 腹肌 0. A phone — his account: 粉丝 12. A piggy bank — 利息
// ¥0.03. Each comes in on its line and the number just shakes and stays.
// 怀疑方向错了: he turns round, and round again, on the beat, at a crossroads
// of arrows. 重新开始: he walks off and a new seedling pops up where he lands
// — and another, and another, all of them tiny.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3, c4] = cues;
  const hits = keyHits(lines, cues, duration);
  const hit = hits[0] ?? c4 + BEAT;
  const v = (a: number, b: number) => ramp(frame, a, 6) * (1 - ramp(frame, b, 6));
  const gym = v(c0, c1), acct = v(c1, c2), pig = v(c2, c3), doubt = ramp(frame, c3, 6);
  const shake = (at: number) => Math.sin(frame * 2.2) * 8 * (frame > at + BEAT ? Math.exp(-((frame - at - BEAT) % (2 * BEAT)) / 6) : 0);
  const curl = Math.sin(frame / 6) * 0.5 + 0.5;
  // the turns: every beat after c3 he faces the other way
  const turns = frame >= c3 + BEAT / 2 ? Math.floor((frame - c3 - BEAT / 2) / BEAT) + 1 : 0;
  const face = frame < c4 ? (turns % 2 ? -0.6 : 0.6) : 0.6;
  const go = interpolate(frame, [c4, hit], [0, 1], clamp);
  const sx = 960 + 300 * go;
  const ARROWS = ["←", "→", "↑", "↗", "↖"];
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["重来"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 520 }} hits={[c0, c1, c2, c3, hit]}>
        <Floor y={FL} />
        <Spotlight x={gym > 0 ? 820 : 960} k={0.6} width={440} floor={FL} />
        {gym > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: gym }}>
            <Mirror x={1180} y={FL - 240} />
            <Stick x={820} floor={FL} s={1.15} look={0.4} handR={{ x: 40, y: 20 + 60 * curl }} ink="226, 230, 238" rgb={DIM} glow={0.3} />
            {(() => { const p = stickPose({ x: 820, floor: FL, s: 1.15, handR: { x: 40, y: 20 + 60 * curl } }); return <Dumbbell x={p.arms[1].hand.x} y={p.arms[1].hand.y} s={0.55} rot={-10} />; })()}
            <Counter x={1500} y={330} title="腹肌" value="0" shake={shake(c0)} />
          </div>
        )}
        {acct > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: acct }}>
            <Stick x={820} floor={FL} s={1.15} look={0.5} gaze={0.3} handR={{ x: 60, y: 30 }} ink="226, 230, 238" rgb={DIM} glow={0.3} />
            <Phone x={1130} y={520} w={150} glow={0.8}>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "white" }}>
                <div style={{ fontSize: 24, fontWeight: 900, opacity: 0.8 }}>粉丝</div>
                <div style={{ fontFamily: "monospace", fontSize: 64, fontWeight: 900, color: `rgb(${RED})`, transform: `translateX(${shake(c1)}px)` }}>12</div>
              </div>
            </Phone>
            <Counter x={1500} y={330} title="目标" value="10000" rgb={DIM} />
          </div>
        )}
        {pig > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: pig }}>
            <Stick x={820} floor={FL} s={1.15} look={0.5} gaze={0.4} ink="226, 230, 238" rgb={DIM} glow={0.3} />
            <Piggy x={1140} y={FL - 100} s={1.1} />
            <Counter x={1500} y={330} title="利息" value="¥0.03" shake={shake(c2)} />
          </div>
        )}
        {doubt > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: doubt }}>
            {frame < c4 + 10 && ARROWS.map((a, i) => (
              <div key={a} style={{ position: "absolute", left: 960 + Math.cos(-0.3 - i * 0.65) * 340 - 40, top: 470 + Math.sin(-0.3 - i * 0.65) * 220 - 50, fontSize: 90, fontWeight: 900, color: `rgba(${turns % 5 === i ? "255, 206, 120" : DIM},${0.9 * (1 - ramp(frame, c4, 10))})` }}>{a}</div>
            ))}
            {[0, 1, 2].map((i) => <Sprout key={i} x={1060 + i * 210} y={FL - 6} g={ramp(frame, hit - 6 + i * 6, 6)} size={1.2} />)}
            <Stick x={sx} floor={FL} s={1.15} look={face} stride={go > 0 && go < 1 ? frame * 0.3 : 0} ink="226, 230, 238" rgb={DIM} glow={0.3} />
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={5} opacity={0.1} />
      {[c0, c1, c2].map((c) => <Sfx key={c} name="whoosh" at={c} volume={0.25} />)}
      {Array.from({ length: 4 }, (_, i) => <Sfx key={i} name="step" at={c3 + BEAT / 2 + i * BEAT} volume={0.15} />)}
      <Sfx name="boom" at={hit} volume={0.4} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
