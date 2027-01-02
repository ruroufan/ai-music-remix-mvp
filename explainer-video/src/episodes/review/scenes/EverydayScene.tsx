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
import { BigClock } from "../../leverage/lever";
import { COLDW, Files, Lamp, RED, Table } from "../calendar";

const X = 860, FL = 840, S = 1.1;

// The loop. On the beat: the meeting table (同样的会), a red ✕ over it (同样的
// 错), the lamp burning late (忙到深夜); the files stack up to the end of the
// project; he breathes out — and at once dashes off to the next thing, only
// to land right back where he started. Over it all a clock spins a full
// circle for every one and stops back where it began. On 白忙了 the pile
// of files topples.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const waste = hits[0] ?? cues[5] + BEAT;
  const marks = [cues[0], cues[0] + 3 * BEAT, cues[1], cues[2], cues[3], cues[4]];
  const spins = marks.reduce((a, m) => a + 12 * ramp(frame, m, 2 * BEAT), 0);
  const table = ramp(frame, cues[0], 6);
  const cross = ramp(frame, cues[0] + 3 * BEAT, 4);
  const lamp = ramp(frame, cues[1], 8);
  const files = interpolate(frame, [cues[0], cues[2] + BEAT], [0.1, 1], clamp);
  const sigh = pulse(frame, cues[2] + 2 * BEAT, 10);
  // the dash to the next thing, and the snap back to the start
  const dash = interpolate(frame, [cues[3] + BEAT / 2, cues[3] + 3 * BEAT], [0, 1], clamp);
  const back = ramp(frame, cues[3] + 3 * BEAT, 4);
  const dx = 420 * dash * (1 - back);
  const running = dash > 0 && dash < 1 && back === 0;
  const q = ramp(frame, cues[4] + BEAT / 2, 6);
  const fall = ramp(frame, waste, 14);
  const dark = 0.35 * lamp;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["白忙"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 480 }} hits={[...marks, waste]}>
        <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,10,${dark})` }} />
        <Floor y={FL} />
        <BigClock x={960} y={200} r={100} t={9 + spins + frame / 2400} opacity={0.9} />
        <Table x={380} floor={FL} k={table} s={1 + 0.1 * pulse(frame, cues[0], 4)} />
        {cross > 0 && <div style={{ position: "absolute", left: 380 - 60, top: FL - 330, width: 120, textAlign: "center", fontSize: 140, fontWeight: 900, lineHeight: 1, color: `rgb(${RED})`, opacity: cross, transform: `scale(${1 + 0.5 * pulse(frame, cues[0] + 3 * BEAT, 4)})`, textShadow: `0 0 24px rgba(${RED},0.8)` }}>✕</div>}
        <Lamp x={1320} floor={FL} k={lamp} />
        <Files x={1660} floor={FL} n={files} fall={fall} />
        <Spotlight x={X + dx} k={0.85} width={480} floor={FL} />
        <Stick x={X + dx} floor={FL} s={S} sit={0.1 * sigh} look={-0.2 + 0.5 * q * (1 - fall) - 0.5 * fall} stride={running ? frame * 0.6 : 0} run={running ? 1 : 0} ink="232, 236, 242" rgb={COLDW} glow={0.35} />
        {sigh > 0.05 && <div style={{ position: "absolute", left: X + 40, top: FL - 420 * S + 60 - 40 * (1 - sigh), fontSize: 40, color: `rgba(${COLDW},${sigh})` }}>～</div>}
        {q > 0 && <div style={{ position: "absolute", left: X - 40, top: FL - 420 * S - 140, width: 80, textAlign: "center", fontSize: 130, fontWeight: 900, lineHeight: 1, color: `rgb(${COLDW})`, opacity: q * (1 - 0.6 * fall), textShadow: `0 0 20px rgba(${COLDW},0.6)` }}>?</div>}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={COLDW} opacity={0.12} />
      {marks.map((m) => <Sfx key={m} name="shutter" at={m} volume={0.3} />)}
      <Sfx name="whoosh" at={cues[3] + BEAT / 2} volume={0.3} />
      <Sfx name="glitch" at={cues[3] + 3 * BEAT} volume={0.3} />
      <Sfx name="shatter" at={waste} volume={0.4} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
