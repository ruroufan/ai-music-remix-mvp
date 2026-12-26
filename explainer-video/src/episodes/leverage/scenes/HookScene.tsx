import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, GhostWord, Spotlight, Stick } from "../../desire/contract";
import { Boulder, DIM, GOLD } from "../lever";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
export const SLOPE = -11; // degrees

// Black. Under the spotlight he pushes a boulder up a slope — step after
// heavy step, getting nowhere. Behind: 杠杆, slammed in on the first beat
// and again on each key word. Two tags tally it: 4h · 加班 ×30.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const strain = Math.sin(frame / 9);
  const tagA = hits[0] !== undefined ? ramp(frame, hits[0], 6) : 0;
  const tagB = hits[1] !== undefined ? ramp(frame, hits[1], 6) : 0;
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="杠杆" t={t} size={420} y={400} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["", ""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.08]} focus={{ x: 900, y: 560 }} hits={[BEAT, ...hits]}>
        <Spotlight x={860} k={ramp(frame, 0, 6)} width={760} />
        <div style={{ position: "absolute", inset: 0, transformOrigin: "900px 820px", transform: `rotate(${SLOPE}deg)` }}>
          <div style={{ position: "absolute", left: -200, top: FLOOR, width: 2400, height: 3, background: "rgba(200,206,220,0.4)" }} />
          <Stick x={760} floor={FLOOR} s={1.3} stride={frame / 9} run={0.35} look={-0.25} handL={{ x: 74, y: 78 + 6 * strain }} handR={{ x: 86, y: 92 - 6 * strain }} ink="232, 236, 242" glow={0.4} />
          <Boulder x={990} y={FLOOR - 150} r={150} spin={4 * strain} />
        </div>
        {tagA > 0 && <div style={{ position: "absolute", left: 1330, top: 260, opacity: tagA, fontFamily: fonts.mono, fontSize: 56, letterSpacing: 6, color: `rgb(${GOLD})`, textShadow: `0 0 20px rgba(${GOLD},0.6)` }}>4h</div>}
        {tagB > 0 && <div style={{ position: "absolute", left: 1330, top: 340, opacity: tagB, fontFamily: fonts.mono, fontSize: 40, letterSpacing: 4, color: `rgb(${DIM})` }}>加班 ×30</div>}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={GOLD} opacity={0.12} />
      <Sfx name="boom" at={BEAT} volume={0.4} />
      {Array.from({ length: Math.floor(duration / (2 * BEAT)) }, (_, i) => <Sfx key={i} name="step" at={BEAT + i * 2 * BEAT} volume={0.16} />)}
      {hits.map((h) => <Sfx key={h} name="stamp" at={h} volume={0.4} />)}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
