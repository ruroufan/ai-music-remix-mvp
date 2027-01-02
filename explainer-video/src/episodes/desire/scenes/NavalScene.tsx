import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Halo } from "../../../channels/backlit/parts";
import { fonts, palette } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Contract, Floor, PAPER, Seal, Spotlight } from "../contract";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FACTS = ["NAVAL RAVIKANT", "纳瓦尔", "硅谷投资人 · 天使投资人", "“DESIRE IS A CONTRACT …”"];
const CLAUSES = ["立约：我 与 我自己", "第一条　在得到它之前，", "　　　　我不快乐。"];
const STOPS = ["今天", "明天", "下个月", "明年", "以后……"];

// Naval: bald, a short beard, an open collar
const Portrait: React.FC = () => (
  <svg width={300} height={360} viewBox="0 0 250 300" style={{ position: "absolute", left: 470, top: 200, overflow: "visible" }}>
    <rect x={0} y={0} width={250} height={300} rx={12} fill="rgba(14,20,28,0.9)" stroke={`rgba(${palette.halo},0.55)`} strokeWidth={2} />
    <g fill="#030405" stroke={`rgba(${palette.halo},0.85)`} strokeWidth={1.8}>
      <path d="M30 300 Q40 228 100 218 L124 250 L148 218 Q208 228 220 300 Z" />
      <path d="M84 86 Q86 44 125 42 Q164 44 166 86 L166 128 Q162 168 125 172 Q88 168 84 128 Z" />
      <path d="M86 120 Q92 168 125 174 Q158 168 164 120 Q150 150 125 152 Q100 150 86 120 Z" fill="rgba(232,238,242,0.4)" />
      <path d="M100 52 Q125 40 150 52" fill="none" stroke="rgba(232,238,242,0.4)" />
    </g>
  </svg>
);

// 0 · the dossier: Naval Ravikant, Silicon Valley investor.
// 1 · a contract unrolls in the dark: 立约：我 与 我自己 — both signatures
//     his own.
// 2 · the clause writes itself — 在得到它之前，我不快乐 — and the red seal
//     comes down on it: 不快乐.
// 3 · the contract shrinks into a stack of them, and along a line to the
//     right — 今天 · 明天 · 下个月 · 明年 · 以后…… — a small warm light, 快乐,
//     slides away into the dark, further every beat.
export const NavalScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const file = useRamp(0, 10);
  const open = ramp(frame, c1, 14);
  const shrink = ramp(frame, c3, 12);
  const cx = 960 - 520 * shrink, cy = 420 - 40 * shrink, cs = 1 - 0.42 * shrink;
  const away = frame < c3 ? 0 : (frame - c3) / (duration - c3);
  const push = hits[1] !== undefined ? ramp(frame, hits[1], 2 * BEAT) : 0;
  const orbX = 760 + 820 * (0.15 * away + 0.85 * push), orbK = 1 - 0.75 * push;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} hits={[c1, ...hits]}>
        {frame < c1 + 10 && (
          <div style={{ position: "absolute", inset: 0, opacity: file * (1 - ramp(frame, c1, 10)) }}>
            <Halo x={620} y={380} r={360} intensity={0.5} />
            <Portrait />
            {FACTS.map((f, i) => {
              const p = interpolate(frame, [(i + 1) * BEAT * 0.75, (i + 1) * BEAT * 0.75 + 8], [0, 1], clamp);
              const name = i === 1;
              return (
                <div key={f} style={{ position: "absolute", left: 860, top: [230, 276, 380, 440][i], opacity: p, transform: `translateX(${(1 - p) * 30}px)`, fontFamily: name ? undefined : fonts.mono, fontSize: name ? 72 : i === 3 ? 19 : 22, fontWeight: name ? 900 : 400, letterSpacing: name ? 8 : 4, color: i === 3 ? `rgb(${palette.halo})` : name ? palette.ink : palette.dim, padding: i === 3 ? "8px 16px" : 0, border: i === 3 ? `1px solid rgba(${palette.halo},0.6)` : undefined, whiteSpace: "nowrap" }}>
                  {f}
                </div>
              );
            })}
          </div>
        )}
        {frame >= c1 && (
          <div style={{ position: "absolute", inset: 0 }}>
            <Floor opacity={0.5} />
            <Spotlight x={cx} k={0.5 + 0.3 * open} width={700 * cs} />
            {shrink > 0 &&
              [3, 2, 1].map((k) => <Contract key={k} x={cx + k * 26 * shrink} y={cy - k * 22 * shrink} w={340 * cs} glow={0.3} dim={0.5} opacity={shrink * 0.8} rot={k * 4} />)}
            <div style={{ position: "absolute", inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${cs})` }}>
              <Contract x={cx} y={cy} w={340} open={open} glow={1} clauses={CLAUSES} shown={ramp(frame, c1 + BEAT, 6) + ramp(frame, c2 + 4, 6) + ramp(frame, c2 + 4 + BEAT, 6)} sign={ramp(frame, c1 + 3 * BEAT, 3 * BEAT)} />
              {hits[0] !== undefined && <Seal x={cx + 100} y={cy + 140} t={frame - hits[0]} text="不快乐" size={170} />}
            </div>
            {frame >= c3 && (
              <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: ramp(frame, c3 + 4, 10) }}>
                <defs>
                  <linearGradient id="road" x1="0" x2="1">
                    <stop offset="0" stopColor="rgba(232,238,242,0.6)" />
                    <stop offset="1" stopColor="rgba(232,238,242,0)" />
                  </linearGradient>
                </defs>
                <line x1={760} y1={600} x2={1860} y2={600} stroke="url(#road)" strokeWidth={3} />
                {STOPS.map((s, i) => {
                  const x = 760 + i * 230;
                  return (
                    <g key={s} opacity={1 - i * 0.17}>
                      <line x1={x} y1={588} x2={x} y2={612} stroke="rgba(232,238,242,0.5)" strokeWidth={2} />
                      <text x={x} y={652} textAnchor="middle" fill={i ? palette.dim : palette.ink} fontSize={28} fontWeight={700}>{s}</text>
                    </g>
                  );
                })}
              </svg>
            )}
            {frame >= c3 && (
              <div style={{ position: "absolute", left: orbX - 80, top: 520 - 80, width: 160, height: 160, opacity: ramp(frame, c3 + 8, 10) * (0.3 + 0.7 * orbK), transform: `scale(${orbK})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle, rgba(${PAPER},0.95), rgba(${PAPER},0.2) 50%, transparent 70%)` }} />
                <div style={{ position: "relative", fontSize: 32, fontWeight: 900, color: "#3a2410" }}>快乐</div>
              </div>
            )}
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={PAPER} opacity={0.2} />
      <Sfx name="whoosh" at={0} volume={0.3} />
      {FACTS.map((_, i) => (
        <Sfx key={i} name="shutter" at={Math.round((i + 1) * BEAT * 0.75)} volume={0.14} />
      ))}
      <Sfx name="whoosh" at={c1} volume={0.35} />
      <Sfx name="step" at={c1 + 3 * BEAT} volume={0.2} />
      <Sfx name="step" at={c1 + 4.5 * BEAT} volume={0.2} />
      {hits[0] !== undefined && <Sfx name="stamp" at={hits[0]} volume={0.7} />}
      <Sfx name="whoosh" at={c3} volume={0.3} />
      {hits[1] !== undefined && <Sfx name="rise" at={hits[1] - 4} volume={0.3} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
