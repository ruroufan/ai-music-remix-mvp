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
import { Sprout } from "../../enfp/field";
import { RED, Stopwatch } from "../growth";

const X = 880, FL = 840, S = 1.2;

// Black. Under the spotlight he crouches over a seedling he has only just
// planted and stares at it; above, a stopwatch spins madly. Behind: 长期主义.
// On 越早放弃 the stopwatch flashes red, he stands, turns his back and walks
// off — the seedling left alone in the light.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const hit = hits[0] ?? cues[2] + BEAT;
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const spin = frame * (0.05 + 0.1 * ramp(frame, cues[1], 20));
  const quit = ramp(frame, hit, 10);
  const walk = interpolate(frame, [hit + 4, duration], [0, 1], clamp);
  const flash = pulse(frame, hit, 8);
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="长期主义" t={t} size={260} y={430} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 560 }} hits={[BEAT, hit]}>
        <Floor y={FL} />
        <Spotlight x={1000} k={ramp(frame, 0, 8) * 0.75} width={480} floor={FL} />
        <div style={{ position: "absolute", left: 930, top: FL - 24, width: 140, height: 30, borderRadius: "50%", background: "rgba(58,40,28,0.9)" }} />
        <Sprout x={1000} y={FL - 10} g={ramp(frame, 4, 12)} size={1.6} />
        <Stopwatch x={1000} y={250} r={80} t={spin} k={ramp(frame, BEAT / 2, 6)} />
        <div style={{ position: "absolute", inset: 0, background: `rgba(${RED},${0.18 * flash})` }} />
        <Stick x={X - 700 * walk} floor={FL} s={S} sit={0.55 * (1 - quit)} look={quit > 0.5 ? -0.5 : 0.5} gaze={0.5 * (1 - quit)} stride={walk > 0 ? frame * 0.3 : 0} run={0.2 * walk} ink="226, 230, 238" rgb={quit > 0.5 ? "150, 156, 168" : GOLDISH} glow={0.35} />
      </Cam>
      <Bokeh frame={frame} n={5} opacity={0.12} />
      {Array.from({ length: 12 }, (_, i) => <Sfx key={i} name="step" at={BEAT + i * (BEAT / 2)} volume={0.06} />)}
      <Sfx name="boom" at={BEAT} volume={0.25} />
      <Sfx name="stamp" at={hit} volume={0.35} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
const GOLDISH = "255, 220, 170";
