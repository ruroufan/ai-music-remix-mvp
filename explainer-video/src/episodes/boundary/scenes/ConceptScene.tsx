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
import { Cake, DIM, GOLD } from "../ring";

const X = 420, FL = 840, S = 1.1;
const CX = 1180, CY = 450;
const LABELS = ["加班", "帮忙", "饭局", "代班", "顺路", "陪聊", "救场"];

// The cake of time. A glowing disc hangs in the dark, behind it 时间; on 当回事
// it flares. On 拒绝一件真正重要的事 slices are pulled away on the beat — 加
// 班, 帮忙, 饭局 — then more on 时间就这么多, and on 没了自己的 all that's
// left is one small corner, 自己, lit red. He watches from below, sinking.
export const ConceptScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const flare = pulse(frame, hits[0] ?? cues[1] + BEAT, 8);
  const at = [cues[2] + BEAT, cues[2] + 2 * BEAT, cues[2] + 3 * BEAT, cues[3] + BEAT / 2, cues[3] + BEAT * 1.5, cues[4] + BEAT / 2, cues[4] + BEAT * 1.5];
  const cut = at.map((a) => ramp(frame, a, 14));
  const gone = cut.reduce((a, c) => a + c, 0);
  const ownK = ramp(frame, cues[4] + 2.5 * BEAT, 8);
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="时间" t={t} size={360} y={430} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["", ""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 480 }} hits={[...hits, ...at]}>
        <Floor y={FL} />
        <div style={{ position: "absolute", left: CX - 420, top: CY - 420, width: 840, height: 840, borderRadius: "50%", background: `radial-gradient(rgba(${GOLD},${0.22 + 0.3 * flare - 0.02 * gone}), rgba(${GOLD},0) 65%)` }} />
        <Cake x={CX} y={CY} r={230 * (1 + 0.06 * flare)} n={8} cut={cut} labels={LABELS} own="自己" ownK={ownK} k={ramp(frame, 0, 10)} />
        <Spotlight x={X} k={0.75} width={440} floor={FL} />
        <Stick x={X} floor={FL} s={S} sit={0.04 * gone} look={0.45 - 0.08 * gone} gaze={0.8} ink="232, 236, 242" rgb={DIM} glow={0.35} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.15} />
      <Sfx name="boom" at={BEAT} volume={0.3} />
      <Sfx name="glint" at={hits[0] ?? cues[1]} volume={0.45} />
      {at.map((a) => <Sfx key={a} name="whoosh" at={a} volume={0.25} />)}
      <Sfx name="stamp" at={cues[4] + 2.5 * BEAT} volume={0.45} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
