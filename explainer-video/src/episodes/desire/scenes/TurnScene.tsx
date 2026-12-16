import React from "react";
import { useCurrentFrame, interpolate, random } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { FocusBox, Halo } from "../../../channels/backlit/parts";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Chain, Contract, Cuff, Floor, PAPER, Spotlight, Stick, WARM, stickPose } from "../contract";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
// the contracts round him; `keep` is the one he keeps, the rest are pushed
// away in this order, a beat and a half apart; three of them are chained to him
const PAPERS = [
  { x: 560, y: 360, chain: 0 },
  { x: 700, y: 200, chain: -1 },
  { x: 960, y: 170, chain: -1, keep: true },
  { x: 1220, y: 200, chain: 1 },
  { x: 1360, y: 360, chain: -1 },
  { x: 1500, y: 560, chain: 1 },
];
const ORDER = [0, 4, 1, 5, 3];
export const HOLD = { handL: { x: -34, y: 84 }, handR: { x: 34, y: 84 } };

// He stands now. Round him the contracts float, three of them chained to his
// wrists. On the beats he pushes them away one by one — each chain slackens
// and drops — until only one is left, and the spotlight turns warm. It comes
// down into his hands. Others drift past, faint; he sees them, smiles, and
// lets them go.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1] = cues;
  const hits = keyHits(lines, cues, duration);
  const pushAt = ORDER.map((_, j) => c0 + Math.round((1 + 1.5 * j) * BEAT));
  // the arm reaching out on each push
  let handL = { x: -26, y: 128 }, handR = { x: 26, y: 128 };
  ORDER.forEach((idx, j) => {
    const t = frame - pushAt[j];
    if (t < -6 || t > 10) return;
    const k = t < 0 ? 1 + t / 6 : 1 - t / 10;
    const pp = PAPERS[idx];
    const dir = { x: pp.x - 960, y: pp.y - 560 }, d = Math.hypot(dir.x, dir.y);
    const reach = { x: (dir.x / d) * 120, y: (dir.y / d) * 120 + 20 };
    if (pp.x < 960) handL = { x: handL.x + (reach.x - handL.x) * k, y: handL.y + (reach.y - handL.y) * k };
    else handR = { x: handR.x + (reach.x - handR.x) * k, y: handR.y + (reach.y - handR.y) * k };
  });
  const take = ramp(frame, c1, 2 * BEAT);
  handL = { x: handL.x + (HOLD.handL.x - handL.x) * take, y: handL.y + (HOLD.handL.y - handL.y) * take };
  handR = { x: handR.x + (HOLD.handR.x - handR.x) * take, y: handR.y + (HOLD.handR.y - handR.y) * take };
  const warm = interpolate(frame, [pushAt[0], pushAt[ORDER.length - 1] + BEAT], [0, 1], clamp);
  const smile = ramp(frame, c1 + 5 * BEAT, 10);
  const pose = { x: 960, s: 1.5, look: 0.1, handL, handR, smile };
  const p = stickPose(pose);
  const wrists = p.arms.map((a) => a.hand);
  const keepXY = { x: 960, y: 170 + (p.shoulder.y + 126 - 170) * take };
  const letGo = hits[1] !== undefined ? ramp(frame, hits[1], 12) : 0;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 520 }} hits={[...pushAt, ...hits]}>
        <Floor />
        <Spotlight k={0.6 + 0.4 * warm} warm={warm} width={460 + 300 * warm} />
        {warm > 0.5 && <Halo x={960} y={520} r={420} intensity={0.4 * warm} rgb={WARM} />}
        {/* ghosts of other contracts drifting past — seen, smiled at, let go */}
        {frame >= c1 &&
          Array.from({ length: 5 }, (_, i) => {
            const t = frame - c1 - i * 10;
            if (t < 0) return null;
            const x = (i % 2 ? 2100 : -180) + (i % 2 ? -1 : 1) * t * (5 + 2 * random(`g${i}`));
            const y = 260 + i * 110;
            return <Contract key={i} x={x} y={y} w={140} glow={0.2} dim={0.6} opacity={0.35 * (1 - letGo)} rot={(random(`gr${i}`) - 0.5) * 30} />;
          })}
        {PAPERS.map((pp, idx) => {
          const j = ORDER.indexOf(idx);
          const at = j >= 0 ? pushAt[j] : 1e9;
          const gone = ramp(frame, at, 14);
          const dir = { x: pp.x - 960, y: pp.y - 560 }, d = Math.hypot(dir.x, dir.y);
          const x = pp.keep ? keepXY.x : pp.x + (dir.x / d) * 900 * gone;
          const y = pp.keep ? keepXY.y : pp.y + (dir.y / d) * 900 * gone + Math.sin(frame / 15 + idx) * 8;
          const w = pp.chain >= 0 ? wrists[pp.chain] : null;
          const drop = ramp(frame, at, 16);
          return (
            <React.Fragment key={idx}>
              {w && drop < 1 && <Chain a={{ x: pp.x, y: pp.y + 90 }} b={w} c={{ x: (pp.x + w.x) / 2, y: Math.max(pp.y, w.y) + 80 }} drop={drop} seed={`t${idx}`} />}
              {w && <Cuff at={w} opacity={1 - drop} />}
              {gone < 1 && <Contract x={x} y={y} w={pp.keep ? (160 + 40 * warm) * (1 - take) + 110 * take : 150} glow={pp.keep ? 0.6 + 0.8 * warm : 0.4} dim={pp.keep ? 0 : 0.2} rot={(pp.keep ? 0 : (idx - 2.5) * 6) + gone * 140 * Math.sign(dir.x)} opacity={1 - gone} />}
            </React.Fragment>
          );
        })}
        <Stick {...pose} glow={0.5 + 0.4 * warm} rgb={warm > 0.5 ? WARM : "196, 214, 240"} />
        <FocusBox x={960} y={keepXY.y} w={260} h={300} progress={hits[0] !== undefined ? ramp(frame, hits[0], 10) * (1 - take) : 0} label="只签这一份" color={`rgb(${PAPER})`} />
      </Cam>
      <Bokeh frame={frame} n={7} rgb={WARM} opacity={0.15 + 0.25 * warm} />
      {pushAt.map((at, j) => (
        <React.Fragment key={j}>
          <Sfx name="whoosh" at={at - 2} volume={0.35} />
          {PAPERS[ORDER[j]].chain >= 0 && <Sfx name="shatter" at={at + 2} volume={0.25} />}
        </React.Fragment>
      ))}
      {hits[0] !== undefined && <Sfx name="glint" at={hits[0]} volume={0.4} />}
      <Sfx name="rise" at={c1} volume={0.2} />
      {hits[1] !== undefined && <Sfx name="glint" at={hits[1]} volume={0.35} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
