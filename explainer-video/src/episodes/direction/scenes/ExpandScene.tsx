import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { BASE, Beacon, DIM, MapSheet, Papers, Roads, SpeedLines, WARM, loopPoint } from "../road";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const SHADOW = "84, 90, 104";

// 0 · he holds a stack of papers — and pushes it across to a shadow beside
//     him. What he keeps: a tag that says 判断.
// 1 · the shadow gets to work: the stack goes down, sheet by sheet.
// 2 · he stands at the fork with the map open; on each beat the camera
//     kicks and the route on the map flashes.
// 3–4 · cut: the grey copy of him, sprinting the loop, lap after lap; on
//     隐蔽的浪费 the loop's whole length shows — worn, going nowhere.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const SX = 560;
  const push = ramp(frame, c0 + BEAT, 10);
  const keep = hits[0] !== undefined ? ramp(frame, hits[0], 6) : 0;
  const work = frame >= c1 ? Math.floor((frame - c1) / 10) : 0;
  const fork = ramp(frame, c2 - 4, 10) * (1 - ramp(frame, c3, 6));
  const mapOpen = ramp(frame, c2 + 4, 10);
  const loopOn = frame >= c3;
  const beatsAtFork = Array.from({ length: Math.max(0, Math.floor((c3 - c2) / BEAT)) }, (_, i) => c2 + (i + 1) * BEAT);
  const onBeat = beatsAtFork.reduce((m, b) => (frame >= b ? Math.exp(-(frame - b) / 4) : m), 0);
  const me = { x: BASE.x + 60, floor: BASE.y, s: 1.3 };
  const reachOut = push * (1 - ramp(frame, c0 + 3 * BEAT, 10));
  const handL = fork > 0.5 ? { x: -30, y: 40 } : { x: -40 - 70 * reachOut, y: 60 - 10 * reachOut };
  const handR = fork > 0.5 ? { x: 30, y: 40 } : { x: -10 - 40 * reachOut, y: 66 };
  const mp = stickPose({ ...me, handL, handR });
  const papersX = mp.arms[0].hand.x + (SX + 90 - mp.arms[0].hand.x) * push;
  const lap = loopOn ? ((frame - c3) / 30) % 1 : 0;
  const lp = loopPoint(lap);
  const waste = hits[2] !== undefined ? ramp(frame, hits[2], 8) : 0;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 900, y: 560 }} hits={[c0 + BEAT, c3, ...beatsAtFork, ...hits]}>
        <Floor />
        {!loopOn && (
          <>
            <div style={{ opacity: fork }}>
              <Beacon k={0.5} frame={frame} />
              <Roads straight={1} loop={1} warm={0.3 + 0.5 * onBeat} loopDim={0.3} />
            </div>
            <Spotlight x={me.x} k={0.5} width={700} />
            <div style={{ opacity: 1 - fork }}>
              <Spotlight x={SX} k={0.2} width={420} />
              <Stick x={SX} floor={BASE.y} s={1.2} sit={work > 0 ? 0.25 : 0} look={-0.3} handR={{ x: 50, y: 80 - (work % 2) * 14 }} handL={{ x: 40, y: 90 }} ink={SHADOW} rgb={SHADOW} glow={0.1} opacity={0.8} />
              <Papers x={papersX} y={mp.arms[0].hand.y + 10 + (BASE.y - 120 - mp.arms[0].hand.y) * push} n={Math.max(1, 7 - work)} />
              {work > 0 && <Papers x={SX - 120} y={BASE.y - 30} n={Math.min(7, work)} rot={4} />}
              {keep > 0 && (
                <div style={{ position: "absolute", left: mp.head.x + 70, top: mp.head.y - 40, opacity: keep, transform: `scale(${1 + 0.3 * Math.exp(-(frame - (hits[0] ?? 0)) / 6)})`, padding: "6px 18px", border: `3px solid rgb(${WARM})`, borderRadius: 10, background: "rgba(10,12,16,0.85)", fontSize: 40, fontWeight: 900, letterSpacing: 8, color: `rgb(${WARM})`, boxShadow: `0 0 24px rgba(${WARM},0.5)` }}>判断</div>
              )}
              {work > 0 && <div style={{ position: "absolute", left: SX - 70, top: 400, fontSize: 36, fontWeight: 800, letterSpacing: 6, color: `rgb(${SHADOW})` }}>干活</div>}
            </div>
            <Stick {...me} handL={handL} handR={handR} look={fork > 0.5 ? -0.35 : 0} ink="240, 232, 216" rgb={WARM} glow={0.45} />
            <MapSheet x={mp.shoulder.x} y={mp.shoulder.y + 50} open={mapOpen} s={1 + 0.06 * onBeat} frame={frame} glow={0.3 + 0.7 * onBeat + (hits[1] !== undefined ? ramp(frame, hits[1], 6) : 0)} />
          </>
        )}
        {loopOn && (
          <>
            <Beacon k={0.4} frame={frame} />
            <Roads straight={0.4} loop={1} warm={0.2} loopDim={0} />
            <SpeedLines frame={frame} k={0.7 * (1 - waste)} y0={480} y1={860} />
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 28 }, (_, i) => {
                const p = loopPoint(i / 28);
                return <ellipse key={i} cx={p.x} cy={p.y} rx={8} ry={4} fill={`rgba(${DIM},${0.2 + 0.5 * waste})`} />;
              })}
            </svg>
            <Stick x={lp.x} floor={lp.y} s={0.75 + 0.5 * ((lp.y - 560) / 300)} stride={frame / 2} run={1} ink={DIM} rgb={DIM} glow={0.2} opacity={1 - 0.5 * waste} />
            <div style={{ position: "absolute", left: 300, top: 470, fontFamily: fonts.mono, fontSize: 30, letterSpacing: 4, color: `rgb(${DIM})` }}>LAP ×{40 + Math.floor((frame - c3) / 30)}</div>
          </>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={WARM} opacity={0.15} />
      <Sfx name="whoosh" at={c0 + BEAT} volume={0.3} />
      {hits[0] !== undefined && <Sfx name="stamp" at={hits[0]} volume={0.45} />}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} name="shutter" at={c1 + 10 + i * 10} volume={0.08} />)}
      <Sfx name="shutter" at={c2 + 4} volume={0.3} />
      {beatsAtFork.map((b) => <Sfx key={b} name="step" at={b} volume={0.18} />)}
      {hits[1] !== undefined && <Sfx name="glint" at={hits[1]} volume={0.4} />}
      <Sfx name="whoosh" at={c3} volume={0.3} />
      {hits[2] !== undefined && <Sfx name="boom" at={hits[2]} volume={0.45} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
