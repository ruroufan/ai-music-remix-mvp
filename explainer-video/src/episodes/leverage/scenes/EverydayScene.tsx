import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick } from "../../desire/contract";
import { BigClock, Coin, DIM, GOLD, Lever, Views } from "../lever";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const L = { x: 480, floor: 760 }, R = { x: 1440, floor: 760 };

// Left: he runs on the hand of a huge clock, going nowhere; beside him his
// pay ticks up — ¥ — and the moment he stops (停下来), it stops too, grey.
// Right: another one lies asleep, Zzz — and over him a view count keeps
// climbing and coins keep floating up. On 杠杆, a lit lever under his bed.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, , c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const stopAt = hits[0] ?? cues[1] + BEAT;
  const running = frame < stopAt;
  const pay = Math.round(interpolate(frame, [0, stopAt], [0, 1280], clamp));
  const right = ramp(frame, c2 - 4, 10);
  const views = frame < c2 ? 0 : 120 * Math.pow(1.045, frame - c2);
  const lever = hits[2] !== undefined ? ramp(frame, hits[2], 8) : 0;
  const zz = (frame % 40) / 40;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 520 }} hits={[stopAt, c2, ...hits]}>
        <Floor y={L.floor} />
        <Spotlight x={L.x} k={0.5} width={620} floor={L.floor} />
        <BigClock x={L.x} y={L.floor - 300} r={250} t={running ? frame / 90 : stopAt / 90} opacity={0.85} />
        <div style={{ position: "absolute", left: L.x - 230, top: L.floor - 14, width: 460, height: 10, borderRadius: 5, background: "rgba(220,226,236,0.7)" }} />
        <Stick x={L.x} floor={L.floor - 14} s={1.15} stride={running ? frame / 2.6 : 0} run={running ? 0.9 : 0} look={running ? -0.05 : -0.5} handL={running ? { x: -20 - 30 * Math.sin(frame / 2.6), y: 70 } : undefined} handR={running ? { x: 20 + 30 * Math.sin(frame / 2.6), y: 70 } : undefined} ink="232, 236, 242" glow={0.35} />
        <div style={{ position: "absolute", left: L.x - 200, top: 150, width: 400, textAlign: "center", fontFamily: fonts.mono, fontSize: 52, letterSpacing: 4, color: running ? `rgb(${GOLD})` : `rgb(${DIM})` }}>
          ¥ {pay.toLocaleString("en-US")}
          {!running && <span style={{ marginLeft: 18, fontSize: 32, padding: "2px 10px", border: `2px solid rgb(${DIM})`, borderRadius: 6 }}>STOP</span>}
        </div>
        {right > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: right }}>
            <div style={{ position: "absolute", left: 960, top: 120, width: 2, height: 700, background: "rgba(200,206,220,0.15)" }} />
            <Spotlight x={R.x} k={0.5} warm={0.6} width={620} floor={R.floor} />
            {lever > 0 && <Lever x={R.x} floor={R.floor + 6} len={560} tilt={0.06 * lever} rgb={GOLD} glow={lever} opacity={lever} />}
            {/* the bed */}
            <div style={{ position: "absolute", left: R.x - 210, top: R.floor - 110 - 10 * lever, width: 420, height: 46, borderRadius: 10, background: "rgba(60,64,80,0.95)", border: "3px solid rgba(200,206,220,0.5)" }} />
            <div style={{ position: "absolute", left: R.x - 200, top: R.floor - 140 - 10 * lever, width: 80, height: 34, borderRadius: 14, background: "rgba(220,226,236,0.85)" }} />
            <div style={{ position: "absolute", inset: 0, transformOrigin: `${R.x + 120}px ${R.floor - 110}px`, transform: `translateY(${-10 * lever}px) rotate(-90deg)` }}>
              <Stick x={R.x + 120} floor={R.floor - 110} s={1.0} look={0} ink="255, 226, 176" rgb={GOLD} glow={0.5} />
            </div>
            {[0, 1, 2].map((i) => {
              const u = (zz + i / 3) % 1;
              return <div key={i} style={{ position: "absolute", left: R.x - 140 + 60 * u, top: R.floor - 200 - 120 * u, opacity: 1 - u, fontSize: 30 + 20 * u, fontWeight: 900, color: "rgba(200,206,220,0.8)" }}>Z</div>;
            })}
            <Views x={R.x} y={260} n={views} s={1 + 0.2 * (hits[1] !== undefined && frame >= hits[1] ? Math.exp(-(frame - hits[1]) / 6) : 0)} />
            {frame >= c2 && Array.from({ length: 10 }, (_, i) => {
              const born = c2 + i * 9;
              const u = ((frame - born) % 90) / 90;
              if (frame < born) return null;
              return <Coin key={i} x={R.x - 220 + ((i * 97) % 440)} y={560 - 360 * u} r={18} opacity={Math.sin(Math.PI * u)} spin={frame / 6 + i} />;
            })}
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={GOLD} opacity={0.12} />
      {Array.from({ length: Math.floor(stopAt / 10) }, (_, i) => <Sfx key={i} name="step" at={i * 10} volume={0.08} />)}
      <Sfx name="stamp" at={stopAt} volume={0.45} />
      <Sfx name="whoosh" at={c2} volume={0.3} />
      {hits[1] !== undefined && <Sfx name="boom" at={hits[1]} volume={0.45} />}
      {hits[2] !== undefined && <Sfx name="glint" at={hits[2]} volume={0.45} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
