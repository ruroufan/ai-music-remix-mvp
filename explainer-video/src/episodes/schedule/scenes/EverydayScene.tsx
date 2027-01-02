import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { BigClock } from "../../leverage/lever";
import { Phone } from "../../pain/beacon";
import { Papers } from "../../direction/road";
import { DIM, GOLD, Msg, PAPER } from "../calendar";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FL = 800;
const OTHERS = ["老板", "客户", "群聊", "同事", "甲方", "朋友", "家人", "领导"];

// A whole day in one shot. Overhead a clock's hands race. Morning: message
// bubbles shove him along; day: a pile of papers in his arms; night: he
// slumps, face lit by a phone. On 没了 the clock stops dead and the stage
// goes grey; on 全给了别人 his hours fly off as gold chips to other names.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const gone = hits[0] ?? cues[3] + BEAT;
  const give = hits[1] ?? cues[5] + BEAT;
  const phase = frame < c1 ? 0 : frame < c2 ? 1 : 2;
  const live = frame < gone;
  // he's shoved rightwards through the day, step by step
  const x = interpolate(frame, [0, gone], [560, 1240], clamp);
  const stride = live && phase < 2 ? frame / 4 : 0;
  const s = 1.15;
  const papersK = phase === 1 ? ramp(frame, c1, 6) : 0;
  const phoneK = phase === 2 && live ? ramp(frame, c2, 6) : frame >= gone ? 0.3 : 0;
  const handL = phase === 1 ? { x: 40, y: 60 } : phase === 2 ? { x: 30, y: 40 } : undefined;
  const handR = phase === 1 ? { x: 60, y: 60 } : undefined;
  const pose = stickPose({ x, floor: FL, s, handL, handR, look: phase === 2 ? -0.6 : 0 });
  const grey = ramp(frame, gone, 10);
  const chips = frame >= give ? frame - give : -1;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 520 }} hits={[c1, c2, ...hits]}>
        <Floor y={FL} />
        <Spotlight x={x} k={1 - 0.5 * grey} width={600} floor={FL} warm={phase === 0 ? 0.5 : 0} />
        <BigClock x={960} y={210} r={130} t={live ? frame / 14 : gone / 14} opacity={0.85 - 0.4 * grey} />
        <div style={{ position: "absolute", left: 1120, top: 150, fontFamily: fonts.mono, fontSize: 34, letterSpacing: 6, color: `rgb(${live ? GOLD : DIM})` }}>{["07:00", "14:00", "23:30"][phase]}</div>
        {/* morning: bubbles pressing in from the left */}
        {phase === 0 &&
          ["在吗？", "收到请回复", "急！", "方案呢"].map((m, i) => {
            const k = ramp(frame, 8 + i * 10, 6);
            return <Msg key={m} x={x - 260 + i * 40 - 20 * Math.sin(frame / 5 + i)} y={470 - i * 70} text={m} k={k} rgb={i % 2 ? PAPER : "200, 225, 255"} tail="right" />;
          })}
        {phase === 1 && <Papers x={(pose.arms[0].hand.x + pose.arms[1].hand.x) / 2} y={pose.arms[0].hand.y - 4} n={9} opacity={papersK} rot={3 * Math.sin(frame / 4)} />}
        {phase === 2 && <Phone x={pose.arms[0].hand.x} y={pose.arms[0].hand.y - 30} k={phoneK} face={pose.head} frame={frame} />}
        <div style={{ position: "absolute", inset: 0, filter: `grayscale(${grey})`, opacity: 1 - 0.3 * grey }}>
          <Stick x={x} floor={FL} s={s} stride={stride} run={stride ? 0.35 : 0} look={phase === 2 ? -0.6 : 0} sit={phase === 2 ? 0.0 : 0} handL={handL} handR={handR} ink="232, 236, 242" glow={0.35} />
        </div>
        {chips >= 0 &&
          OTHERS.map((n, i) => {
            const a = -Math.PI * (0.1 + 0.8 * (i / (OTHERS.length - 1)));
            const u = Math.min(1, chips / 22);
            const e = ease(u);
            const tx = x + Math.cos(a) * 640 * e, ty = 480 + Math.sin(a) * 360 * e;
            return (
              <div key={i} style={{ position: "absolute", left: tx, top: ty, transform: "translate(-50%,-50%)", padding: "6px 14px", borderRadius: 8, background: `rgba(${GOLD},0.2)`, border: `2px solid rgb(${GOLD})`, boxShadow: `0 0 18px rgba(${GOLD},0.6)`, fontSize: 28, fontWeight: 800, color: `rgb(${GOLD})`, opacity: Math.min(1, chips / 4) }}>{n}</div>
            );
          })}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={GOLD} opacity={0.12} />
      {Array.from({ length: 4 }, (_, i) => <Sfx key={i} name="glint" at={8 + i * 10} volume={0.12} />)}
      <Sfx name="whoosh" at={c1} volume={0.3} />
      <Sfx name="whoosh" at={c2} volume={0.3} />
      <Sfx name="stamp" at={gone} volume={0.45} />
      <Sfx name="shatter" at={give} volume={0.35} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
