import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, GhostWord, Spotlight, Stick } from "../../desire/contract";
import { Blast, Fireball, Note, EMBER } from "../fire";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
export const SAME = "你怎么又这样";
const S = 1.1;
const headY = FLOOR - 309 * S;
const L = 620, R = 1300;

// Black, two spotlights, two people, each with a smoking fireball over the
// head. One slip of paper — the same sentence — drifts down and splits in
// two. The left one reads it and smiles: his fire shrinks and goes out.
// The right one reads it and on 爆炸 his fire blows up. Behind: 情绪.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const boom = hits[0] ?? c2 + BEAT;
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const show = ramp(frame, 6, 10);
  // the note: drifts down the middle, then splits
  const fall = interpolate(frame, [6, c1 - 4], [120, 260], clamp);
  const splitL = ramp(frame, c1 - 4, 22);
  const splitR = ramp(frame, c2 - 4, 22);
  const outL = ramp(frame, c1 + 18, 20);
  const grow = interpolate(frame, [c2 + 14, boom], [0, 1], clamp);
  const after = frame >= boom;
  const rL = 42 * (1 - outL);
  const rR = after ? 80 + 10 * Math.sin(frame / 3) : 42 + 50 * grow * grow;
  const shake = after ? 6 * Math.exp(-(frame - boom) / 10) * Math.sin(frame * 2.3) : grow * 3 * Math.sin(frame * 2.1);
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="情绪" t={t} size={420} y={400} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 480 }} hits={[BEAT, c1, ...hits]}>
        <Floor />
        <Spotlight x={L} k={show} width={520} warm={0.4 * outL} />
        <Spotlight x={R} k={show} width={520} warm={0.6 + 0.4 * grow} />
        {splitL < 1 && <Note x={960 + (L + 110 - 960) * splitL} y={fall + (headY - 150 - fall) * splitL} text={SAME} k={show * (1 - outL)} rot={-6 + 4 * Math.sin(frame / 9)} s={1 - 0.3 * splitL} />}
        {splitL >= 1 && <Note x={L + 110} y={headY - 150} text={SAME} k={1 - outL} rot={-4} s={0.7} />}
        <Note x={960 + (R - 110 - 960) * splitR} y={fall + (headY - 150 - fall) * splitR} text={SAME} k={frame < c1 - 4 ? 0 : 1} rot={6 - 4 * Math.sin(frame / 8)} s={1 - 0.3 * splitR} burn={ramp(frame, boom - 6, 6)} />
        <Fireball x={L} y={headY - 90} r={rL} frame={frame} k={show} seed="l" smoke={1 + outL} />
        <Fireball x={R + shake} y={headY - 90 - (after ? 20 : 0)} r={rR} frame={frame} k={show} seed="r" />
        <Blast x={R} y={headY - 100} frame={frame} at={boom} power={1.3} />
        <Stick x={L} floor={FLOOR} s={S} look={0.2} smile={outL} ink="232, 236, 242" glow={0.35} />
        <Stick x={R + shake} floor={FLOOR} s={S} look={-0.2} handL={after ? { x: -60, y: -40 } : undefined} handR={after ? { x: 60, y: -40 } : undefined} ink="255, 220, 200" rgb={EMBER} glow={0.4 + 0.5 * grow} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={EMBER} opacity={0.12} />
      <Sfx name="boom" at={BEAT} volume={0.35} />
      <Sfx name="whoosh" at={c1 - 4} volume={0.25} />
      <Sfx name="glint" at={c1 + 18} volume={0.25} />
      <Sfx name="rise" at={c2} volume={0.25} />
      <Sfx name="shatter" at={boom} volume={0.45} />
      <Sfx name="boom" at={boom} volume={0.5} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
