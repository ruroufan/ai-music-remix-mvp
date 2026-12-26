import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, Icon, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Phone } from "../../pain/beacon";
import { Coin, Curve, DIM, GOLD, PublishButton, Rays } from "../lever";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const ME = { x: 520, floor: FLOOR, s: 1.25 };
const BTN = { x: 800, y: 560 };

// 0 · he stands alone; behind him the outlines of the staff he can't hire,
//     fading out.
// 1 · in his hand, a phone lights up: 手机和账号.
// 2 · a big 发布 button; he presses it — a beam of light shoots out.
// 3 · on every beat the beam splits: 2, 4, 8 … hundreds, out into the dark;
//     at their ends, the moon (有人看) and a plane (有人买), coins.
// 4–5 · a curve climbs out of it, slow then steep — on 复利, it soars.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, , c2, c3, c4] = cues;
  const hits = keyHits(lines, cues, duration);
  const phone = hits[0] !== undefined ? ramp(frame, hits[0], 6) : 0;
  const btn = ramp(frame, c2 - 4, 8);
  const pressAt = c2 + BEAT;
  const press = frame >= pressAt ? Math.exp(-(frame - pressAt) / 5) : 0;
  const reach = ramp(frame, c2, 8) * (1 - ramp(frame, pressAt + 6, 8));
  const handR = { x: 26 + (BTN.x - 60 - ME.x - 26) / ME.s * reach, y: 128 - 70 * reach };
  const handL = phone > 0 ? { x: 30, y: 30 } : undefined;
  const p = stickPose({ ...ME, handL, handR });
  const shot = ramp(frame, pressAt, 10);
  const splits = frame >= c3 ? Math.min(8, 1 + Math.floor((frame - c3) / BEAT)) : 0;
  const n = frame < pressAt ? 0 : Math.pow(2, splits);
  const ends = ramp(frame, c3 + 2 * BEAT, 8);
  const curve = interpolate(frame, [c4, (hits[1] ?? c4 + 4 * BEAT) + 4], [0, 1], { ...clamp, easing: (t) => t * t });
  const curveOn = ramp(frame, c4 - 4, 8);
  const rayFade = 1 - 0.6 * curveOn;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 900, y: 520 }} hits={[pressAt, ...Array.from({ length: 7 }, (_, i) => c3 + (i + 1) * BEAT).filter((b) => b < c4), ...hits]}>
        <Floor />
        <Spotlight x={ME.x} k={0.55} width={640} />
        {[-1, 1, 2].map((d, i) => (
          <div key={i} style={{ opacity: 0.35 * (1 - ramp(frame, BEAT, 2 * BEAT)) }}>
            <Stick x={ME.x + d * 170 - 60} floor={FLOOR} s={1.05} ink={DIM} rgb={DIM} glow={0} opacity={0.6} />
          </div>
        ))}
        {n > 0 && <Rays x={BTN.x + 90} y={BTN.y} n={n} reach={shot} frame={frame} opacity={rayFade} />}
        {ends > 0 && (
          <div style={{ opacity: ends * rayFade }}>
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <path d="M1620 170 A60 60 0 1 0 1680 270 A48 48 0 1 1 1620 170 Z" fill={`rgba(${GOLD},0.85)`} style={{ filter: `drop-shadow(0 0 16px rgba(${GOLD},0.8))` }} />
            </svg>
            <div style={{ position: "absolute", left: 1530, top: 300, fontSize: 32, fontWeight: 800, color: `rgb(${GOLD})` }}>有人看</div>
            <Icon kind="plane" x={1640} y={800} size={130} rgb={GOLD} rot={-14} />
            <div style={{ position: "absolute", left: 1560, top: 860, fontSize: 32, fontWeight: 800, color: `rgb(${GOLD})` }}>有人买</div>
            {Array.from({ length: 6 }, (_, i) => <Coin key={i} x={1300 + ((i * 131) % 420)} y={430 + ((i * 89) % 260) - 20 * Math.sin(frame / 8 + i)} r={16} spin={frame / 6 + i} opacity={0.9} />)}
          </div>
        )}
        {curveOn > 0 && (
          <div style={{ opacity: curveOn }}>
            <Curve x={1060} y={780} w={640} h={560} k={curve} />
            <div style={{ position: "absolute", left: 1060, top: 800, fontFamily: fonts.mono, fontSize: 20, letterSpacing: 6, color: "rgba(200,206,220,0.6)" }}>TIME →</div>
          </div>
        )}
        {btn > 0 && <div style={{ opacity: btn * (1 - curveOn) }}><PublishButton x={BTN.x} y={BTN.y} press={press} glow={shot} /></div>}
        <Stick {...ME} handL={handL} handR={handR} look={reach > 0.3 ? -0.2 : 0.05} ink="240, 232, 216" rgb={GOLD} glow={0.35 + 0.3 * shot} />
        {phone > 0 && <div style={{ opacity: phone }}><Phone x={p.arms[0].hand.x} y={p.arms[0].hand.y - 8} frame={frame} k={phone} /></div>}
        {phone > 0 && <div style={{ position: "absolute", left: p.head.x - 160, top: p.head.y - 120, opacity: phone * (1 - btn), padding: "4px 14px", border: `2px solid rgb(${GOLD})`, borderRadius: 10, fontFamily: fonts.mono, fontSize: 26, color: `rgb(${GOLD})` }}>@ 你的账号</div>}
      </Cam>
      <Bokeh frame={frame} n={7} rgb={GOLD} opacity={0.15 + 0.15 * shot} />
      {hits[0] !== undefined && <Sfx name="glint" at={hits[0]} volume={0.4} />}
      <Sfx name="stamp" at={pressAt} volume={0.45} />
      <Sfx name="whoosh" at={pressAt} volume={0.3} />
      {Array.from({ length: 7 }, (_, i) => c3 + (i + 1) * BEAT).filter((b) => b < c4).map((b) => <Sfx key={b} name="shutter" at={b} volume={0.14} />)}
      <Sfx name="rise" at={c4} volume={0.25} />
      {hits[1] !== undefined && <Sfx name="boom" at={hits[1]} volume={0.5} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
