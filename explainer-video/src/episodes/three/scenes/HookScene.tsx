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
import { BigList, RED } from "../cards";

const X = 640, FL = 840, S = 1.2;

// Black. Under the spotlight he stands in front of a long list hanging in
// mid-air — 年度目标, ten lines writing themselves in. Behind: 三件就够. On
// 十个目标 the ten lines flash; on 一个都没完成 the list greys, a red 0 / 10
// stamps across it, and he hangs his head.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const hit = hits[0] ?? cues[2] + BEAT;
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const n = interpolate(frame, [cues[1] - BEAT, cues[1] + 2 * BEAT], [0, 10], clamp);
  const grey = ramp(frame, hit, 8);
  const stamp = pulse(frame, hit, 6);
  const sway = Math.sin(frame / 25) * 1.5;
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="三件就够" t={t} size={260} y={430} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 900, y: 500 }} hits={[BEAT, hit]}>
        <Floor y={FL} />
        <Spotlight x={X + 240} k={ramp(frame, 0, 8) * 0.75} width={620} floor={FL} />
        <BigList x={1040} y={150} n={Math.max(1.2, n)} rot={sway} grey={grey} k={ramp(frame, 0, 10)} />
        {grey > 0 && (
          <div style={{ position: "absolute", left: 1000, top: 330, width: 380, textAlign: "center", fontFamily: "monospace", fontSize: 120, fontWeight: 900, color: `rgb(${RED})`, transform: `rotate(-12deg) scale(${1 + 0.6 * stamp})`, opacity: grey, textShadow: `0 0 30px rgba(${RED},0.7)`, border: `8px solid rgb(${RED})`, borderRadius: 16 }}>0/10</div>
        )}
        <Stick x={X} floor={FL} s={S} look={grey > 0.5 ? -0.5 : 0.3} gaze={0.5} ink="226, 230, 238" rgb={grey > 0.5 ? "150, 156, 168" : "255, 220, 170"} glow={0.35} />
      </Cam>
      <Bokeh frame={frame} n={5} opacity={0.12} />
      {Array.from({ length: 10 }, (_, i) => <Sfx key={i} name="step" at={cues[1] - BEAT + i * 4} volume={0.06} />)}
      <Sfx name="boom" at={BEAT} volume={0.25} />
      <Sfx name="stamp" at={hit} volume={0.4} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
