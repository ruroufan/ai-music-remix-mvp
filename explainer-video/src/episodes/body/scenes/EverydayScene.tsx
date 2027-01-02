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
import { FaceGlow, Phone, SCREEN } from "../../attention/screen";
import { HOLD, phoneAt } from "../../attention/hold";
import { BodyGlow, Chair, Coin, Cup, DIM, GOLD, Sparks, Takeout, chestOf } from "../coin";

const X = 860, FL = 840, S = 1.2;

// One day, on the beat. 1 a.m., the phone; the morning, a coffee to prop him
// up; noon, a takeout box; the evening, slumped in a chair. The clock spins
// round with it and the glow inside him dims a notch each time. On 拼命赚钱
// little coins pop up over him — and on 拿本金 the light turns out to be a
// coin in his chest, and a bite is torn out of it: the 利息 he got for it
// are a few small sparks.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const bite = hits[0] ?? cues[5] + BEAT;
  const at = [0, cues[1] + BEAT / 2, cues[2] + BEAT / 2, cues[3] + BEAT / 2];
  const step = at.filter((a) => frame >= a).length - 1;
  const hours = [1, 8, 12.5, 22];
  const clockT = hours.reduce((h, v, i) => (i === 0 ? v : h + (v - hours[i - 1]) * ramp(frame, at[i] - 4, 10)), 0) + frame / 1800;
  const glow = 0.85 - 0.17 * step - 0.15 * ramp(frame, bite, 6);
  const phoneK = 1 - ramp(frame, at[1] - 4, 6);
  const slump = ramp(frame, at[3] - 4, 10);
  const sit = 0.4 * phoneK + 1 * slump;
  const look = -0.55 * phoneK - 0.1 * (1 - phoneK) - 0.6 * slump + 0.4 * ramp(frame, cues[4], 10) * (1 - ramp(frame, bite, 8));
  const hands = phoneK > 0.5 ? HOLD : { l: { x: -30, y: 110 }, r: { x: 34, y: 110 } };
  const ph = phoneAt(X, FL, S, 0.4);
  const chest = chestOf(X, FL, S, sit, look);
  const coins = Array.from({ length: 5 }, (_, i) => ramp(frame, cues[4] + BEAT / 2 + i * 6, 6));
  const jolt = at.slice(1).reduce((a, v) => a + 8 * pulse(frame, v), 0) + 14 * pulse(frame, bite, 6);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["本金"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 480 }} hits={[...at.slice(1), ...hits]}>
        <Floor y={FL} />
        <BigClock x={1460} y={260} r={130} t={clockT} opacity={0.9} />
        <Spotlight x={X} k={0.8} width={520} floor={FL} />
        <Chair x={X - 10} floor={FL} seat={chest.pose.hip.y + 14} k={slump} />
        <BodyGlow x={X} y={chest.y + 40} k={glow} s={S} />
        {phoneK > 0 && <FaceGlow x={ph.head.x + 10} y={ph.head.y + 20} k={phoneK} />}
        <Stick x={X} floor={FL + jolt * 0.3} s={S} sit={sit} look={look} handL={hands.l} handR={hands.r} ink="226, 230, 238" rgb={phoneK > 0.5 ? SCREEN : DIM} glow={0.15 + 0.3 * glow} />
        {phoneK > 0 && <Phone x={ph.x} y={ph.y} w={40} rot={-12} scroll={frame * 3} opacity={phoneK} />}
        <Cup x={X + 260} y={FL - 330} frame={frame} k={ramp(frame, at[1], 6) * (1 - ramp(frame, at[2], 8))} s={1 + 0.2 * pulse(frame, at[1], 4)} />
        <Takeout x={X - 280} y={FL - 300} k={ramp(frame, at[2], 6) * (1 - ramp(frame, at[3], 8))} s={1 + 0.2 * pulse(frame, at[2], 4)} />
        {coins.map((k, i) => k > 0 && frame < bite + 12 && (
          <div key={i} style={{ position: "absolute", left: X - 200 + i * 100, top: 380 - 120 * k - 20 * Math.sin(i), fontSize: 36, fontWeight: 900, color: `rgb(${GOLD})`, opacity: k * (1 - ramp(frame, bite, 8)), textShadow: `0 0 16px rgba(${GOLD},0.8)` }}>+¥</div>
        ))}
        <Coin x={chest.x} y={chest.y} r={30} k={ramp(frame, bite - 4, 4)} bite={0.35 * ramp(frame, bite, 4)} glow={0.5 + pulse(frame, bite, 6)} seed="day" />
        {frame >= bite && <Sparks x={chest.x} y={chest.y} n={3 * ramp(frame, bite + 4, 10)} frame={frame} r={90} />}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={SCREEN} opacity={0.12} />
      {at.slice(1).map((a) => <Sfx key={a} name="shutter" at={a} volume={0.35} />)}
      <Sfx name="glint" at={cues[4] + BEAT / 2} volume={0.3} />
      <Sfx name="shatter" at={bite} volume={0.4} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
