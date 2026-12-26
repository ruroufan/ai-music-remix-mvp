import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick } from "../../desire/contract";
import { Calendar, DayBlock, FaceGlow, GOLD, Phone, Readout, SCREEN } from "../screen";
import { HOLD, phoneAt } from "../hold";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FL = 820;
const PX = 1500, PY = 430, PW = 180; // the big phone
const COLS = 9, SIZE = 46, GAP = 8;

// The account: a desk calendar tears through a year of days; on 三小时 the
// readout says 每天 3 小时 and gold day-blocks start stacking up; on 四十五天
// the forty-fifth lands and the pile flashes (behind: 四十五天). On 免费喂给了
// 算法 the whole pile streams into a big glowing phone and is gone. Then he
// stands small, looking at it, and a gold line runs from his feet into the
// screen: wherever your attention goes, your life goes.
export const ConceptScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const full = hits[0] ?? cues[2] + BEAT;
  const feed = hits[1] ?? cues[3] + BEAT;
  const yearK = interpolate(frame, [0, full], [0, 1], { ...clamp, easing: (u) => u * u });
  const dayF = 364 * yearK;
  const n = Math.round(45 * interpolate(frame, [cues[1] + BEAT, full], [0, 1], clamp));
  const flash = frame >= full ? Math.exp(-(frame - full) / 6) : 0;
  const gulp = frame >= feed ? Math.exp(-(frame - feed - 20) / 10) * (frame > feed + 20 ? 1 : (frame - feed) / 20) : 0;
  const life = ramp(frame, cues[4] + BEAT, 30);
  const manK = ramp(frame, cues[4], 10);
  const MX = 620;
  const ph = phoneAt(MX, FL, 1);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[undefined, "算法"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 480 }} hits={[cues[1] + BEAT, ...hits]}>
        <Floor y={FL} />
        <Spotlight x={960} k={0.8} width={900} floor={FL} />
        <Calendar x={380} y={400} day={Math.floor(dayF)} flip={dayF % 1} k={1 - ramp(frame, cues[3], 10)} />
        <Readout x={960} y={250} title="每天" value="3 小时" k={ramp(frame, cues[1], 8) * (1 - ramp(frame, full - 4, 6))} />
        <Readout x={960} y={250} title="一年" value="45 天" k={ramp(frame, full, 4) * (1 - ramp(frame, feed, 8))} s={1 + 0.3 * flash} rgb={GOLD} />
        <Phone x={PX} y={PY} w={PW} glow={1 + 1.2 * gulp} scroll={frame * 6} />
        {/* the pile of days */}
        {Array.from({ length: 45 }, (_, i) => {
          if (i >= n) return null;
          const c = i % COLS, r = Math.floor(i / COLS);
          const x0 = 960 - ((COLS - 1) / 2) * (SIZE + GAP) + c * (SIZE + GAP), y0 = 700 - r * (SIZE + GAP);
          const u = ramp(frame, feed + i * 0.7, 16);
          if (u >= 1) return null;
          const x = x0 + (PX - x0) * u, y = y0 + (PY - y0) * u - 160 * Math.sin(Math.PI * u);
          return <DayBlock key={i} x={x} y={y} size={SIZE * (1 - 0.7 * u)} k={1} rot={u * 140} glow={0.5 + flash} />;
        })}
        {/* he stands small, looking at the screen; his life runs into it */}
        {manK > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: manK }}>
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              <path d={`M ${MX + 30} ${FL - 4} Q ${(MX + PX) / 2} ${FL + 10} ${PX} ${PY + PW}`} stroke={`rgba(${GOLD},0.9)`} strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - life} style={{ filter: `drop-shadow(0 0 10px rgba(${GOLD},0.9))` }} />
            </svg>
            <FaceGlow x={ph.head.x + 10} y={ph.head.y + 20} k={0.8} />
            <Stick x={MX} floor={FL} s={1} look={-0.6} gaze={0.6} handL={HOLD.l} handR={HOLD.r} ink="232, 236, 242" rgb={SCREEN} glow={0.4} />
            <Phone x={ph.x} y={ph.y} w={34} rot={-12} scroll={frame * 3} />
            <div style={{ position: "absolute", left: (MX + PX) / 2 + 40, top: FL - 190, fontSize: 64, fontWeight: 900, letterSpacing: 8, color: `rgba(${GOLD},${life})`, textShadow: `0 0 16px rgba(${GOLD},0.8)` }}>人生</div>
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.15} />
      {Array.from({ length: 8 }, (_, i) => <Sfx key={i} name="shutter" at={i * 8} volume={0.08} />)}
      <Sfx name="stamp" at={cues[1] + BEAT} volume={0.3} />
      {hits.map((h) => <Sfx key={h} name="boom" at={h} volume={0.4} />)}
      <Sfx name="whoosh" at={feed} volume={0.4} />
      <Sfx name="glint" at={cues[4] + BEAT} volume={0.35} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
