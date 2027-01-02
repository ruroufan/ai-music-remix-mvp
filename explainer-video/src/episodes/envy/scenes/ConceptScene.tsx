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
import { Bill, DIM, GOLD, RED, STAGE, Stage } from "../stage";

const FL = 840;
const SX = 560, SY = 560; // the stage
const BX = 1360; // the bill

// The bill. On 只看结果 the stage blazes on the left; on 不看账单 a huge
// receipt drops on its strings from the dark above (behind: 账单). Its rows
// light up with the copy: 三年放纵餐 · 0 顿, 两年没收入 · 0 元; on 台上的
// 光 the stage burns brighter — and on 台下摔的跤 the last row lights red,
// and under the stage, in its shadow, a figure lies where it fell.
export const ConceptScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const drop = hits[0] ?? cues[1] + BEAT;
  const fallen = hits[1] ?? cues[4] + 2 * BEAT;
  const by = interpolate(frame, [drop - 8, drop], [-700, 90], { ...clamp, easing: (u) => u * u });
  const bounce = frame >= drop ? 14 * Math.exp(-(frame - drop) / 6) * Math.cos((frame - drop) / 2) : 0;
  const swing = frame >= drop ? 3 * Math.exp(-(frame - drop) / 20) * Math.sin((frame - drop) / 5) : 0;
  const glare = 1 + 0.8 * ramp(frame, cues[4], 12) + 0.6 * pulse(frame, drop, 6);
  const rows = [
    { label: "三年放纵餐", value: "0 顿", k: ramp(frame, cues[2] + BEAT, 8) },
    { label: "两年没收入", value: "0 元", k: ramp(frame, cues[3] + BEAT, 8) },
    { label: "台下摔的跤", value: "数不清", k: ramp(frame, fallen, 6), red: true },
  ];
  const fk = ramp(frame, fallen, 8);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["账单", "台下"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 480 }} hits={[drop, cues[2] + BEAT, cues[3] + BEAT, fallen]}>
        <Floor y={FL} />
        <Stage x={SX} y={SY} w={520} k={ramp(frame, 0, 10)} glare={glare} s={0.75} />
        {/* under the stage: the one who fell */}
        {fk > 0 && (
          <>
            <div style={{ position: "absolute", left: SX - 330, top: FL - 70, width: 660, height: 120, borderRadius: "50%", background: `radial-gradient(rgba(${RED},${0.22 * fk}), rgba(${RED},0) 70%)` }} />
            <div style={{ position: "absolute", inset: 0, opacity: fk, transformOrigin: `${SX - 120}px ${FL}px`, transform: "rotate(-84deg)" }}>
              <Stick x={SX - 120} floor={FL} s={0.75} sit={0.3} look={-0.6} handL={{ x: -40, y: 40 }} handR={{ x: 50, y: 30 }} ink="200, 204, 214" rgb={RED} glow={0.6} />
            </div>
          </>
        )}
        {/* the strings and the bill */}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <line x1={BX - 200} y1={0} x2={BX - 200 + swing * 4} y2={by + bounce} stroke={`rgba(${DIM},0.8)`} strokeWidth={3} />
          <line x1={BX + 200} y1={0} x2={BX + 200 + swing * 4} y2={by + bounce} stroke={`rgba(${DIM},0.8)`} strokeWidth={3} />
        </svg>
        <Bill x={BX + swing * 4} y={by + bounce} w={560} rows={rows} rot={swing} k={frame >= drop - 8 ? 1 : 0} />
        <div style={{ position: "absolute", left: SX - 160, top: 180, width: 320, textAlign: "center", fontSize: 40, fontWeight: 900, letterSpacing: 10, color: `rgb(${GOLD})`, textShadow: `0 0 20px rgba(${STAGE},0.8)`, opacity: ramp(frame, cues[1], 8) }}>结果</div>
      </Cam>
      <Bokeh frame={frame} n={6} rgb={STAGE} opacity={0.18} />
      <Sfx name="whoosh" at={drop - 8} volume={0.35} />
      <Sfx name="boom" at={drop} volume={0.5} />
      <Sfx name="stamp" at={cues[2] + BEAT} volume={0.35} />
      <Sfx name="stamp" at={cues[3] + BEAT} volume={0.35} />
      <Sfx name="shatter" at={fallen} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
