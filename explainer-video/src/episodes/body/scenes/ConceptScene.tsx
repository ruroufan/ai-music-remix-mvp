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
import { BodyGlow, Coin, DIM, GOLD, Sparks, WARM, chestOf } from "../coin";

const X = 640, FL = 840, S = 1.3;
const LX = 1360; // the column of things that depend on him

const Tag: React.FC<{ x: number; y: number; text: string; k: number; s?: number; rgb?: string; dim?: number }> = ({ x, y, text, k, s = 1, rgb = GOLD, dim = 0 }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, opacity: k * (1 - 0.6 * dim), padding: "10px 30px", borderRadius: 14, border: `3px solid rgba(${rgb},0.9)`, background: `rgba(${rgb},${0.18 + 0.2 * (1 - dim)})`, color: `rgb(${dim > 0.5 ? DIM : "255, 240, 214"})`, fontSize: 44, fontWeight: 900, letterSpacing: 6, whiteSpace: "nowrap", boxShadow: `0 0 ${24 * (1 - dim)}px rgba(${rgb},0.6)` }}>{text}</div>
  );

// The coin. 赚钱 · 梦想 · 陪家人 come up one by one beside him, each strung
// to his chest; on 一副身体 the coin in his chest lights up — 本金 — and every
// string runs into it. On 睡眠、运动、吃饭 three new tags slot in on top and
// push the old ones down; 赚钱技巧 lands last, small, at the very bottom. On
// 唯一的本金 the coin blazes (behind: 本金) and sparks of 利息 bloom round it.
export const ConceptScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const lit = hits[0] ?? cues[1] + BEAT;
  const only = hits[1] ?? cues[5] + BEAT;
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const chest = chestOf(X, FL, S, 0, 0.2);
  const coinK = ramp(frame, lit - 4, 6);
  const glow = 0.8 + 0.8 * pulse(frame, lit, 8) + 1.2 * pulse(frame, only, 10) + 0.5 * ramp(frame, only, 12);
  const push = ramp(frame, cues[3], 14);
  const goals = ["赚钱", "梦想", "陪家人"].map((text, i) => ({ text, k: ramp(frame, BEAT / 2 + i * BEAT, 6), y: 260 + i * 150 + push * (260 - i * 40) }));
  const basics = ["睡眠", "运动", "吃饭"].map((text, i) => ({ text, k: ramp(frame, cues[3] + i * (BEAT / 2), 6), y: 200 + i * 120 }));
  const tricks = ramp(frame, cues[4] + BEAT / 2, 6);
  const strings = [...goals.map((g) => ({ y: g.y, k: g.k * coinK, rgb: GOLD })), ...basics.map((b) => ({ y: b.y, k: b.k, rgb: WARM }))];
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="本金" t={t} size={360} y={430} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["", ""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 480 }} hits={[lit, cues[3], only]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.8} warm={0.3 + 0.5 * ramp(frame, only, 12)} width={500} floor={FL} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {strings.map((s, i) => s.k > 0 && <line key={i} x1={chest.x} y1={chest.y} x2={chest.x + (LX - 120 - chest.x) * s.k} y2={chest.y + (s.y - chest.y) * s.k} stroke={`rgba(${s.rgb},0.55)`} strokeWidth={3} strokeDasharray="8 8" />)}
        </svg>
        <BodyGlow x={X} y={chest.y + 40} k={0.4 + 0.5 * coinK} s={S} />
        <Stick x={X} floor={FL} s={S} look={0.2} gaze={0.6} ink="240, 236, 228" rgb={coinK > 0.5 ? GOLD : DIM} glow={0.3 + 0.3 * coinK} />
        <Coin x={chest.x} y={chest.y} r={40 * (1 + 0.12 * pulse(frame, only, 8))} k={coinK} glow={glow} seed="concept" />
        <Sparks x={chest.x} y={chest.y} n={12 * ramp(frame, only + 4, 24)} frame={frame} r={130} />
        {goals.map((g) => <Tag key={g.text} x={LX} y={g.y} text={g.text} k={g.k} s={1 - 0.3 * push} dim={push} />)}
        {basics.map((b) => <Tag key={b.text} x={LX} y={b.y} text={b.text} k={b.k} s={1 + 0.15 * pulse(frame, cues[3] + basics.indexOf(b) * (BEAT / 2), 4)} rgb={WARM} />)}
        <Tag x={LX} y={760} text="赚钱技巧" k={tricks} s={0.6} dim={1} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.15} />
      {goals.map((_, i) => <Sfx key={i} name="glint" at={BEAT / 2 + i * BEAT} volume={0.2} />)}
      <Sfx name="boom" at={lit} volume={0.45} />
      {basics.map((_, i) => <Sfx key={i} name="stamp" at={cues[3] + i * (BEAT / 2)} volume={0.3} />)}
      <Sfx name="rise" at={only - BEAT} volume={0.2} />
      <Sfx name="boom" at={only} volume={0.5} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
