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
import { COLDW, Crack, Late, Quote, RED, Seal } from "../calendar";

const X = 520, FL = 840, S = 1.2;
const QX = 1130, QY = 330, LX = 1580, LY = 330, CX = 1330, CY = 470;

// The same tuition, paid every year. On 同一笔学费 a quote slip appears and
// 学费 slams onto it; on 报价总漏一项 it comes back — the same missing line —
// and gets stamped again; on 沟通总晚一步 the same late message, stamped; on
// 同一个地方失控 the same crack splits the floor, stamped. A counter in the
// corner keeps adding up. On 永远不会被改掉 all three flash back at once and
// the seals rain down again.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const fee = hits[0] ?? cues[0] + 2 * BEAT;
  const never = hits[1] ?? cues[5] + 2 * BEAT;
  const again = (at: number) => (frame >= at ? 1 - 0.85 * Math.exp(-(frame - at) / 3) * (frame - at < 3 ? 1 : 0) : 0);
  const qBack = cues[1];
  const quoteK = frame < qBack ? ramp(frame, cues[0] + BEAT, 6) : again(qBack);
  const lateK = ramp(frame, cues[2], 6);
  const crack = interpolate(frame, [cues[3], cues[3] + 10], [0, 1], clamp);
  const seals = [
    { at: fee, x: QX + 40, y: QY + 40, rot: -12 },
    { at: cues[1] + BEAT, x: QX - 20, y: QY + 70, rot: 8 },
    { at: cues[2] + BEAT, x: LX, y: LY + 70, rot: -8 },
    { at: cues[3] + BEAT, x: CX + 120, y: CY + 150, rot: 10 },
    { at: never, x: QX + 10, y: QY - 30, rot: 14 },
    { at: never + 4, x: LX - 30, y: LY - 10, rot: -16 },
    { at: never + 8, x: CX + 60, y: CY + 60, rot: 6 },
  ];
  const count = seals.filter((s) => frame >= s.at).length;
  const flash = pulse(frame, never, 8);
  const sink = Math.min(1, count / 6);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["学费", "改掉"]} />
      <Cam frame={frame} duration={duration} push={[1.02, 1.08]} focus={{ x: 960, y: 480 }} hits={seals.map((s) => s.at)}>
        <Floor y={FL} />
        <Quote x={QX} y={QY} k={quoteK} rot={-4 + 3 * flash} />
        <Late x={LX} y={LY} k={lateK} />
        <Crack x={CX} y={CY} k={crack} s={1.3} />
        {seals.map((s, i) => <Seal key={i} x={s.x} y={s.y} t={frame >= s.at ? frame - s.at : -1} rot={s.rot} s={0.9} />)}
        <div style={{ position: "absolute", left: 140, top: 150, fontFamily: "monospace", fontSize: 40, fontWeight: 900, color: `rgb(${RED})`, opacity: count ? 1 : 0, transform: `scale(${1 + 0.2 * seals.reduce((a, s) => a + pulse(frame, s.at, 4), 0)})`, transformOrigin: "0 50%" }}>学费 × {count}</div>
        <Spotlight x={X} k={0.8} width={460} floor={FL} />
        <Stick x={X} floor={FL} s={S} sit={0.3 * sink} look={-0.1 - 0.4 * sink} gaze={0.8} ink="226, 230, 238" rgb={COLDW} glow={0.3} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={COLDW} opacity={0.1} />
      {seals.map((s) => <Sfx key={s.at} name="stamp" at={s.at} volume={0.4} />)}
      <Sfx name="glitch" at={cues[3]} volume={0.3} />
      <Sfx name="boom" at={never} volume={0.45} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
