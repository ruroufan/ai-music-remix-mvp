import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Halo } from "../../../channels/backlit/parts";
import { fonts, palette } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, STAMP } from "../../desire/contract";
import { CX, GOLD, GREY, Ring, greyToGold, middleHead, seatHead } from "../ring";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FACTS = ["JIM ROHN", "吉姆·罗恩", "美国企业家 · 励志演说家", "“THE AVERAGE OF THE FIVE PEOPLE …”"];
const TAGS = ["口头禅", "情绪", "上限", "眼界", "收入"];

// Jim Rohn: side-parted hair, a suit and tie
const Portrait: React.FC = () => (
  <svg width={300} height={360} viewBox="0 0 250 300" style={{ position: "absolute", left: 470, top: 200, overflow: "visible" }}>
    <rect x={0} y={0} width={250} height={300} rx={12} fill="rgba(14,20,28,0.9)" stroke={`rgba(${palette.halo},0.55)`} strokeWidth={2} />
    <g fill="#030405" stroke={`rgba(${palette.halo},0.85)`} strokeWidth={1.8}>
      <path d="M30 300 Q40 228 100 218 L125 270 L150 218 Q210 228 220 300 Z" />
      <path d="M115 226 L125 290 L135 226 Z" fill="rgba(232,238,242,0.45)" />
      <path d="M86 90 Q88 48 125 46 Q162 48 164 90 L164 132 Q160 170 125 174 Q90 170 86 132 Z" />
      <path d="M84 96 Q80 40 130 38 Q170 42 166 92 Q140 58 100 70 Z" fill="rgba(232,238,242,0.5)" />
    </g>
  </svg>
);

// 0 · the dossier: Jim Rohn.
// 1 · the sum: five grey dots, added up, ÷ 5 = 你 — on the key, 平均值.
// 2 · back to the ring: a line runs from each of the five heads to his,
//     each with a tag on it — 口头禅 · 情绪 · 上限 · 眼界 · 收入 — and
//     something travels down every line into him.
// 3 · a bar comes down out of the dark and stops just over his head:
//     天花板.
export const RohnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const file = useRamp(0, 10);
  const sum = ramp(frame, c1, 10) * (1 - ramp(frame, c2, 10));
  const avg = hits[0] !== undefined ? ramp(frame, hits[0], 8) : 0;
  const ringK = ramp(frame, c2, 10);
  const mh = middleHead({ look: -0.3 });
  const ceil = hits[1] !== undefined ? interpolate(frame, [c3 + BEAT, hits[1]], [0, 1], { ...clamp, easing: (t) => t * t }) : 0;
  const ceilY = -40 + (mh.y - 70 + 40) * ceil;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: CX, y: 420 }} hits={[c1, ...hits]}>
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
        {sum > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: sum, display: "flex", alignItems: "center", justifyContent: "center", gap: 24, paddingBottom: 260, fontSize: 80, fontWeight: 900, color: palette.dim }}>
            <span>(</span>
            {[0, 1, 2, 3, 4].map((i) => (
              <React.Fragment key={i}>
                {i > 0 && <span style={{ fontSize: 60 }}>+</span>}
                <span style={{ display: "inline-block", width: 70, height: 70, borderRadius: 35, background: `rgb(${GREY})`, opacity: ramp(frame, c1 + 4 + i * 5, 5) }} />
              </React.Fragment>
            ))}
            <span>)</span>
            <span style={{ fontSize: 60 }}>÷ 5 =</span>
            <span style={{ color: `rgb(${greyToGold(1 - avg)})`, transform: `scale(${1 + 0.3 * avg * Math.exp(-(frame - (hits[0] ?? 0)) / 6)})`, display: "inline-block" }}>你</span>
          </div>
        )}
        {ringK > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: ringK }}>
            <Floor />
            <Spotlight k={0.7} width={1100} />
            <Ring frame={frame} middle={{ ink: greyToGold(0.15), rgb: GREY, glow: 0.3, look: -0.3 }} />
            <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
              {[0, 1, 2, 3, 4].map((i) => {
                const h = seatHead(i);
                const on = ramp(frame, c2 + i * 6, 8);
                const flow = ((frame * 3) % 40);
                const hot = TAGS[i] === "上限" && ceil > 0;
                return <line key={i} x1={h.x} y1={h.y} x2={h.x + (mh.x - h.x) * on} y2={h.y + (mh.y - h.y) * on} stroke={hot ? `rgb(${STAMP})` : `rgba(${GOLD},0.75)`} strokeWidth={hot ? 5 : 3} strokeDasharray="14 26" strokeDashoffset={-flow} />;
              })}
            </svg>
            {[0, 1, 2, 3, 4].map((i) => {
              const h = seatHead(i);
              const t = 0.45;
              const hot = TAGS[i] === "上限" && ceil > 0;
              return (
                <div key={i} style={{ position: "absolute", left: h.x + (mh.x - h.x) * t, top: h.y + (mh.y - h.y) * t - 46, transform: "translateX(-50%)", padding: "4px 14px", borderRadius: 10, background: "rgba(10,12,16,0.85)", border: `2px solid ${hot ? `rgb(${STAMP})` : `rgba(${GOLD},0.7)`}`, fontSize: 28, fontWeight: 800, color: hot ? `rgb(${STAMP})` : `rgb(${GOLD})`, opacity: ramp(frame, c2 + 8 + i * 6, 6), whiteSpace: "nowrap" }}>{TAGS[i]}</div>
              );
            })}
            {ceil > 0 && (
              <div style={{ position: "absolute", left: CX - 300, width: 600, top: ceilY - 26, height: 26, background: "linear-gradient(180deg, rgba(90,96,110,0.95), rgba(50,54,64,0.95))", borderBottom: `4px solid rgb(${STAMP})`, boxShadow: `0 10px 40px rgba(${STAMP},0.3)` }}>
                <div style={{ position: "absolute", left: 0, right: 0, top: -54, textAlign: "center", fontSize: 40, fontWeight: 900, letterSpacing: 16, color: `rgb(${STAMP})` }}>天花板</div>
              </div>
            )}
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.18} />
      <Sfx name="whoosh" at={0} volume={0.3} />
      {FACTS.map((_, i) => (
        <Sfx key={i} name="shutter" at={Math.round((i + 1) * BEAT * 0.75)} volume={0.14} />
      ))}
      <Sfx name="whoosh" at={c1} volume={0.3} />
      {hits[0] !== undefined && <Sfx name="stamp" at={hits[0]} volume={0.5} />}
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} name="glint" at={c2 + 8 + i * 6} volume={0.15} />
      ))}
      <Sfx name="rise" at={c3 + BEAT} volume={0.25} />
      {hits[1] !== undefined && <Sfx name="boom" at={hits[1]} volume={0.55} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
