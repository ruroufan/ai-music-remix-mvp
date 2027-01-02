import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { FocusBox } from "../../../channels/backlit/parts";
import { fonts } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, GhostWord, Spotlight, Stick, stickPose } from "../../desire/contract";
import { AMBER, Bag, Beacon, Beams, Phone, RED, SCREEN, Wash, overHead } from "../beacon";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });

// Night. He sits hunched on a stool, the phone's glare white on his face;
// a clock runs 03:12 → 05:58. Above him the beacon keeps turning — and
// each line, another cloth comes down over it: one for the phone, one for
// the snacks (a bag; his hand to his mouth and back, not stopping), one for
// 放松. It still bleeds red through all three. On 逃避, the shockwave —
// and a box round the lamp: 信号.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const cover = ramp(frame, c0 + BEAT, 14) + ramp(frame, c1 + BEAT, 14) + ramp(frame, c2 + BEAT, 14);
  const eat = frame >= c1 && frame < c2 + BEAT;
  const bite = eat ? 0.5 - 0.5 * Math.cos(((frame - c1) / 12) * 2 * Math.PI) : 0; // 1 = at the mouth
  const handL = eat ? { x: -70 + 64 * bite, y: 110 - 140 * bite } : { x: -30, y: 112 };
  const pose = { x: 960, floor: FLOOR, s: 1.35, sit: 1, look: -0.45, handR: { x: 34, y: 34 }, handL };
  const p = stickPose(pose);
  const b = overHead(p.head, p.r);
  const phone = p.arms[1].hand;
  const mins = Math.round(interpolate(frame, [0, c1], [3 * 60 + 12, 5 * 60 + 58], clamp));
  const dawn = ramp(frame, c1 - BEAT, 2 * BEAT);
  const hit = hits[0];
  const pulse = hit !== undefined && frame >= hit ? Math.exp(-(frame - hit) / 8) : 0;
  const box = hit !== undefined ? ramp(frame, hit + 4, 8) : 0;
  return (
    <ObsFrame duration={duration}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(40,60,110,${0.12 + 0.12 * dawn}) 0%, rgba(0,0,0,0) 60%)` }} />
      <Wash frame={frame} cover={cover} y={b.y} />
      {hit !== undefined && <GhostWord text="逃避" t={frame - hit} size={340} y={420} rgb={RED} />}
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.08]} focus={{ x: 960, y: 450 }} hits={[c0 + BEAT, c1 + BEAT, c2 + BEAT, ...hits]}>
        <Floor />
        <Spotlight k={0.3} width={700} />
        <Beams x={b.x} y={b.y} frame={frame} s={1.2} cover={cover} beams={0.8} />
        <div style={{ position: "absolute", right: 260, top: 170, fontFamily: fonts.mono, fontSize: 64, letterSpacing: 6, color: `rgba(${SCREEN},${0.5 + 0.3 * dawn})`, opacity: 1 - ramp(frame, c1 + BEAT, 10) }}>
          {String(Math.floor(mins / 60)).padStart(2, "0")}:{String(mins % 60).padStart(2, "0")}
        </div>
        {frame >= c1 - 4 && frame < c3 && <Bag x={760} y={760} opacity={ramp(frame, c1 - 4, 8) * (1 - ramp(frame, c3 - 8, 8))} rot={-8} />}
        <Stick {...pose} stool ink="226, 230, 238" rgb={SCREEN} glow={0.35} />
        <Phone x={phone.x} y={phone.y - 6} face={p.head} frame={frame} />
        <Beacon x={b.x} y={b.y} frame={frame} s={1.2} cover={cover} />
        {pulse > 0 && <div style={{ position: "absolute", left: b.x - 160, top: b.y - 200, width: 320, height: 320, borderRadius: 160, background: `radial-gradient(circle, rgba(${RED},${0.55 * pulse}) 0%, rgba(${RED},0) 70%)` }} />}
        <FocusBox x={b.x} y={b.y - 40} w={240} h={200} progress={box} label="信号" color={`rgb(${AMBER})`} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={SCREEN} opacity={0.1} />
      {[c0, c1, c2].map((c) => <Sfx key={c} name="whoosh" at={c + BEAT} volume={0.22} />)}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} name="step" at={c1 + 6 + i * 12} volume={0.1} />)}
      {hit !== undefined && <Sfx name="boom" at={hit} volume={0.5} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};

