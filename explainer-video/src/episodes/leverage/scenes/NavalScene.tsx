import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Halo } from "../../../channels/backlit/parts";
import { fonts, palette } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Chain, Floor } from "../../desire/contract";
import { DIM, GOLD, Lever, LeverIcon, type LeverKind, leverEnds } from "../lever";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FLOOR = 640, LEN = 280;
const KINDS: { kind: LeverKind; x: number; name: string; latin: string; tag?: string }[] = [
  { kind: "people", x: 390, name: "劳动力", latin: "LABOR", tag: "管人" },
  { kind: "money", x: 770, name: "资本", latin: "CAPITAL", tag: "借钱" },
  { kind: "code", x: 1150, name: "代码", latin: "CODE" },
  { kind: "media", x: 1530, name: "媒体", latin: "MEDIA" },
];

// Four levers, lighting one by one on the beat — 人群 · 钱袋 · 代码 · 播放.
// 劳动力 (管人) and 资本 (借钱) light — then chains snap round both, and
// they go dark: 别人点头. On 不用 the other two blaze. Behind: 不需要许可.
// Then the code and the play button copy themselves out — one, two, four,
// … — into a field of thousands: ×10000, cost ≈ 0.
export const NavalScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3, , c5, c6] = cues;
  const hits = keyHits(lines, cues, duration);
  const chained = ramp(frame, c3 + 4, 12);
  const free = hits[2] !== undefined ? ramp(frame, hits[2], 6) : 0;
  const copyT = frame >= c6 ? Math.floor((frame - c6) / (BEAT / 2)) : -1;
  const copies = copyT < 0 ? 0 : Math.min(400, Math.pow(2, copyT + 1));
  const big = hits[3] !== undefined ? ramp(frame, hits[3], 6) : 0;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[undefined, undefined, "不需要许可"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 520 }} hits={[...KINDS.map((_, i) => c0 + (i + 1) * BEAT), c3 + 4, ...hits]}>
        <Floor y={FLOOR} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: fonts.mono, fontSize: 26, letterSpacing: 8, color: palette.dim, opacity: ramp(frame, 0, 8) * (1 - ramp(frame, c3, 10)) }}>NAVAL RAVIKANT · 硅谷投资人 · 纳瓦尔</div>
        {KINDS.map((k, i) => {
          const on = ramp(frame, c0 + (i + 1) * BEAT, 6);
          const locked = i < 2 ? chained : 0;
          const lit = i < 2 ? (i === 0 ? ramp(frame, c1, 6) : ramp(frame, c2, 6)) * (1 - locked) : 0.3 + 0.7 * free;
          const rgb = locked > 0.5 ? DIM : GOLD;
          const tilt = i >= 2 ? 0.18 * free + (copies > 0 ? 0.04 * Math.sin(frame / 3 + i) : 0) : 0;
          const e = leverEnds(k.x, FLOOR, LEN, 0);
          const pulse = i >= 2 && frame >= c5 && frame < c6 ? Math.exp(-((frame - c5) % BEAT) / 5) : 0;
          return (
            <div key={k.kind} style={{ position: "absolute", inset: 0, opacity: on }}>
              {lit > 0.2 && <Halo x={k.x} y={380} r={220} intensity={0.25 * lit} rgb={GOLD} />}
              <Lever x={k.x} floor={FLOOR} len={LEN} tilt={tilt} rgb={rgb} glow={lit} />
              <div style={{ position: "absolute", left: 0, top: 0, opacity: 0.45 + 0.55 * Math.max(lit, i >= 2 ? 1 : 0) * (1 - 0.6 * locked), transform: `scale(${1 + 0.2 * pulse})`, transformOrigin: `${k.x}px 370px` }}>
                <LeverIcon kind={k.kind} x={k.x} y={370} size={130} rgb={rgb} />
              </div>
              <div style={{ position: "absolute", left: k.x - 120, width: 240, top: FLOOR + 24, textAlign: "center", fontSize: 40, fontWeight: 900, letterSpacing: 8, color: `rgb(${rgb})` }}>{k.name}</div>
              <div style={{ position: "absolute", left: k.x - 120, width: 240, top: FLOOR + 76, textAlign: "center", fontFamily: fonts.mono, fontSize: 18, letterSpacing: 6, color: palette.dim }}>{k.latin}</div>
              {k.tag && lit > 0.05 && <div style={{ position: "absolute", left: k.x - 70, width: 140, top: 220, textAlign: "center", padding: "4px 0", border: `2px solid rgb(${GOLD})`, borderRadius: 8, fontSize: 30, fontWeight: 800, color: `rgb(${GOLD})`, opacity: lit }}>{k.tag}</div>}
              {i < 2 && chained > 0 && (
                <>
                  <Chain a={{ x: e.left.x - 20, y: 300 }} b={{ x: e.right.x + 20, y: FLOOR - 40 }} c={{ x: k.x, y: 480 }} p={chained} size={16} seed={`a${i}`} />
                  <Chain a={{ x: e.right.x + 20, y: 300 }} b={{ x: e.left.x - 20, y: FLOOR - 40 }} c={{ x: k.x, y: 480 }} p={chained} size={16} seed={`b${i}`} />
                </>
              )}
            </div>
          );
        })}
        {copies > 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            {Array.from({ length: copies }, (_, j) => {
              const src = j % 2 ? 1530 : 1150;
              const a = j * 2.399, r = 30 + 14 * Math.sqrt(j);
              const x = src + Math.cos(a) * r * 1.6, y = 370 + Math.sin(a) * r * 0.7 - 60;
              return j % 2 ? (
                <path key={j} d={`M${x - 5} ${y - 6} L${x + 7} ${y} L${x - 5} ${y + 6} Z`} fill={`rgba(${GOLD},0.75)`} />
              ) : (
                <text key={j} x={x} y={y + 5} fontFamily="monospace" fontSize={14} fill={`rgba(${GOLD},0.75)`} textAnchor="middle">{"</>"}</text>
              );
            })}
          </svg>
        )}
        {big > 0 && (
          <div style={{ position: "absolute", left: 1040, width: 600, top: 90, textAlign: "center", opacity: big, transform: `scale(${1 + 0.3 * Math.exp(-(frame - (hits[3] ?? 0)) / 6)})` }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 80, letterSpacing: 6, color: `rgb(${GOLD})`, textShadow: `0 0 30px rgba(${GOLD},0.7)` }}>×10000</div>
            <div style={{ fontFamily: fonts.mono, fontSize: 26, letterSpacing: 6, color: palette.dim }}>COST ≈ 0</div>
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.15} />
      {KINDS.map((_, i) => <Sfx key={i} name="step" at={c0 + (i + 1) * BEAT} volume={0.22} />)}
      <Sfx name="glint" at={c1} volume={0.25} />
      <Sfx name="glint" at={c2} volume={0.25} />
      <Sfx name="shatter" at={c3 + 4} volume={0.3} />
      {hits[1] !== undefined && <Sfx name="stamp" at={hits[1]} volume={0.4} />}
      {hits[2] !== undefined && <Sfx name="boom" at={hits[2]} volume={0.45} />}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} name="shutter" at={c6 + i * (BEAT / 2)} volume={0.1} />)}
      {hits[3] !== undefined && <Sfx name="glint" at={hits[3]} volume={0.45} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
