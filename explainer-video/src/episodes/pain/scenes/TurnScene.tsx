import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Halo } from "../../../channels/backlit/parts";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { AMBER, Beacon, Beams, Phone, Wash, lampRgb, overHead } from "../beacon";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
export const FRONT = { x: 1240, y: 430 }; // where the lamp hangs, in front of him

// He's on the stool again, phone in hand, the lamp smothered in cloth.
// He puts the phone down. He stands, reaches up and pulls the cloths off —
// one, two, three, flying — and the lamp rises off his head and hangs in
// front of him. He looks straight at it. On 你想告诉我什么？ it slows; the
// red, slowly, turns to a warm yellow.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const phoneK = 1 - ramp(frame, c0 + 3 * BEAT, 8);
  const stand = ramp(frame, c1 - BEAT, 10);
  const pull = interpolate(frame, [c1, c1 + 3 * BEAT], [0, 1], clamp);
  const cover = 3 * (1 - pull);
  const reach = Math.sin(Math.PI * Math.min(1, pull * 1.15));
  const lift = ramp(frame, c1 + 2 * BEAT, 2 * BEAT);
  const face = ramp(frame, c1 + 3 * BEAT, 10);
  const warm = interpolate(frame, [hits[0] ?? c2, c3 + 2 * BEAT], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const spin = 1 - 0.65 * warm;
  const handR = phoneK > 0.05 ? { x: 34, y: 34 + 80 * (1 - phoneK) } : { x: 26 + 10 * reach, y: 128 - 280 * reach };
  const pose = { x: 880, floor: FLOOR, s: 1.35, sit: 1 - stand, look: -0.4 + 0.75 * face, handR, gaze: face, smile: 0.4 * warm };
  const p = stickPose(pose);
  const head = overHead(p.head, p.r);
  const b = { x: head.x + (FRONT.x - head.x) * lift, y: head.y + (FRONT.y - head.y) * lift };
  const phone = p.arms[1].hand;
  const s = 1.2 + 0.4 * lift;
  return (
    <ObsFrame duration={duration}>
      <Wash frame={frame} cover={cover} warm={warm} spin={spin} x={b.x} y={b.y} />
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 1060, y: 460 }} hits={[c1, c1 + BEAT, c1 + 2 * BEAT, ...hits]}>
        <Floor />
        <Spotlight x={880} k={0.3 + 0.4 * warm} warm={warm} width={700} />
        <Halo x={b.x} y={b.y - 30} r={300} intensity={0.35 * warm} rgb={AMBER} />
        <Beams x={b.x} y={b.y} frame={frame} s={s} cover={cover} warm={warm} spin={spin} beams={1 - 0.4 * warm} />
        <Stick {...pose} stool ink="232, 236, 242" rgb={lampRgb(warm)} glow={0.35 + 0.3 * warm} />
        {phoneK > 0.02 && <div style={{ opacity: phoneK }}><Phone x={phone.x} y={phone.y - 6} face={p.head} frame={frame} k={phoneK} /></div>}
        <Beacon x={b.x} y={b.y} frame={frame} s={s} cover={cover} warm={warm} spin={spin} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={lampRgb(warm)} opacity={0.12 + 0.2 * warm} />
      <Sfx name="shutter" at={c0 + 3 * BEAT} volume={0.3} />
      {[0, 1, 2].map((i) => <Sfx key={i} name="whoosh" at={c1 + i * BEAT} volume={0.28} />)}
      <Sfx name="rise" at={c1 + 2 * BEAT} volume={0.25} />
      {hits[0] !== undefined && <Sfx name="glint" at={hits[0]} volume={0.4} />}
      {hits[1] !== undefined && <Sfx name="glint" at={hits[1]} volume={0.35} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
