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
import { Moon, Phone } from "../../attention/screen";
import { Bowl, Chair } from "../../body/coin";
import { Battery, DinnerTable, GOLD, StreetLamp, WARM } from "../quiet";

const FL = 840;

// Not far away — right here. A meal: the phone lies face down beside the
// bowl. A walk: no earphones, just the lamps. A night: he sits by the window
// with the moon, nothing in his hands. Each comes in on its line, the
// spotlight warmer each time and the picture emptier. On 给自己充电 a battery
// over his head fills to the top.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3, c4] = cues;
  const hits = keyHits(lines, cues, duration);
  const hit = hits[0] ?? c4 + BEAT;
  const v = (a: number, b: number) => ramp(frame, a, 8) * (1 - ramp(frame, b, 8));
  const meal = v(c1, c2), walk = v(c2, c3), night = ramp(frame, c3, 8);
  const warm = interpolate(frame, [c1, c4], [0.2, 1], clamp);
  const wx = interpolate(frame, [c2, c3], [760, 1160], clamp);
  const fill = interpolate(frame, [c3, hit, hit + 20], [0.15, 0.6, 1], clamp);
  const sitP = stickPose({ x: 960, floor: FL, s: 1.15, sit: 1 });
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["充电"]} />
      <Cam frame={frame} duration={duration} push={[1.04, 1]} focus={{ x: 960, y: 520 }} hits={[c1, c2, c3, hit]}>
        <Floor y={FL} />
        <Spotlight x={frame < c1 ? 960 : meal > 0 ? 900 : walk > 0 ? wx : 960} k={0.55 + 0.2 * warm} warm={warm} width={440} floor={FL} />
        {frame < c1 + 8 && <Stick x={960} floor={FL} s={1.15} look={0.05} ink="255, 236, 210" rgb={WARM} glow={0.35} opacity={ramp(frame, c0, 6) * (1 - ramp(frame, c1, 8))} />}
        {meal > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: meal }}>
            <DinnerTable x={1130} floor={FL} />
            <Bowl x={1110} y={FL - 236} frame={frame} s={0.8} />
            <Phone x={1240} y={FL - 240} w={44} rot={90} glow={0} dark={1} />
            <Chair x={850} floor={FL} seat={stickPose({ x: 860, floor: FL, s: 1.1, sit: 1 }).hip.y + 14} />
            <Stick x={860} floor={FL} s={1.1} sit={1} look={0.3} smile={0.6} ink="255, 236, 210" rgb={WARM} glow={0.4} />
          </div>
        )}
        {walk > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: walk }}>
            <StreetLamp x={560} floor={FL} />
            <StreetLamp x={1420} floor={FL} />
            <Stick x={wx} floor={FL} s={1.1} stride={frame * 0.18} look={0.1} smile={0.5} ink="255, 236, 210" rgb={WARM} glow={0.4} />
          </div>
        )}
        {night > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: night }}>
            <Moon x={1480} y={230} r={70} />
            <div style={{ position: "absolute", left: 1330, top: 120, width: 300, height: 260, border: "6px solid rgba(130,136,148,0.6)", borderRadius: 8 }} />
            <Chair x={950} floor={FL} seat={sitP.hip.y + 14} />
            <Stick x={960} floor={FL} s={1.15} sit={1} look={0.4} gaze={0.3} smile={0.7} ink="255, 236, 210" rgb={GOLD} glow={0.5 + 0.4 * pulse(frame, hit, 12)} />
            <Battery x={960} y={sitP.head.y - 170} fill={fill} k={ramp(frame, c3 + BEAT, 8)} s={0.9} />
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={WARM} opacity={0.12 + 0.12 * warm} />
      {[c1, c2, c3].map((c) => <Sfx key={c} name="whoosh" at={c} volume={0.2} />)}
      <Sfx name="rise" at={hit - 2 * BEAT} volume={0.2} />
      <Sfx name="glint" at={hit} volume={0.45} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
