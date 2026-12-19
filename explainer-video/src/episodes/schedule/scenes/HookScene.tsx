import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, GhostWord, Spotlight, Stick } from "../../desire/contract";
import { Calendar, GOLD, PAPER, type Cell } from "../calendar";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, HALF_BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });

export const NAMES = ["老板", "客户", "同事", "群聊", "甲方", "妈妈", "开会", "领导", "朋友", "小王", "房东", "周报", "家长群", "老板", "客户", "同学", "开会", "快递", "孩子", "领导", "甲方", "同事", "群聊", "老板", "饭局", "客户", "加班", "朋友"];
export const WEEK = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

// Black. Under the spotlight he stands before a huge calendar; slot after
// slot fills with other people's names — none of them his. Behind: 时间.
// On 自己, a single empty gold frame flares where his name should be.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const me = hits[0] !== undefined ? ramp(frame, hits[0], 6) : 0;
  const pulse = hits[0] !== undefined && frame >= hits[0] ? Math.exp(-(frame - hits[0]) / 8) : 0;
  const cells: Cell[] = NAMES.map((text, i) => ({ text, k: ramp(frame, 6 + i * (HALF_BEAT / 2), 5), rgb: PAPER }));
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="时间" t={t} size={420} y={400} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[undefined, ""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.07]} focus={{ x: 1100, y: 420 }} hits={[BEAT, ...hits]}>
        <Floor />
        <Spotlight x={420} k={ramp(frame, 0, 6)} width={620} />
        <Calendar x={720} y={190} cw={156} ch={110} cols={7} rows={4} cells={cells} headers={WEEK} frame={frame} fontSize={32} opacity={ramp(frame, 0, 10)} />
        {me > 0 && (
          <div style={{ position: "absolute", left: 300, top: 160, width: 240, height: 110, borderRadius: 12, border: `4px dashed rgba(${GOLD},${0.9 * me})`, transform: `scale(${1 + 0.25 * pulse})`, boxShadow: `0 0 ${30 + 60 * pulse}px rgba(${GOLD},${0.6 * me})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900, color: `rgba(${GOLD},${me})` }}>？</div>
        )}
        <Stick x={420} floor={FLOOR} s={1.25} look={0.55} gaze={1} ink="232, 236, 242" glow={0.4} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={GOLD} opacity={0.12} />
      <Sfx name="boom" at={BEAT} volume={0.4} />
      {NAMES.map((_, i) => (i % 2 ? null : <Sfx key={i} name="step" at={6 + i * (HALF_BEAT / 2)} volume={0.1} />))}
      {hits.map((h) => <Sfx key={h} name="glint" at={h} volume={0.45} />)}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
