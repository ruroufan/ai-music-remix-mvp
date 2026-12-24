import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, GhostWord, Spotlight, Stick } from "../../desire/contract";
import { BigClock } from "../../leverage/lever";
import { FaceGlow, Phone, Readout, SCREEN } from "../screen";
import { HOLD, phoneAt } from "../hold";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const X = 820, S = 1.2;

// Black. Under the spotlight he stands head down over a glowing phone, its
// cold light on his face. Over him a huge clock whirls. On 屏幕使用时间 the
// screen-time readout pops out of the phone: 3 小时 12 分. Behind: 注意力.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const pop = hits[0] ?? cues[1] + BEAT;
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const ph = phoneAt(X, FLOOR, S);
  const ro = ramp(frame, pop, 8);
  const roS = frame >= pop ? 1 + 0.25 * Math.exp(-(frame - pop) / 4) : 0.6;
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="注意力" t={t} size={320} y={420} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.08]} focus={{ x: 900, y: 460 }} hits={[BEAT, ...hits]}>
        <Floor />
        <Spotlight x={X} k={ramp(frame, 0, 6)} width={560} />
        <BigClock x={1380} y={280} r={140} t={frame / 5} opacity={0.9} />
        <FaceGlow x={ph.head.x + 10} y={ph.head.y + 20} k={0.9 + 0.1 * Math.sin(frame / 3)} />
        <Stick x={X} floor={FLOOR} s={S} look={-0.85} handL={HOLD.l} handR={HOLD.r} ink="232, 236, 242" rgb={SCREEN} glow={0.4} />
        <Phone x={ph.x} y={ph.y} w={40} rot={-12} scroll={frame * 3} />
        {ro > 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <line x1={ph.x} y1={ph.y} x2={1380} y2={560} stroke={`rgba(${SCREEN},${0.5 * ro})`} strokeWidth={3} strokeDasharray="10 10" />
          </svg>
        )}
        <Readout x={1380} y={580} title="屏幕使用时间" value="3 小时 12 分" k={ro} s={roS} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={SCREEN} opacity={0.12} />
      <Sfx name="boom" at={BEAT} volume={0.35} />
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} name="step" at={i * 15} volume={0.1} />)}
      {hits.map((h) => <Sfx key={h} name="stamp" at={h} volume={0.45} />)}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
