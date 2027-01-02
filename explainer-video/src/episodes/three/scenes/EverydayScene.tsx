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
import { Page } from "../../review/calendar";
import { BigList, DIM, Drawer, Dust, GOALS, RED, Rope } from "../cards";

const X = 760, FL = 840, S = 1.15;

// 年初写满一整页: the list writes itself full. Then its words pop off the
// paper one by one and turn into little figures, each with a rope to him,
// pulling him every way. 到了三月: a calendar flips to 3月 and the little
// figures scatter. 吃灰: the list slides into a drawer, the drawer slams, dust
// settles. 抢同一份精力: the little figures come back, six of them at once,
// and his one bar of energy splits into six thin slivers.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3, c4, c5] = cues;
  const hits = keyHits(lines, cues, duration);
  const h1 = hits[0] ?? c3 + BEAT, h2 = hits[1] ?? c5 + BEAT;
  const n = interpolate(frame, [c0, c1 + BEAT], [0, 10], clamp);
  const listK = 1 - ramp(frame, c3, 10);
  // the drawer: appears at c2, open; the list drops in; it shuts on the hit
  const drawerK = ramp(frame, c2 + BEAT, 8) * (1 - ramp(frame, c4, 10));
  const open = 1 - ramp(frame, h1 - 2, 4);
  const drop = ramp(frame, c3, 10);
  const tug1 = ramp(frame, c1, 8) * (1 - ramp(frame, c2, 8));
  const tug2 = ramp(frame, c5, 6);
  const tug = Math.max(tug1, tug2);
  const pull = Math.sin(frame / 3) * 10 * tug;
  const month = frame >= c2 ? "3" : "1";
  const shatter = ramp(frame, h2, 10);
  const me = stickPose({ x: X + pull, floor: FL, s: S, handL: { x: -60, y: 20 }, handR: { x: 60, y: 20 } });
  const mates = [[-520, 0], [-380, -200], [-300, 160], [380, -210], [460, 40], [340, 190]];
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["吃灰", "精力"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 520 }} hits={[c0, c2, h1, h2]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.6} width={460} floor={FL} />
        {/* the list on the wall, then dropping into the drawer */}
        {listK > 0 && <BigList x={1240 + 20 * drop} y={140 + 420 * drop} n={Math.max(0.5, n)} k={listK} scale={1 - 0.5 * drop} gone={tug1 > 0 ? GOALS.map((_, i) => i).filter((i) => i < 6) : []} />}
        {drawerK > 0 && <Drawer x={1390} floor={FL} open={open} k={drawerK} />}
        {frame >= h1 && frame < c4 + 10 && <Dust x={1390} y={FL - 300} w={420} t={frame - h1} />}
        <Page x={250} y={230} w={140} day={month} sub="月" k={ramp(frame, c0, 6) * (1 - ramp(frame, c4, 8))} flip={frame >= c2 && frame < c2 + 10 ? Math.sin(((frame - c2) / 10) * Math.PI) : 0} />
        {/* the little figures with their ropes */}
        {tug > 0 && mates.map(([dx, dy], i) => {
          const mx = X + dx, my = FL - 80 + dy * 0.6;
          const hand = i < 3 ? me.arms[0].hand : me.arms[1].hand;
          return (
            <React.Fragment key={i}>
              <Rope a={hand} b={{ x: mx + (dx < 0 ? 24 : -24), y: my - 60 }} k={tug} />
              <Stick x={mx} floor={my} s={0.45} look={dx < 0 ? -0.4 : 0.4} handR={{ x: dx < 0 ? 50 : -50, y: 10 }} ink="236, 232, 222" rgb={DIM} glow={0.2} opacity={tug} />
              <div style={{ position: "absolute", left: mx - 80, top: my - 150, width: 160, textAlign: "center", fontSize: 30, fontWeight: 900, color: `rgba(${RED},${0.9 * tug})` }}>{GOALS[i]}</div>
            </React.Fragment>
          );
        })}
        <Stick x={X + pull} floor={FL} s={S} look={tug > 0 ? 0.4 * Math.sin(frame / 4) : 0.1} handL={tug > 0.3 ? { x: -60, y: 20 } : undefined} handR={tug > 0.3 ? { x: 60, y: 20 } : undefined} ink="226, 230, 238" rgb={DIM} glow={0.3} />
        {/* one bar of energy, split six ways */}
        {tug2 > 0 && (
          <div style={{ position: "absolute", left: X - 180, top: 170, width: 360, height: 44, opacity: tug2 }}>
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} style={{ position: "absolute", left: i * 60 + (i - 2.5) * 14 * shatter, top: 0, width: 56, height: 44, background: `rgba(255, 206, 120,${1 - 0.6 * shatter})`, borderRadius: 4, transform: `translateY(${(i % 2 ? -1 : 1) * 16 * shatter}px)`, boxShadow: "0 0 16px rgba(255,206,120,0.6)" }} />
            ))}
            <div style={{ position: "absolute", left: 0, right: 0, top: -50, textAlign: "center", fontSize: 32, fontWeight: 900, color: "rgba(236,232,222,0.85)", letterSpacing: 6 }}>精力</div>
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={5} opacity={0.1} />
      <Sfx name="whoosh" at={c1} volume={0.25} />
      <Sfx name="shutter" at={c2} volume={0.3} />
      <Sfx name="boom" at={h1} volume={0.4} />
      <Sfx name="shatter" at={h2} volume={0.35} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
