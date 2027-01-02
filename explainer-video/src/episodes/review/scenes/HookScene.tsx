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
import { COLDW, Page } from "../calendar";

const X = 960, FL = 840, S = 1.2;

// Black. He stands in the spotlight before a wall of tear-off calendar pages
// — and every page is the same day: 14, 周二. Behind: 复盘. On 重复了很多遍
// the whole wall flashes red at once and shudders.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const red = hits.reduce((a, h) => a + pulse(frame, h, 10), 0);
  const shake = hits.reduce((a, h) => a + pulse(frame, h, 6), 0);
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="复盘" t={t} size={340} y={430} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.08]} focus={{ x: 960, y: 460 }} hits={[BEAT, ...hits]}>
        <Floor y={FL} />
        {Array.from({ length: 21 }, (_, i) => {
          const c = i % 7, r = Math.floor(i / 7);
          const k = ramp(frame, (i % 7) * 3 + r * 6, 8);
          return <Page key={i} x={420 + c * 180 + (random(`hx${i}`) - 0.5) * 18 * shake} y={190 + r * 170} w={120} day="14" sub="周二" k={k * (0.75 + 0.25 * (r === 1 ? 1 : 0))} red={Math.min(1, red)} rot={(random(`hr${i}`) - 0.5) * (4 + 10 * shake)} />;
        })}
        <Spotlight x={X} k={ramp(frame, 0, 6) * 0.85} width={480} floor={FL} />
        <Stick x={X} floor={FL + 4 * shake} s={S} look={0.35 - 0.6 * Math.min(1, red)} gaze={0.6 * Math.sin(frame / 20)} ink="232, 236, 242" rgb={COLDW} glow={0.35} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={COLDW} opacity={0.12} />
      <Sfx name="boom" at={BEAT} volume={0.35} />
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} name="shutter" at={i * 6} volume={0.12} />)}
      {hits.map((h) => <Sfx key={h} name="glitch" at={h} volume={0.4} />)}
      {hits.map((h) => <Sfx key={`s${h}`} name="stamp" at={h} volume={0.4} />)}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
