import React from "react";
import { useCurrentFrame, interpolate, random } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, GhostWord, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const pulse = (frame: number, at: number, tau = 5) => (frame >= at ? Math.exp(-(frame - at) / tau) : 0);
void random; void stickPose; void FLOOR; void GhostWord; void pulse; void Spotlight; void ramp; void Stick; void Floor;
import { Bar, Bill, DIM, GOLD, RED, STAGE, Stage, WARM } from "../stage";
import { HOLD, phoneAt } from "../../attention/hold";

const X = 1080, FL = 840, S = 1.2;
const ROWS = [
  { label: "三年放纵餐", value: "0 顿", k: 1 },
  { label: "两年没收入", value: "0 元", k: 1 },
  { label: "台下摔的跤", value: "数不清", k: 1, red: true },
];

// He stands slumped, the bill in his hands, someone else's stage glaring
// behind him. On 别人过得好 two columns rise beside him: 别人的结果, tall
// and gold — 我的过程, short. On 惩罚自己的过程 a red slash cuts across his
// own. On 把账单看全了 he reads the bill to the end, folds it, and puts it
// in his pocket; the columns fade. On 变成行动 the spotlight turns warm, he
// straightens and looks up, and the stage's glare softens — and on 自己就
// 散了 what's left of it drifts away as dust.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const slash = hits[0] ?? cues[2] + BEAT;
  const act = hits[1] ?? cues[4] + BEAT;
  const bars = ramp(frame, cues[1], 14) * (1 - ramp(frame, cues[3], 14));
  const fold = ramp(frame, cues[3] + BEAT, 14);
  const pocket = ramp(frame, cues[3] + 2 * BEAT, 10);
  const warm = ramp(frame, act, 30);
  const sit = 0.2 * (1 - warm);
  const look = -0.6 + (pocket > 0 ? 0.3 : 0) + 0.7 * warm;
  const jolt = 14 * pulse(frame, slash, 5);
  const hands = pocket < 1 ? HOLD : { l: { x: -16, y: 120 }, r: { x: 24, y: 120 } };
  const ph = phoneAt(X, FL, S, sit);
  const pose = stickPose({ x: X, floor: FL, s: S, sit, look, handL: hands.l, handR: hands.r });
  const bx = ph.x + (pose.hip.x + 30 - ph.x) * pocket, byy = ph.y - 70 + (pose.hip.y - 10 - (ph.y - 70)) * pocket;
  const dust = ramp(frame, cues[4] + 3 * BEAT, 40);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["惩罚", "行动"]} />
      <Cam frame={frame} duration={duration} push={[1.04, 1]} focus={{ x: 960, y: 480 }} hits={[slash, cues[3] + 2 * BEAT, act]}>
        <Floor y={FL} />
        <Stage x={430} y={520} w={420} k={1 - 0.5 * dust} glare={(1.3 + 0.5 * ramp(frame, cues[1], 12)) * (1 - 0.65 * warm)} s={0.6} />
        {/* the stage's glare blowing away as dust */}
        {dust > 0 &&
          Array.from({ length: 30 }, (_, i) => {
            const a = random(`da${i}`) * Math.PI * 2, r = 60 + random(`dr${i}`) * 260;
            return <div key={i} style={{ position: "absolute", left: 430 + Math.cos(a) * r * dust + 200 * dust * random(`dx${i}`), top: 380 + Math.sin(a) * r * 0.6 * dust - 220 * dust, width: 6, height: 6, borderRadius: 3, background: `rgba(${STAGE},${0.9 * (1 - dust)})`, boxShadow: `0 0 10px rgba(${STAGE},0.8)` }} />;
          })}
        <Spotlight x={X} k={0.85} warm={warm} width={520} floor={FL} />
        {/* the two columns */}
        <Bar x={720} floor={FL} h={420 * bars} label="别人的结果" rgb={GOLD} k={bars} w={100} />
        <Bar x={880} floor={FL} h={130 * bars} label="我的过程" rgb="170, 180, 196" k={bars} w={100} />
        {frame >= slash && bars > 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: bars }}>
            <line x1={820} y1={FL - 160} x2={820 + 120 * ramp(frame, slash, 4)} y2={FL - 160 + 150 * ramp(frame, slash, 4)} stroke={`rgb(${RED})`} strokeWidth={14} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 12px rgba(${RED},0.9))` }} />
          </svg>
        )}
        <div style={{ position: "absolute", left: 0, top: 0, opacity: frame >= slash && bars > 0 ? bars : 0, transform: `translate(${880 - 44}px, ${FL - 330}px)`, fontSize: 40, fontWeight: 900, color: `rgb(${RED})`, textShadow: `0 0 16px rgba(${RED},0.8)` }}>惩罚</div>
        <div style={{ position: "absolute", left: X - 220, top: FL - 420 * S, width: 440, height: 440, borderRadius: "50%", background: `radial-gradient(rgba(${WARM},${0.3 * warm}), rgba(${WARM},0) 70%)` }} />
        <Stick x={X} floor={FL + jolt * 0.3} s={S} sit={sit} look={look} gaze={-0.3 * (1 - warm)} handL={hands.l} handR={hands.r} smile={0.5 * warm} ink={warm > 0.5 ? "255, 230, 196" : "232, 236, 242"} rgb={warm > 0.5 ? GOLD : DIM} glow={0.4 + 0.3 * warm} />
        {/* the bill: read, folded, pocketed */}
        {pocket < 1 && (
          <div style={{ position: "absolute", left: bx, top: byy, transform: `translate(-50%, 0) scale(${1 - 0.6 * fold}, ${1 - 0.85 * fold})`, transformOrigin: "50% 0" }}>
            <Bill x={0} y={0} w={560} rows={ROWS} s={0.34} />
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={warm > 0.5 ? GOLD : STAGE} opacity={0.15 + 0.1 * warm} />
      <Sfx name="rise" at={cues[1]} volume={0.25} />
      <Sfx name="stamp" at={slash} volume={0.5} />
      <Sfx name="shutter" at={cues[3] + BEAT} volume={0.35} />
      <Sfx name="step" at={cues[3] + 2 * BEAT} volume={0.3} />
      <Sfx name="boom" at={act} volume={0.45} />
      <Sfx name="whoosh" at={cues[4] + 3 * BEAT} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
