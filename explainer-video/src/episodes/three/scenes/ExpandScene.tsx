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
import { Coin } from "../../body/coin";
import { Page } from "../../review/calendar";
import { Family, GOLD, Shoe } from "../cards";

const FL = 840, S = 1.05;
const SPOTS = [560, 960, 1360];

// Three lights up high. 一件关于身体 / 赚钱 / 家人: each in turn becomes a
// thing — a running shoe, a gold coin, a family round a table — with a label
// under it. 每周能做的一步: he starts walking, one step per beat, a calendar
// in the corner flipping week after week. 行动反而多了: his steps quicken, the
// three things glow together.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3, c4] = cues;
  const hits = keyHits(lines, cues, duration);
  const h1 = hits[0] ?? c0 + BEAT, h2 = hits[hits.length - 1] ?? duration - 2 * BEAT;
  const become = [c1, c2, c3].map((c) => ramp(frame, c, 8));
  // the walk: a step per beat after c4, twice as fast after h2
  const stepsA = frame >= c4 ? Math.min((h2 - c4) / BEAT, (frame - c4) / BEAT) : 0;
  const stepsB = frame >= h2 ? (frame - h2) / (BEAT / 2) : 0;
  const steps = stepsA + stepsB;
  const stepEase = (v: number) => Math.floor(v) + ease(v - Math.floor(v));
  const wx = 760 + 30 * stepEase(steps);
  const walking = frame >= c4;
  const week = walking ? 1 + Math.floor(steps) : 0;
  const all = pulse(frame, h2, 14);
  const LABELS = ["身体", "赚钱", "家人"];
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["三件", "行动"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.04]} focus={{ x: 960, y: 500 }} hits={hits}>
        <Floor y={FL} />
        <Spotlight x={walking ? wx : 960} k={0.6} warm={0.3} width={420} floor={FL} />
        {SPOTS.map((x, i) => {
          const b = become[i];
          const y = 300;
          const glow = 0.6 + all + pulse(frame, [c1, c2, c3][i], 10);
          return (
            <React.Fragment key={i}>
              <Mote x={x} y={y} r={30 * (1 - b) + 14 * pulse(frame, h1, 10)} k={ramp(frame, i * 4, 8) * (1 - b)} rgb={GOLD} />
              {i === 0 && <Shoe x={x} y={y} s={1.1 + 0.1 * all} k={b} />}
              {i === 1 && b > 0 && <Coin x={x} y={y} r={70} k={b} glow={glow} label="¥" seed="three" />}
              {i === 2 && <Family x={x} y={y + 40} s={0.9 + 0.1 * all} k={b} />}
              <div style={{ position: "absolute", left: x - 100, top: y + 100, width: 200, textAlign: "center", fontSize: 40, fontWeight: 900, letterSpacing: 8, color: `rgba(${GOLD},${0.95 * b})` }}>{LABELS[i]}</div>
            </React.Fragment>
          );
        })}
        <Stick x={walking ? wx : 960} floor={FL} s={S} stride={walking ? steps * Math.PI : 0} run={walking ? 0.25 : 0} look={walking ? 0.2 : -0.5} ink="255, 236, 210" rgb={GOLD} glow={0.4 + 0.3 * all} />
        {walking && <Page x={240} y={560} w={140} day={`${week}`} sub="第 · 周" k={ramp(frame, c4, 6)} glow={0.4} />}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={GOLD} opacity={0.15 + 0.1 * all} />
      {[c1, c2, c3].map((c) => <Sfx key={c} name="glint" at={c} volume={0.3} />)}
      {walking && Array.from({ length: 10 }, (_, i) => <Sfx key={i} name="step" at={c4 + i * BEAT} volume={0.12} />)}
      {hits.map((h) => <Sfx key={h} name="boom" at={h} volume={0.35} />)}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
