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
void random; void stickPose; void FLOOR; void GhostWord; void pulse; void Spotlight; void ramp; void Stick; void Floor; void interpolate;
import { Mote } from "../../alone/quiet";
import { DIM, GOLD, GOALS } from "../cards";

const X = 960, FL = 840, S = 1.1;
const KEEP = [1, 4, 8];

// Ten lights in an arc over his head, one per goal, all the same size. 少数
// 几件事: three of them flare. 切碎: a blade of light slices through and every
// light breaks into dim fragments, each with a little progress bar stuck near
// 10%. 少，不是认输: seven go out. 刀刃上: the three left swell into big, bright
// suns. Behind: 少数.
export const ConceptScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3, c4] = cues;
  const hits = keyHits(lines, cues, duration);
  const h1 = hits[0] ?? c1 + BEAT, h2 = hits[1] ?? duration - 2 * BEAT;
  const tG = frame >= h1 ? frame - h1 : -1;
  const chop = ramp(frame, c2 + BEAT, 6) * (1 - ramp(frame, c4, 12));
  const out = ramp(frame, c4, 14);
  const grow = ramp(frame, h2, 14);
  const bars = ramp(frame, c3, 8) * (1 - ramp(frame, c4, 10));
  const blade = frame >= c2 + BEAT - 4 && frame < c2 + BEAT + 8 ? (frame - (c2 + BEAT - 4)) / 12 : -1;
  void c0;
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="少数" t={tG} size={340} y={420} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["", "刀刃"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 460 }} hits={hits}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.6 + 0.2 * grow} warm={0.5 * grow} width={440} floor={FL} />
        <Stick x={X} floor={FL} s={S} look={-0.6} gaze={0} ink="236, 232, 222" rgb={grow > 0.3 ? GOLD : DIM} glow={0.3 + 0.4 * grow} />
        {GOALS.map((g, i) => {
          const a = Math.PI * (0.1 + 0.8 * (i / 9));
          const x = X - Math.cos(a) * 640, y = 470 - Math.sin(a) * 300;
          const keep = KEEP.includes(i);
          const flare = keep ? pulse(frame, h1, 14) : 0;
          const k = ramp(frame, i * 3, 8) * (keep ? 1 : 1 - out);
          const r = 18 * (1 - 0.5 * chop) + 10 * flare + (keep ? 44 * grow : 0);
          if (k <= 0) return null;
          return (
            <React.Fragment key={g}>
              {chop > 0 && !grow
                ? [-1, 0, 1].map((d) => <Mote key={d} x={x + d * 18 * chop} y={y + d * 10 * chop} r={r * 0.6} k={k * (1 - 0.5 * chop)} rgb={DIM} />)
                : <Mote x={x} y={y} r={r} k={k} rgb={keep && grow > 0 ? GOLD : i % 2 ? GOLD : "255, 180, 110"} />}
              <div style={{ position: "absolute", left: x - 70, top: y + 30 + r, width: 140, textAlign: "center", fontSize: 24, fontWeight: 900, color: `rgba(236,232,222,${0.7 * k * (1 - out)})` }}>{g}</div>
              {bars > 0 && (
                <div style={{ position: "absolute", left: x - 40, top: y + 66, width: 80, height: 8, border: "2px solid rgba(236,232,222,0.5)", opacity: bars * k }}>
                  <div style={{ width: `${8 + 6 * Math.sin(frame / 7 + i) ** 2}%`, height: "100%", background: `rgb(${GOLD})` }} />
                </div>
              )}
            </React.Fragment>
          );
        })}
        {blade >= 0 && blade <= 1 && (
          <div style={{ position: "absolute", left: -200 + 2300 * blade, top: 0, width: 8, height: 1080, background: "rgba(255,255,255,0.95)", boxShadow: "0 0 40px white", transform: "rotate(25deg)" }} />
        )}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={GOLD} opacity={0.12 + 0.15 * grow} />
      <Sfx name="glint" at={h1} volume={0.4} />
      <Sfx name="shatter" at={c2 + BEAT} volume={0.35} />
      <Sfx name="whoosh" at={c4} volume={0.2} />
      <Sfx name="boom" at={h2} volume={0.4} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
