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
void random; void stickPose; void FLOOR; void GhostWord; void pulse; void Spotlight; void ramp; void Stick; void Floor;
import { DIM, STAGE, Stage } from "../stage";

const X = 560, S = 1.2;

// Black. Under a cold spotlight he stands and looks up, far off, at a stage
// blazing with light — a figure on it, arms raised, wrapped in the glow.
// Behind: 羡慕. On 愿意吃吗 the stage flares and he flinches.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const flare = hits.reduce((a, h) => a + pulse(frame, h, 8), 0);
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="羡慕" t={t} size={340} y={420} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.08]} focus={{ x: 960, y: 460 }} hits={[BEAT, ...hits]}>
        <Floor />
        <Stage x={1380} y={560} w={560} k={ramp(frame, 0, 14) * (0.9 + 0.1 * Math.sin(frame / 6))} glare={1 + 0.8 * flare} s={0.8} />
        <Spotlight x={X} k={ramp(frame, 0, 6) * 0.8} width={500} />
        <Stick x={X} floor={FLOOR + 6 * flare} s={S} look={0.75} gaze={0.7} ink="232, 236, 242" rgb={DIM} glow={0.35} />
        {/* the glare across his face */}
        <div style={{ position: "absolute", left: X - 80, top: FLOOR - 400 * S, width: 220, height: 220, borderRadius: "50%", background: `radial-gradient(rgba(${STAGE},${0.25 + 0.3 * flare}), rgba(${STAGE},0) 70%)` }} />
      </Cam>
      <Bokeh frame={frame} n={7} rgb={STAGE} opacity={0.2} />
      <Sfx name="boom" at={BEAT} volume={0.35} />
      {hits.map((h) => <Sfx key={h} name="stamp" at={h} volume={0.45} />)}
      <Sfx name="glint" at={cues[1]} volume={0.25} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
