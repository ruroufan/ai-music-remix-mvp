import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, GhostWord, Spotlight, Stick } from "../../desire/contract";
import { BigClock } from "../../leverage/lever";
import { COLD, GOLD, NAMES, Stack } from "../homework";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
export const X = 820, S = 1.15;
export const HANDS = { l: { x: 30, y: 70 }, r: { x: 62, y: 70 } };
export const handsY = FLOOR - 264 * S + 70 * S;

// Black. Under the spotlight he stands hugging a tall stack of exercise
// books, every one with someone else's name on it. Over him a clock runs
// from 23:00 into the small hours, and on 排练了一整晚 it lands on 03:00.
// Behind: 课题分离.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const land = hits[0] ?? cues[1] + BEAT;
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const hours = interpolate(frame, [0, land], [23, 27], { ...clamp, easing: (u) => u * u });
  const hh = Math.floor(hours) % 24, mm = Math.floor((hours % 1) * 60);
  const shown = Math.min(NAMES.length, 2 + Math.floor(frame / 8));
  const sway = 1.2 * Math.sin(frame / 10);
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="课题分离" t={t} size={300} y={420} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.07]} focus={{ x: 960, y: 460 }} hits={[BEAT, ...hits]}>
        <Floor />
        <Spotlight x={X} k={ramp(frame, 0, 6)} width={560} />
        <BigClock x={1400} y={300} r={130} t={hours} opacity={0.9} />
        <div style={{ position: "absolute", left: 1400, top: 450, transform: "translateX(-50%)", fontFamily: fonts.mono, fontSize: 40, letterSpacing: 6, color: frame >= land ? `rgb(${GOLD})` : `rgb(${COLD})`, textShadow: frame >= land ? `0 0 20px rgba(${GOLD},0.7)` : undefined }}>
          {String(hh).padStart(2, "0")}:{String(mm).padStart(2, "0")}
        </div>
        <Stick x={X} floor={FLOOR} s={S} look={-0.35} handL={HANDS.l} handR={HANDS.r} ink="232, 236, 242" glow={0.35} />
        <Stack x={X + 52 * S} y={handsY + 14} names={NAMES.slice(0, shown)} sway={sway} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={COLD} opacity={0.12} />
      <Sfx name="boom" at={BEAT} volume={0.35} />
      {Array.from({ length: 5 }, (_, i) => <Sfx key={i} name="step" at={i * 8} volume={0.1} />)}
      {hits.map((h) => <Sfx key={h} name="stamp" at={h} volume={0.45} />)}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
