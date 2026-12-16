import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick } from "../../desire/contract";
import { Alarm, FLOOR, GOLD } from "../vote";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const XS = [600, 780, 960, 1140, 1320];
export const ringAt = (i: number) => (1 + 2 * i) * BEAT; // each clock rings on its beat …
export const slapAt = (i: number) => ringAt(i) + BEAT; // … and is slapped quiet a beat later

// Black; a spotlight; the stick figure in front of a row of alarm clocks on
// the floor. One by one they ring — and one by one his hand comes down on
// them. Behind it all the word 决心 slams in, and it flashes on the beat.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const spot = interpolate(frame, [0, 3], [0, 1], clamp);
  // the figure walks along the row, hand coming down on each clock
  const cur = XS.findIndex((_, i) => frame < slapAt(i) + 8);
  const k = cur < 0 ? XS.length - 1 : cur;
  const tx = cur < 0 ? XS[XS.length - 1] : XS[k];
  const prev = k > 0 ? XS[k - 1] : XS[0];
  const go = interpolate(frame, [k > 0 ? slapAt(k - 1) + 8 : 0, ringAt(k) + 8], [0, 1], clamp);
  const fx = (prev + (tx - prev) * go) - 110;
  const t = frame - slapAt(k);
  const slap = t > -6 && t < 10 ? (t < 0 ? 1 + t / 6 : 1 - t / 10) : 0;
  const handR = { x: 26 + 56 * slap, y: 128 - 48 * slap };
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 640 }} hits={[...XS.map((_, i) => slapAt(i)), ...keyHits(lines, cues, duration)]}>
        <Floor />
        <Spotlight k={spot} x={fx} width={500} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <rect x={500} y={FLOOR - 152} width={920} height={12} rx={4} fill="#2a2622" stroke="rgba(232,238,242,0.2)" />
          {[530, 1390].map((x) => <line key={x} x1={x} y1={FLOOR - 140} x2={x} y2={FLOOR} stroke="#2a2622" strokeWidth={12} />)}
        </svg>
        {XS.map((x, i) => {
          const ring = frame >= ringAt(i) && frame < slapAt(i) ? 1 : 0;
          return <Alarm key={x} x={x} y={FLOOR - 205} size={80} frame={frame} ring={ring} off={frame >= slapAt(i) ? 1 : 0} />;
        })}
        <Stick x={fx} s={1.35} look={-0.5} handR={handR} glow={0.45} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.18} />
      <Sfx name="shutter" at={0} volume={0.55} />
      {XS.map((_, i) => (
        <React.Fragment key={i}>
          <Sfx name="glitch" at={ringAt(i)} volume={0.25} />
          <Sfx name="stamp" at={slapAt(i)} volume={0.4} />
        </React.Fragment>
      ))}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
