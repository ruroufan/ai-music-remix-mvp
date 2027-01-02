import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, GhostWord, Spotlight, Stick, stickPose } from "../../desire/contract";
import { AMBER, Beacon, Beams, RED, Wash, overHead } from "../beacon";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });

// Black. A stick figure, and above his head a red alarm beacon, turning,
// its beams sweeping the dark; the whole room flushes red each time one
// comes round. Behind: 痛苦. Then two words either side of the lamp — 惩罚
// struck through, and 提醒 lit.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1] = cues;
  const hits = keyHits(lines, cues, duration);
  const on = ramp(frame, BEAT, 4);
  const pose = { x: 960, floor: FLOOR, s: 1.35, look: -0.2 };
  const p = stickPose(pose);
  const b = overHead(p.head, p.r);
  const strike = ramp(frame, c1, 8);
  const remind = hits[1] !== undefined ? ramp(frame, hits[1], 6) : 0;
  return (
    <ObsFrame duration={duration}>
      <Wash frame={frame} k={on} y={b.y} />
      <GhostWord text="痛苦" t={hits[0] !== undefined ? frame - hits[0] : -1} size={380} y={420} rgb={RED} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.08]} focus={{ x: 960, y: 420 }} hits={[BEAT, ...hits]}>
        <Floor />
        <Spotlight k={0.35} width={700} />
        <Beams x={b.x} y={b.y} frame={frame} s={1.2} k={on} />
        <Stick {...pose} ink="232, 236, 242" rgb={RED} glow={0.3 + 0.4 * on} />
        <Beacon x={b.x} y={b.y} frame={frame} s={1.2} k={on} />
        {strike > 0 && (
          <div style={{ position: "absolute", left: 470, top: 300, opacity: strike * (1 - 0.5 * remind), fontSize: 84, fontWeight: 900, letterSpacing: 12, color: "rgb(150,156,166)" }}>
            惩罚
            <div style={{ position: "absolute", left: -10, top: 52, height: 8, width: 210 * ramp(frame, c1 + BEAT, 6), background: `rgb(${RED})`, boxShadow: `0 0 20px rgba(${RED},0.8)` }} />
          </div>
        )}
        {remind > 0 && (
          <div style={{ position: "absolute", left: 1250, top: 300, opacity: remind, transform: `scale(${1 + 0.3 * Math.exp(-(frame - (hits[1] ?? 0)) / 6)})`, fontSize: 84, fontWeight: 900, letterSpacing: 12, color: `rgb(${AMBER})`, textShadow: `0 0 30px rgba(${AMBER},0.8)` }}>提醒</div>
        )}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={RED} opacity={0.12} />
      <Sfx name="shutter" at={0} volume={0.4} />
      <Sfx name="glitch" at={BEAT} volume={0.35} />
      {Array.from({ length: Math.floor(duration / (2 * BEAT)) }, (_, i) => (
        <Sfx key={i} name="glint" at={BEAT + i * 2 * BEAT} volume={0.08} />
      ))}
      <Sfx name="stamp" at={c1 + BEAT} volume={0.35} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
