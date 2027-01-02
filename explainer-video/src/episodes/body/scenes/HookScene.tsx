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
import { BodyGlow, RED } from "../coin";

const X = 860, FL = 840, S = 1.2, SIT = 0.4;

// Black. Late at night, under the spotlight, he sits hunched over his phone,
// its cold light on his face; the glow inside his body is low. Above him a
// big clock: one in the morning, the minute hand still crawling. Behind: 身体.
// On 几点睡的 the clock's rim flares red.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const flare = hits.reduce((a, h) => a + pulse(frame, h, 8), 0);
  const ph = phoneAt(X, FL, S, SIT);
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="身体" t={t} size={340} y={430} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.08]} focus={{ x: 960, y: 480 }} hits={[BEAT, ...hits]}>
        <Floor y={FL} />
        <BigClock x={1420} y={300} r={150} t={1 + frame / 1200} opacity={ramp(frame, 0, 10) * 0.95} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <circle cx={1420} cy={300} r={156 + 10 * flare} fill="none" stroke={`rgba(${RED},${0.15 + 0.85 * Math.min(1, flare)})`} strokeWidth={6} style={{ filter: `drop-shadow(0 0 20px rgba(${RED},0.8))` }} />
        </svg>
        <Spotlight x={X} k={ramp(frame, 0, 6) * 0.7} width={460} floor={FL} />
        <BodyGlow x={X} y={FL - 230 * S} k={0.3} s={S} />
        <FaceGlow x={ph.head.x + 10} y={ph.head.y + 20} k={1} />
        <Stick x={X} floor={FL} s={S} sit={SIT} look={-0.55} handL={HOLD.l} handR={HOLD.r} ink="220, 226, 236" rgb={SCREEN} glow={0.35} />
        <Phone x={ph.x} y={ph.y} w={40} rot={-12} scroll={frame * 3} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={SCREEN} opacity={0.12} />
      <Sfx name="boom" at={BEAT} volume={0.35} />
      {hits.map((h) => <Sfx key={h} name="stamp" at={h} volume={0.45} />)}
      <Sfx name="step" at={cues[1]} volume={0.15} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
