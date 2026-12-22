import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick } from "../../desire/contract";
import { DIM, Dust, EMBER, FIRE, Fireball, GOLD, PAPER } from "../fire";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FL = 820, S = 1.1;
const HEAD = FL - 309 * S;
const CAL = { x: 1320, y: 170, w: 300, h: 330 };
const BIG = [
  { text: "那句话", x: 1000, y: 300 },
  { text: "翻旧账", x: 880, y: 450 },
  { text: "被加塞", x: 1100, y: 560 },
];

// A tear-off calendar: 2026 · 12. On 一年后还重要吗 its pages flip and flip
// — a whole year — to 2027 · 12. The things that made him blow up stand
// there huge (那句话 · 翻旧账 · 被加塞); on 想不起来 they crumble to dust and
// blow away. Then 压抑: a lid jammed down on the fire, crossed out; 出口:
// a lit doorway opens and the smoke drifts out through it; 距离: he steps
// back, and a measured gap opens between him and the fire.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2, , c4, c5, c6] = cues;
  const hits = keyHits(lines, cues, duration);
  const flip = hits[0] ?? c1 + BEAT;
  const forget = hits[1] ?? cues[3] + BEAT;
  const door = hits[2] ?? c5 + BEAT;
  const gap = hits[3] ?? c6 + BEAT;
  const pages = Math.floor(interpolate(frame, [flip, flip + 36], [0, 12], clamp));
  const month = ((12 + pages - 1) % 12) + 1;
  const year = pages >= 1 ? 2027 : 2026;
  const flipping = frame >= flip && frame < flip + 36;
  const bigK = ramp(frame, c2, 8);
  const dust = interpolate(frame, [forget, forget + 40], [0, 1], clamp);
  const box = ramp(frame, c4, 6) * (1 - ramp(frame, c5, 8));
  const cross = ramp(frame, c4 + BEAT * 2, 6);
  const doorK = ramp(frame, door, 10);
  const back = ramp(frame, gap - 6, 16);
  const X = 520 - 180 * back;
  const fx = 520 + 40 * back, fy = HEAD - 110 - 20 * back;
  const lid = box > 0 ? 4 * Math.sin(frame * 1.7) : 0;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 440 }} hits={[flip, ...hits]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.85} warm={0.8} width={520} floor={FL} />
        {/* the tear-off calendar */}
        <div style={{ position: "absolute", left: CAL.x, top: CAL.y, width: CAL.w, height: CAL.h, borderRadius: 12, background: "rgba(236,230,214,0.92)", boxShadow: `0 0 30px rgba(${PAPER},0.25)`, overflow: "hidden" }}>
          <div style={{ height: 70, background: `rgb(${FIRE})`, color: "rgb(255,240,226)", fontFamily: fonts.mono, fontSize: 40, letterSpacing: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>{year}</div>
          <div style={{ textAlign: "center", fontSize: 170, fontWeight: 900, lineHeight: "210px", color: "rgb(30,30,36)" }}>{month}</div>
          <div style={{ textAlign: "center", fontSize: 34, fontWeight: 800, color: "rgb(80,80,90)" }}>月</div>
        </div>
        {flipping && (
          <div style={{ position: "absolute", left: CAL.x, top: CAL.y + 70, width: CAL.w, height: CAL.h - 70, transformOrigin: "50% 0%", transform: `perspective(800px) rotateX(${(((frame - flip) % 3) / 3) * 160}deg)`, background: "rgba(220,214,200,0.95)", borderRadius: "0 0 12px 12px", opacity: 0.9 }} />
        )}
        {/* the big things, then dust */}
        {BIG.map((b, i) => (
          <React.Fragment key={b.text}>
            {dust < 0.15 && bigK > 0 && <div style={{ position: "absolute", left: b.x, top: b.y, transform: `translate(-50%,-50%) scale(${(0.7 + 0.3 * bigK) * (1 - dust * 4)})`, opacity: bigK, padding: "14px 30px", border: `4px solid rgb(${FIRE})`, borderRadius: 10, background: "rgba(40,12,10,0.9)", fontSize: 64, fontWeight: 900, color: `rgb(${EMBER})`, boxShadow: `0 0 30px rgba(${FIRE},0.5)`, whiteSpace: "nowrap" }}>{b.text}</div>}
            <Dust x={b.x} y={b.y} w={260} h={80} u={dust} seed={`d${i}`} rgb={i % 2 ? DIM : EMBER} />
          </React.Fragment>
        ))}
        {/* the exit */}
        {doorK > 0 && (
          <div style={{ position: "absolute", left: 760, top: 150, width: 150 * doorK, height: 250, border: `4px solid rgba(${GOLD},${doorK})`, borderRadius: "75px 75px 0 0", background: `rgba(${GOLD},${0.12 * doorK})`, boxShadow: `0 0 40px rgba(${GOLD},${0.6 * doorK})` }} />
        )}
        {doorK > 0 &&
          Array.from({ length: 5 }, (_, i) => {
            const u = ((frame - door) / 40 + i / 5) % 1;
            return <div key={i} style={{ position: "absolute", left: fx + (835 - fx) * u - 20, top: fy - 40 + (260 - fy + 40) * u - 20, width: 40 + 20 * u, height: 40 + 20 * u, borderRadius: "50%", background: `rgba(150,150,160,${0.45 * (1 - u) * doorK})`, filter: "blur(6px)" }} />;
          })}
        <Fireball x={fx} y={fy} r={40} frame={frame} seed="e" smoke={1} />
        {/* 压抑: a lid jammed on it, crossed out */}
        {box > 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: box }}>
            <rect x={fx - 60} y={fy - 50 + lid} width={120} height={100} fill="rgba(30,30,36,0.85)" stroke={`rgb(${DIM})`} strokeWidth={5} />
            <rect x={fx - 75} y={fy - 62 + lid} width={150} height={16} fill={`rgb(${DIM})`} />
            {cross > 0 && <path d={`M${fx - 90} ${fy - 80} L${fx - 90 + 180 * cross} ${fy - 80 + 160 * cross} M${fx + 90} ${fy - 80} L${fx + 90 - 180 * cross} ${fy - 80 + 160 * cross}`} stroke={`rgb(${FIRE})`} strokeWidth={12} strokeLinecap="round" />}
          </svg>
        )}
        {/* the distance */}
        {back > 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: back }}>
            <line x1={X + 40} y1={fy + 100} x2={fx - 40} y2={fy + 100} stroke={`rgb(${GOLD})`} strokeWidth={3} strokeDasharray="10 8" />
            <path d={`M${X + 52} ${fy + 90} L${X + 40} ${fy + 100} L${X + 52} ${fy + 110} M${fx - 52} ${fy + 90} L${fx - 40} ${fy + 100} L${fx - 52} ${fy + 110}`} stroke={`rgb(${GOLD})`} strokeWidth={3} fill="none" />
          </svg>
        )}
        <Stick x={X} floor={FL} s={S} look={0.2} gaze={frame < flip + 40 ? 1 : 0.4} handR={box > 0 ? { x: 60, y: -70 } : undefined} stride={back > 0 && back < 1 ? frame / 4 : 0} run={back > 0 && back < 1 ? 0.3 : 0} ink="240, 232, 222" rgb={EMBER} glow={0.35} smile={0.4 * back} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={EMBER} opacity={0.12} />
      <Sfx name="shutter" at={flip} volume={0.3} />
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} name="step" at={flip + i * 6} volume={0.12} />)}
      <Sfx name="stamp" at={c2} volume={0.3} />
      <Sfx name="shatter" at={forget} volume={0.35} />
      <Sfx name="stamp" at={c4} volume={0.3} />
      <Sfx name="glint" at={door} volume={0.4} />
      <Sfx name="whoosh" at={gap} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
