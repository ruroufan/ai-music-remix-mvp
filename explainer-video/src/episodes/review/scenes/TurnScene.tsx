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
import { Moon } from "../../attention/screen";
import { DIM, GOLD, Notebook, Page, WARM } from "../calendar";

const X = 560, FL = 840, S = 1.2;
const NX = 1220, NY = 470;

// Before bed. Night, a moon; he holds a pen. On 三行就够 the notebook opens,
// glowing; the three lines write themselves with the copy — 有效 · 先做最难
// 的事 / 浪费 · 反复看消息 / 明天只改 · 会前写好议程 — and on 只改哪一件事
// the waste line is struck through in red. On 进化 the spotlight turns warm,
// he straightens and looks up, and the calendar page on the wall tears away:
// 14 → 15, a new day.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const open = hits[0] ?? cues[1] + BEAT;
  const evolve = hits[1] ?? cues[5] + BEAT;
  const book = ramp(frame, open, 10);
  const rows = [
    { text: "有效 · 先做最难的事", k: ramp(frame, cues[2] + BEAT / 2, 10) },
    { text: "浪费 · 反复看消息", k: ramp(frame, cues[3] + BEAT / 2, 10), cross: ramp(frame, cues[4] + BEAT / 2, 10) },
    { text: "明天只改 · 会前写好议程", k: ramp(frame, cues[4] + BEAT * 1.5, 10) },
  ];
  const warm = ramp(frame, evolve, 24);
  const tear = ramp(frame, evolve, 12);
  const writing = frame >= open && frame < cues[5];
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["三行", "进化"]} />
      <Cam frame={frame} duration={duration} push={[1.04, 1]} focus={{ x: 960, y: 480 }} hits={[open, cues[4] + BEAT / 2, evolve]}>
        <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,12,${0.3 * (1 - warm)})` }} />
        <Floor y={FL} />
        <Moon x={260} y={200} r={60} k={1 - 0.6 * warm} />
        {/* the page on the wall */}
        <Page x={1700} y={210} w={140} day="15" sub="周三" k={1} glow={warm} />
        <div style={{ position: "absolute", inset: 0, transform: `translate(${tear * 120}px, ${tear * 500}px) rotate(${tear * 50}deg)`, transformOrigin: "1700px 120px", opacity: 1 - tear }}>
          <Page x={1700} y={210} w={140} day="14" sub="周二" />
        </div>
        <div style={{ position: "absolute", left: NX - 420, top: NY - 330, width: 840, height: 660, borderRadius: "50%", background: `radial-gradient(rgba(${GOLD},${0.2 * book + 0.15 * warm}), rgba(${GOLD},0) 65%)` }} />
        <Notebook x={NX} y={NY} w={760} k={book} s={0.85 + 0.15 * book} glow={0.5 + 0.5 * warm + pulse(frame, open, 8)} lines={rows} />
        <Spotlight x={X} k={0.85} warm={warm} width={480} floor={FL} />
        <Stick x={X} floor={FL} s={S} look={writing ? -0.1 : 0.1 + 0.5 * warm} gaze={writing ? 0.8 : 0} handR={writing ? { x: 70 + 10 * Math.sin(frame / 3), y: 50 } : undefined} smile={0.5 * warm} ink={warm > 0.4 ? "255, 230, 196" : "232, 236, 242"} rgb={warm > 0.4 ? GOLD : DIM} glow={0.35 + 0.35 * warm} />
        <div style={{ position: "absolute", left: X - 220, top: FL - 520, width: 440, height: 520, borderRadius: "50%", background: `radial-gradient(rgba(${WARM},${0.25 * warm}), rgba(${WARM},0) 70%)` }} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.12 + 0.12 * warm} />
      <Sfx name="glint" at={open} volume={0.4} />
      {rows.map((_, i) => <Sfx key={i} name="step" at={[cues[2], cues[3], cues[4] + BEAT][i] + BEAT / 2} volume={0.2} />)}
      <Sfx name="stamp" at={cues[4] + BEAT / 2} volume={0.35} />
      <Sfx name="shutter" at={evolve} volume={0.4} />
      <Sfx name="boom" at={evolve} volume={0.4} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
