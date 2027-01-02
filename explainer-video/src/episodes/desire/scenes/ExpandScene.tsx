import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Mirror } from "../../../channels/backlit/parts";
import { fonts, palette } from "../../../channels/backlit/look";
import { Bokeh, Cam, Shards } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Contract, Cracks, Floor, PAPER, STAMP, Seal, Spotlight, Stick } from "../contract";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const W = 300, H = 440, Y = 430;
const XS = [480, 960, 1440];
const LABELS = ["钱", "身材", "点赞"];

const Heart: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg width={80 * s} height={72 * s} viewBox="0 0 80 72" style={{ position: "absolute", left: x - 40 * s, top: y - 36 * s }}>
    <path d="M40 70 L8 38 Q-6 22 8 8 Q24 -4 40 14 Q56 -4 72 8 Q86 22 72 38 Z" fill={`rgb(${STAMP})`} />
  </svg>
);

// what each mirror shows (coordinates inside the mirror)
const Inside: React.FC<{ i: number; frame: number; k: number }> = ({ i, frame, k }) => {
  if (i === 0)
    return (
      <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center", fontFamily: fonts.mono, fontSize: 130, fontWeight: 900, color: `rgb(${PAPER})`, textShadow: `0 0 30px rgba(${PAPER},0.7)` }}>¥</div>
        {[{ t: "现在", h: 50 }, { t: "想要", h: 50 + 170 * k }].map((b, j) => (
          <div key={b.t} style={{ position: "absolute", left: 80 + j * 90, width: 50, bottom: 70, height: b.h, background: j ? `rgba(${PAPER},0.85)` : "rgba(232,238,242,0.4)" }}>
            <div style={{ position: "absolute", top: "100%", left: -20, right: -20, textAlign: "center", fontSize: 20, color: palette.ink, marginTop: 6 }}>{b.t}</div>
          </div>
        ))}
      </>
    );
  if (i === 1)
    return (
      <>
        <Stick x={W / 2 - 40} floor={H - 60} s={0.95} look={-0.3} glow={0.3} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${W / 2 + 60} 0)`} opacity={k}>
            <circle cx={0} cy={H - 60 - 205} r={18} fill="none" stroke={`rgba(${PAPER},0.8)`} strokeWidth={3} strokeDasharray="6 6" />
            <path d={`M0 ${H - 180} L0 ${H - 60 - 185} M0 ${H - 180} L-12 ${H - 60} M0 ${H - 180} L12 ${H - 60}`} stroke={`rgba(${PAPER},0.8)`} strokeWidth={3} strokeDasharray="6 6" fill="none" />
          </g>
          <text x={W / 2} y={60} textAnchor="middle" fill={palette.dim} fontSize={22}>{k > 0.5 ? "还不够" : ""}</text>
        </svg>
      </>
    );
  const n = Math.round(128 + 40 * k * Math.sin(frame / 3));
  return (
    <>
      <Heart x={W / 2} y={130} s={1.3} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center", fontFamily: fonts.mono, fontSize: 48, color: palette.ink }}>{n}</div>
      {["太胖了", "一般吧", "就这？"].map((c, j) => (
        <div key={c} style={{ position: "absolute", left: 40 + (j % 2) * 70, top: 270 + j * 46, padding: "4px 14px", borderRadius: 12, border: "1px solid rgba(232,238,242,0.4)", fontSize: 22, color: palette.ink, opacity: interpolate(k, [j * 0.3, j * 0.3 + 0.3], [0, 1], clamp) }}>{c}</div>
      ))}
    </>
  );
};

// Three mirrors in the dark: money, the body, likes. Each lights up on its
// line and breaks on the beat its word lands — 痛苦 · 敌人 · 审判. Then, in
// front of the broken glass, a pawn ticket: 抵押物：幸福 · 抵押给：未来 ·
// 赎回日：未定 — stamped 抵押.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const c3 = cues[3];
  const hits = keyHits(lines, cues, duration);
  const ticket = ramp(frame, c3, 12);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} hits={hits}>
        <Floor />
        {XS.map((x, i) => {
          const on = ramp(frame, cues[i], 10);
          const hit = hits[i] ?? 1e9;
          const broke = frame >= hit;
          const shake = broke && frame - hit < 10 ? Math.sin((frame - hit) * 2.5) * 10 * Math.exp(-(frame - hit) / 4) : 0;
          const k = interpolate(frame, [cues[i], hit], [0, 1], clamp);
          return (
            <React.Fragment key={x}>
              <Spotlight x={x} k={(0.25 + 0.6 * on) * (broke ? 0.45 : 1) * (1 - 0.6 * ticket)} width={420} />
              <div style={{ position: "absolute", inset: 0, transform: `translateX(${shake}px)`, opacity: (0.35 + 0.65 * on) * (1 - 0.75 * ticket) }}>
                <Mirror x={x} y={Y} w={W} h={H} dim={broke ? 0.45 : 0.15 * (1 - on)} crack={broke ? 1 : 0}>
                  {on > 0 && <Inside i={i} frame={frame} k={k} />}
                </Mirror>
                <Cracks x={x} y={Y} r={150} crack={broke ? ramp(frame, hit, 4) : 0} seed={`m${i}`} />
                <div style={{ position: "absolute", left: x - 100, width: 200, top: Y + H / 2 + 24, textAlign: "center", fontFamily: fonts.mono, fontSize: 24, letterSpacing: 8, color: broke ? `rgb(${STAMP})` : palette.dim }}>{LABELS[i]}</div>
              </div>
              <Shards x={x} y={Y} frame={frame} at={hit} n={26} seed={`s${i}`} />
            </React.Fragment>
          );
        })}
        {ticket > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: ticket, transform: `translateY(${(1 - ticket) * 60}px)` }}>
            <Spotlight k={0.7} width={600} />
            <Contract x={960} y={420} w={330} title="抵 押 单" clauses={["抵押物：幸福", "抵押给：未来", "赎回日：未定"]} shown={ramp(frame, c3 + 6, 6) + ramp(frame, c3 + 6 + BEAT, 6) + ramp(frame, c3 + 6 + 2 * BEAT, 6)} sign={1} />
            {hits[3] !== undefined && <Seal x={1060} y={560} t={frame - hits[3]} text="抵押" size={160} />}
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={PAPER} opacity={0.2} />
      {[0, 1, 2].map((i) => (
        <React.Fragment key={i}>
          <Sfx name="glint" at={cues[i]} volume={0.2} />
          {hits[i] !== undefined && <Sfx name="shatter" at={hits[i]} volume={0.7} />}
          {hits[i] !== undefined && <Sfx name="boom" at={hits[i]} volume={0.35} />}
        </React.Fragment>
      ))}
      <Sfx name="whoosh" at={c3} volume={0.3} />
      {hits[3] !== undefined && <Sfx name="stamp" at={hits[3]} volume={0.7} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
