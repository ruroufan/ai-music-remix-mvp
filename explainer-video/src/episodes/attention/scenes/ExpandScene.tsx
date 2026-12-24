import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { GOLD, Phone, SCREEN, Tentacle } from "../screen";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FL = 820, S = 1.2;
const SX = 430, SY = 420, SW = 230; // the giant screen
const EDGE = SX + SW / 2;

// A screen as tall as a door, and him. Over his head his attention glows
// like a gem — on 最贵的资产 it flares, then a feed reaches out and drains it
// into the screen. The feeds grow into tentacles round his wrists; he turns
// to walk away — and on 信息在刷你 one takes his eyes and yanks him back.
// The tentacles get names: 时间 · 情绪 · 本来要去做的事.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const gemHit = hits[0] ?? cues[0] + BEAT;
  const yank = hits[1] ?? cues[2] + BEAT;
  const walk = interpolate(frame, [cues[1], yank], [0, 1], clamp);
  const back = ramp(frame, yank, 10);
  const tug = frame >= cues[4] ? Math.max(0, Math.sin((frame - cues[4]) / 6)) * 24 : 0;
  const X = 1240 + 150 * walk - 330 * back + tug;
  const grab = ramp(frame, cues[1] - 10, 18);
  const handL = { x: -20 - 40 * grab, y: 60 - 30 * grab }, handR = { x: 10 - 50 * grab, y: 70 - 20 * grab };
  const stride = frame * 0.35 * (walk > 0 && walk < 1 ? 1 : 0);
  const run = walk > 0 && walk < 1 && back === 0 ? 0.35 : frame >= cues[4] ? 0.2 * Math.abs(Math.sin((frame - cues[4]) / 6)) : 0;
  const pose = stickPose({ x: X, floor: FL, s: S, handL, handR, stride, run, look: -0.1 });
  const gemY = pose.head.y - 120;
  const drain = ramp(frame, gemHit + BEAT, 24);
  const gemX = X + (EDGE - X) * drain, gemYY = gemY + (SY - gemY) * drain;
  const gemS = frame >= gemHit ? 1 + 0.5 * Math.exp(-(frame - gemHit) / 5) : 1;
  const jolt = frame >= yank ? 18 * Math.exp(-(frame - yank) / 5) : 0;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["最贵的资产", "刷你"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 460 }} hits={[...hits]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.8} width={520} floor={FL} />
        <Phone x={SX} y={SY} w={SW} glow={1.4} scroll={frame * 8} />
        {/* attention, the gem over his head */}
        {drain < 1 && (
          <div style={{ position: "absolute", left: gemX - 40, top: gemYY - 40, width: 80, height: 80, transform: `rotate(45deg) scale(${gemS * (1 - 0.6 * drain)})`, background: "linear-gradient(135deg, rgb(255,240,190), rgb(255,190,90))", boxShadow: `0 0 ${40 + 40 * (gemS - 1)}px rgba(${GOLD},0.95)`, borderRadius: 10, opacity: ramp(frame, 4, 10) }} />
        )}
        {drain < 1 && <div style={{ position: "absolute", left: gemX - 80, top: gemYY - 100, width: 160, textAlign: "center", fontSize: 30, fontWeight: 900, color: `rgb(${GOLD})`, letterSpacing: 6, opacity: ramp(frame, 8, 10) * (1 - drain) }}>注意力</div>}
        <Tentacle a={{ x: EDGE, y: SY - 60 }} b={{ x: gemX, y: gemYY }} k={ramp(frame, gemHit, 10)} slack={ramp(frame, gemHit + BEAT + 24, 10)} frame={frame} seed="gem" width={12} rgb={GOLD} />
        {/* the wrists */}
        <Tentacle a={{ x: EDGE, y: SY + 40 }} b={pose.arms[0].hand} k={grab} frame={frame} seed="wl" label="时间" labelK={ramp(frame, cues[3], 8)} labelAt={0.3} />
        <Tentacle a={{ x: EDGE, y: SY + 110 }} b={pose.arms[1].hand} k={grab} frame={frame} seed="wr" label="情绪" labelK={ramp(frame, cues[3] + BEAT, 8)} labelAt={0.7} />
        {/* the eyes */}
        <Tentacle a={{ x: EDGE, y: SY - 120 }} b={{ x: pose.head.x - 10, y: pose.head.y }} k={ramp(frame, yank - 8, 8)} frame={frame} seed="eye" width={20} />
        {/* the ankle */}
        <Tentacle a={{ x: EDGE, y: SY + 180 }} b={pose.legs[1].foot} k={ramp(frame, cues[4], 10)} frame={frame} seed="ft" label="本来要去做的事" labelK={ramp(frame, cues[4] + 6, 8)} />
        <Stick x={X} floor={FL + jolt * 0.2} s={S} handL={handL} handR={handR} stride={stride} run={run} look={-0.1} gaze={-0.9} ink="232, 236, 242" rgb={SCREEN} glow={0.45} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={SCREEN} opacity={0.14} />
      <Sfx name="glint" at={gemHit} volume={0.4} />
      <Sfx name="whoosh" at={gemHit + BEAT} volume={0.35} />
      <Sfx name="whoosh" at={cues[1]} volume={0.25} />
      <Sfx name="boom" at={yank} volume={0.5} />
      <Sfx name="glitch" at={yank} volume={0.3} />
      <Sfx name="stamp" at={cues[3]} volume={0.25} />
      <Sfx name="stamp" at={cues[3] + BEAT} volume={0.25} />
      <Sfx name="stamp" at={cues[4]} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
