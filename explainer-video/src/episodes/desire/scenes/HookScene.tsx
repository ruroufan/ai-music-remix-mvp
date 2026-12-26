import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { FocusBox } from "../../../channels/backlit/parts";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { COLD, Contract, Floor, GhostWord, PAPER, Spotlight, Stick, stickPose } from "../contract";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const KNEES = { handL: { x: -38, y: 116 }, handR: { x: 38, y: 116 } };

// Black. Click — one spotlight, a stick figure alone on a stool, head hung.
// Over his head a contract glows into being; on the beat its title — 合同 —
// flashes and swells, and behind everything the word 欲望 slams in, huge.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const flash = 4 * BEAT;
  const [hit] = keyHits(lines, cues, duration);
  const spot = interpolate(frame, [0, 3], [0, 1], clamp);
  const open = interpolate(frame, [2 * BEAT, 3 * BEAT], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const tf = frame - flash;
  const pulse = tf >= 0 ? Math.exp(-tf / 6) : 0;
  const bob = Math.sin(frame / 18) * 6;
  const pose = { x: 960, s: 1.5, sit: 1, look: -0.8, ...KNEES };
  const head = stickPose(pose).head;
  const ghostT = hit !== undefined && frame >= hit ? frame - hit : frame - flash;
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="欲望" t={ghostT} size={380} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.07]} focus={{ x: 960, y: 500 }} hits={[0, flash, ...keyHits(lines, cues, duration)]}>
        <Floor />
        <Spotlight k={spot} />
        <Stick {...pose} stool glow={0.5} rgb={COLD} />
        <div style={{ position: "absolute", inset: 0, transformOrigin: `960px ${head.y - 185}px`, transform: `translateY(${bob}px) scale(${1 + 0.28 * pulse})` }}>
          <Contract x={960} y={head.y - 185} w={190} open={open} glow={0.8 + 1.2 * pulse} clauses={[]} />
          {pulse > 0.05 && <div style={{ position: "absolute", left: 960 - 160, top: head.y - 185 - 160, width: 320, height: 320, borderRadius: "50%", background: `radial-gradient(circle, rgba(${PAPER},${0.6 * pulse}), transparent 70%)`, mixBlendMode: "screen" }} />}
        </div>
        <FocusBox x={960} y={head.y - 175 + bob} w={270} h={330} progress={interpolate(frame, [flash + 6, flash + 16], [0, 1], clamp)} label="一份合同" color={`rgb(${PAPER})`} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={PAPER} opacity={0.18} />
      <Sfx name="shutter" at={0} volume={0.6} />
      <Sfx name="rise" at={2 * BEAT} volume={0.25} />
      <Sfx name="boom" at={flash} volume={0.55} />
      <Sfx name="glint" at={flash} volume={0.4} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
