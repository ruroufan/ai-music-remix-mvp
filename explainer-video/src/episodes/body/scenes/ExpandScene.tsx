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
import { BodyGlow, Bed, Coin, Corridor, RED, Slip, WARD, chestOf } from "../coin";

const X = 760, FL = 840, S = 1.2;
const SLIPS = [
  { text: "医药费", value: "¥3,860", x: 1260, end: 520, rot: -8 },
  { text: "检查费", value: "¥1,240", x: 1560, end: 360, rot: 7 },
  { text: "利息", value: "¥????", x: 1420, end: 600, rot: -3 },
  { text: "住院费", value: "¥12,600", x: 380, end: 330, rot: 9 },
  { text: "复查费", value: "¥980", x: 1680, end: 560, rot: -10 },
];

// The coin gets gnawed. A hospital corridor's cold light closes in round
// him; on 还带利息 bills come fluttering down; on 连本带利 more of them, and
// bites are torn out of the coin on the beat while he sinks. On 病床 a
// hospital bed looms up beside him in the corridor's light.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const owe = hits[0] ?? cues[1] + BEAT / 2;
  const bed = hits[1] ?? cues[5] + BEAT;
  const ward = ramp(frame, 0, 30);
  const bites = [cues[0] + BEAT, owe, cues[2] + BEAT, cues[3] + BEAT / 2, cues[3] + BEAT * 1.5, cues[3] + BEAT * 2.5];
  const bite = bites.reduce((a, b) => a + 0.13 * ramp(frame, b, 4), 0);
  const sink = bite;
  const chest = chestOf(X, FL, S, 0.5 * sink, -0.5 * sink);
  const drops = [owe, owe + 6, owe + 12, cues[3] + BEAT / 2, cues[3] + BEAT * 1.5];
  const shade = ramp(frame, cues[2], 40) * 0.5 + 0.2 * ward;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["利息", "病床"]} />
      <Cam frame={frame} duration={duration} push={[1.02, 1.08]} focus={{ x: 960, y: 480 }} hits={[...bites, bed]}>
        <Corridor k={ward} frame={frame} />
        {/* the corridor's shadow pressing down */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 700, background: `linear-gradient(rgba(0,0,0,${shade}), rgba(0,0,0,0))` }} />
        <Floor y={FL} />
        <Bed x={1340} floor={FL} k={ramp(frame, bed, 6)} s={1 + 0.06 * pulse(frame, bed, 6)} />
        <Spotlight x={X} k={0.75} width={460} floor={FL} />
        <BodyGlow x={X} y={chest.y + 40} k={0.45 * (1 - 0.7 * sink)} s={S} rgb={WARD} />
        <Stick x={X} floor={FL} s={S} sit={0.5 * sink} look={-0.5 * sink} ink="214, 226, 224" rgb={WARD} glow={0.3} />
        <Coin x={chest.x} y={chest.y} r={36} bite={bite} glow={0.4} seed="gnaw" />
        {bites.map((b, i) => frame >= b && frame < b + 14 && <div key={i} style={{ position: "absolute", left: chest.x + 30, top: chest.y - 40 - (frame - b) * 3, fontSize: 30, fontWeight: 900, color: `rgba(${RED},${1 - (frame - b) / 14})` }}>-1</div>)}
        {SLIPS.map((s, i) => {
          const at = drops[i];
          if (frame < at) return null;
          const u = Math.min(1, (frame - at) / 30);
          const y = -160 + (s.end + 160) * (1 - (1 - u) ** 2) + Math.min(40, Math.max(0, frame - at - 30) * 0.4);
          return <Slip key={s.text} x={s.x + 30 * Math.sin((frame - at) / 9 + i)} y={y} rot={s.rot + 8 * Math.sin((frame - at) / 11 + i)} text={s.text} value={s.value} />;
        })}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={WARD} opacity={0.1} />
      {bites.map((b) => <Sfx key={b} name="glitch" at={b} volume={0.18} />)}
      {drops.map((d) => <Sfx key={d} name="whoosh" at={d} volume={0.2} />)}
      <Sfx name="stamp" at={owe} volume={0.45} />
      <Sfx name="boom" at={bed} volume={0.55} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
