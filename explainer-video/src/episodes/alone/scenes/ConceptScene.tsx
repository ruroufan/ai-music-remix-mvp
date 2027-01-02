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
import { BodyGlow, Sparks, chestOf } from "../../body/coin";
import { DIM, GOLD, Mote, WARM } from "../quiet";

const X = 760, FL = 840, S = 1.2;
const PARTS = ["注意力", "情绪", "想法"];

// He puts the phone down on the floor; its light goes out. All round the
// dark, small lights — his attention, his feelings, his thoughts, scattered
// by the crowd — and one by one, slowly, they drift home and settle in his
// chest, which starts to glow. Behind him: 充电. 不是孤独: a second figure
// sits apart, alone in a cold grey light — the lonely one — then fades.
export const ConceptScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3, c4] = cues;
  const hits = keyHits(lines, cues, duration);
  const down = ramp(frame, BEAT, 14);
  const lonely = ramp(frame, c1, 8) * (1 - ramp(frame, c2, 10));
  const home = interpolate(frame, [c3, duration - BEAT], [0, 1], clamp);
  const chest = chestOf(X, FL, S, 0, 0.1);
  const last = hits[hits.length - 1] ?? c2;
  const slam = [c3, ...hits].filter((h) => frame >= h);
  const tG = frame >= c3 ? frame - c3 : -1;
  void slam; void last; void c0; void c4;
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="充电" t={tG} size={340} y={420} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["独处", ""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 900, y: 500 }} hits={hits}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.6 + 0.2 * home} warm={0.5 * home} width={440} floor={FL} />
        <Phone x={X + 130 - 40 * down} y={FL - 10 + 0 * down} w={46} rot={90 * down} glow={1 - down} dark={down} />
        {/* the lonely one */}
        {lonely > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: lonely * 0.8 }}>
            <Spotlight x={1440} k={0.35} width={300} floor={FL} />
            <Stick x={1440} floor={FL} s={0.9} sit={0} look={-0.6} gaze={-0.4} ink="150, 156, 168" rgb={DIM} glow={0} />
            <div style={{ position: "absolute", left: 1290, top: 360, width: 300, textAlign: "center", fontSize: 40, fontWeight: 900, color: `rgba(${DIM},0.9)`, letterSpacing: 8 }}>没人陪</div>
          </div>
        )}
        <BodyGlow x={chest.x} y={chest.y + 30} k={0.25 + 0.75 * home} s={S} rgb={WARM} />
        <Stick x={X} floor={FL} s={S} look={0.1 - 0.2 * down} handR={down < 1 ? { x: 40 + 10 * (1 - down), y: 100 * down + 60 * (1 - down) } : undefined} ink="236, 232, 222" rgb={home > 0.2 ? GOLD : DIM} glow={0.3 + 0.5 * home} />
        {/* the scattered lights drift home */}
        {Array.from({ length: 18 }, (_, i) => {
          const sx = 200 + random(`mx${i}`) * 1500, sy = 120 + random(`my${i}`) * 520;
          const at = (i / 18) * 0.7;
          const u = ease(clamp01((home - at) / 0.3));
          const px = sx + (chest.x - sx) * u + Math.sin(frame / 20 + i) * 14 * (1 - u);
          const py = sy + (chest.y - sy) * u + Math.cos(frame / 23 + i) * 12 * (1 - u);
          const k = ramp(frame, c3 - BEAT + (i % 6) * 3, 10) * (1 - 0.8 * (u >= 1 ? 1 : 0));
          return <Mote key={i} x={px} y={py} r={8 + (i % 3) * 3} k={k} text={i < 3 && u < 0.2 ? PARTS[i] : undefined} rgb={i % 2 ? GOLD : WARM} />;
        })}
        <Sparks x={chest.x} y={chest.y} n={10 * home} frame={frame} r={90} label={false} rgb={WARM} />
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.15 + 0.15 * home} />
      <Sfx name="step" at={BEAT + 10} volume={0.2} />
      <Sfx name="rise" at={c3} volume={0.25} />
      {hits.map((h) => <Sfx key={h} name="glint" at={h} volume={0.4} />)}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
