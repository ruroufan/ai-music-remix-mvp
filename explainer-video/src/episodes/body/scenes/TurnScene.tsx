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
import { HOLD, phoneAt } from "../../attention/hold";
import { Bowl, BodyGlow, Coin, DIM, GOLD, Sparks, WARM, chestOf } from "../coin";

const X = 900, FL = 840, S = 1.2;

// Saving it back. He stands with the bitten coin; on 早睡半小时 he turns his
// phone off and lays it down, and a moon comes up; on 多走几步路 he walks,
// the floor sliding under him; on 好好吃一顿饭 a warm bowl steams in his
// hands. Every one fills a bite back in, the sparks multiply, and the
// spotlight warms; on 每天存一点 the sparks keep coming, one a beat; on 还款
// the coin blazes whole and he stands tall.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const pay = hits[0] ?? cues[5] + BEAT;
  const [, sleep, walk, eat, save] = cues;
  const phase = frame < sleep ? 0 : frame < walk ? 1 : frame < eat ? 2 : frame < save ? 3 : 4;
  const heal = [sleep + BEAT / 2, walk + BEAT / 2, eat + BEAT / 2].reduce((a, h) => a + 0.25 * ramp(frame, h, 10), 0) + 0.25 * ramp(frame, pay, 6);
  const bite = 0.75 * (1 - heal);
  const off = ramp(frame, sleep + BEAT / 2, 6);
  const walking = phase === 2;
  const hands = phase <= 1 && off < 1 ? HOLD : phase === 3 ? { l: { x: 30, y: 70 }, r: { x: 60, y: 70 } } : undefined;
  const look = phase === 0 ? -0.3 : phase === 1 ? -0.2 : 0.1 + 0.4 * ramp(frame, pay, 10);
  const chest = chestOf(X, FL, S, 0, look);
  const ph = phoneAt(X, FL, S, 0);
  const warm = Math.min(1, heal);
  const sparks = 2 + 10 * heal + (frame >= save ? Math.floor((frame - save) / BEAT) : 0) + 10 * ramp(frame, pay, 12);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["还款"]} />
      <Cam frame={frame} duration={duration} push={[1.04, 1]} focus={{ x: 960, y: 480 }} hits={[sleep + BEAT / 2, walk + BEAT / 2, eat + BEAT / 2, pay]}>
        <Floor y={FL} />
        <Moon x={1480} y={240} r={70} k={ramp(frame, sleep + BEAT / 2, 12) * (1 - ramp(frame, walk, 10))} />
        {/* the floor sliding under him while he walks */}
        {walking && <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 12 }, (_, i) => { const x = ((i * 180 - (frame - walk) * 8) % 2160 + 2160) % 2160 - 120; return <line key={i} x1={x} y1={FL + 12} x2={x + 60} y2={FL + 12} stroke={`rgba(${GOLD},0.5)`} strokeWidth={4} />; })}</svg>}
        <Spotlight x={X} k={0.85} warm={warm} width={540} floor={FL} />
        <BodyGlow x={X} y={chest.y + 40} k={0.3 + 0.6 * heal} s={S} rgb={warm > 0.5 ? WARM : GOLD} />
        <Stick x={X} floor={FL} s={S} look={look} handL={hands?.l} handR={hands?.r} stride={walking ? (frame - walk) * 0.35 : 0} run={walking ? 0.3 : 0} smile={0.6 * ramp(frame, pay, 10)} ink={warm > 0.5 ? "255, 230, 196" : "232, 236, 242"} rgb={warm > 0.5 ? GOLD : DIM} glow={0.35 + 0.4 * heal} />
        {phase <= 1 && <Phone x={ph.x + 120 * off} y={ph.y + (FL - 10 - ph.y) * off} w={40} rot={-12 + 78 * off} scroll={frame * 3 * (1 - off)} dark={off} />}
        {phase >= 3 && <Bowl x={chest.x + 60} y={chest.y + 30} frame={frame} k={ramp(frame, eat, 8)} s={0.8} />}
        <Coin x={chest.x} y={chest.y} r={38 * (1 + 0.15 * pulse(frame, pay, 8))} bite={bite} glow={0.5 + 1.2 * heal + pulse(frame, pay, 8)} seed="turn" />
        <Sparks x={chest.x} y={chest.y} n={sparks} frame={frame} r={130} spread={1 + 0.4 * heal} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.15 + 0.1 * warm} />
      <Sfx name="shutter" at={sleep + BEAT / 2} volume={0.3} />
      {Array.from({ length: 4 }, (_, i) => <Sfx key={i} name="step" at={walk + i * (BEAT / 2)} volume={0.15} />)}
      <Sfx name="glint" at={eat + BEAT / 2} volume={0.35} />
      {Array.from({ length: 3 }, (_, i) => <Sfx key={i} name="glint" at={save + (i + 1) * BEAT} volume={0.15} />)}
      <Sfx name="boom" at={pay} volume={0.5} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
