import React from "react";
import { random } from "remotion";

// 《课题分离》's picture: the dark theatre and stick figures of 《欲望》 /
// 《情绪》 — a stack of exercise books with other people's names on them,
// carried late into the night; the slips of paper (a look, an unread
// message, a comment) stuck all over him; two desks — 他的课题 · 你的课题 —
// and the books pushed back across; a rain cloud of other people's opinions
// and an umbrella; and at the end one book, his own, and its first line.

export const GOLD = "255, 206, 120";
export const DIM = "130, 136, 148";
export const PAPER = "236, 230, 214";
export const COLD = "170, 196, 230";
export const RED = "220, 80, 70";
export const NAMES = ["老板", "同事", "妈妈", "朋友", "群聊", "领导", "邻居"];

// an exercise book, cover on: a coloured cover, a white name label
export const Book: React.FC<{ x: number; y: number; w?: number; h?: number; name: string; rgb?: string; rot?: number; opacity?: number; glow?: number }> = ({ x, y, w = 150, h = 34, name, rgb = DIM, rot = 0, opacity = 1, glow = 0 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`, opacity, borderRadius: 4, background: `rgba(${rgb},0.85)`, border: "2px solid rgba(20,20,26,0.8)", boxShadow: glow > 0 ? `0 0 ${24 * glow}px rgba(${rgb},${0.8 * glow})` : "0 3px 0 rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <div style={{ padding: "0 12px", height: h - 12, lineHeight: `${h - 12}px`, background: "rgba(245,242,232,0.95)", borderRadius: 3, fontSize: h - 16, fontWeight: 900, color: "rgb(30,30,36)", whiteSpace: "nowrap" }}>{name}</div>
  </div>
);

// a stack of books, bottom at (x, y)
export const Stack: React.FC<{ x: number; y: number; names: string[]; w?: number; h?: number; sway?: number; opacity?: number; rgb?: (i: number) => string }> = ({ x, y, names, w = 150, h = 34, sway = 0, opacity = 1, rgb }) => (
  <>
    {names.map((n, i) => (
      <Book key={i} x={x + sway * i * 1.5 + (random(`st${i}`) - 0.5) * 12} y={y - h / 2 - i * (h - 2)} w={w} h={h} name={n} rot={(random(`sr${i}`) - 0.5) * 6 + sway * 0.4} opacity={opacity} rgb={rgb ? rgb(i) : ["120, 130, 150", "150, 120, 110", "110, 140, 120", "140, 130, 100"][i % 4]} />
    ))}
  </>
);

// a school desk with a sign over it
export const Desk: React.FC<{ x: number; floor: number; w?: number; label: string; k?: number; rgb?: string; glow?: number }> = ({ x, floor, w = 360, label, k = 1, rgb = DIM, glow = 0 }) => {
  const top = floor - 150;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: k }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <rect x={x - w / 2} y={top} width={w} height={16} rx={4} fill="rgba(70,74,88,0.95)" stroke={`rgba(${rgb},0.8)`} strokeWidth={2} />
        <line x1={x - w / 2 + 24} y1={top + 16} x2={x - w / 2 + 24} y2={floor} stroke="rgba(120,126,140,0.8)" strokeWidth={8} />
        <line x1={x + w / 2 - 24} y1={top + 16} x2={x + w / 2 - 24} y2={floor} stroke="rgba(120,126,140,0.8)" strokeWidth={8} />
      </svg>
      {label && <div style={{ position: "absolute", left: x, top: top - 330, transform: "translateX(-50%)", padding: "10px 28px", border: `3px solid rgb(${rgb})`, borderRadius: 10, background: "rgba(10,12,16,0.9)", fontSize: 44, fontWeight: 900, letterSpacing: 6, color: `rgb(${rgb})`, whiteSpace: "nowrap", boxShadow: `0 0 ${10 + 30 * glow}px rgba(${rgb},${0.3 + 0.5 * glow})` }}>{label}</div>}
    </div>
  );
};

// a slip of paper stuck on (x, y)
export const Slip: React.FC<{ x: number; y: number; text: string; k?: number; rot?: number; s?: number }> = ({ x, y, text, k = 1, rot = 0, s = 1 }) =>
  k <= 0.01 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: Math.min(1, k), padding: "8px 18px", background: `rgba(${PAPER},0.96)`, borderRadius: 3, boxShadow: "0 4px 10px rgba(0,0,0,0.5)", fontSize: 30, fontWeight: 900, color: "rgb(30,30,36)", whiteSpace: "nowrap" }}>
      <div style={{ position: "absolute", left: "50%", top: -8, width: 40, height: 14, marginLeft: -20, background: "rgba(220,200,140,0.7)", transform: "rotate(-4deg)" }} />
      {text}
    </div>
  );

// a rain cloud; `rain` 0..1; words fall as some of the drops; drops that
// land within [ux0, ux1] stop at uy (the umbrella)
export const RainCloud: React.FC<{ x: number; y: number; w: number; frame: number; k?: number; rain?: number; words?: string[]; umbrella?: { x0: number; x1: number; y: number }; floor: number; flash?: number }> = ({ x, y, w, frame, k = 1, rain = 1, words = [], umbrella, floor, flash = 0 }) => {
  if (k <= 0.01) return null;
  const drops = 70;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: k }}>
      {rain > 0 &&
        Array.from({ length: drops }, (_, i) => {
          if (random(`rk${i}`) > rain) return null;
          const dx = x + (random(`rx${i}`) - 0.5) * w;
          const period = 28 + 14 * random(`rp${i}`);
          const u = ((frame + random(`ro${i}`) * period) % period) / period;
          const top = y + 40;
          const stop = umbrella && dx > umbrella.x0 && dx < umbrella.x1 ? umbrella.y : floor;
          const dy = top + (floor - top) * u;
          if (dy > stop) return null;
          const word = i % 9 === 0 ? words[(i / 9) % Math.max(1, words.length)] : undefined;
          return word ? (
            <text key={i} x={dx} y={dy} textAnchor="middle" fontSize={26} fontWeight={800} fill={`rgba(${COLD},0.75)`}>{word}</text>
          ) : (
            <line key={i} x1={dx} y1={dy} x2={dx - 4} y2={dy + 24} stroke={`rgba(${COLD},0.55)`} strokeWidth={2.5} strokeLinecap="round" />
          );
        })}
      {flash > 0 && <rect x={0} y={0} width={1920} height={1080} fill={`rgba(220,230,255,${0.25 * flash})`} />}
      {[[-0.32, 0, 0.26], [-0.1, -0.12, 0.3], [0.14, -0.06, 0.28], [0.34, 0.04, 0.22], [0.02, 0.08, 0.3]].map(([ox, oy, r], i) => (
        <circle key={i} cx={x + ox * w} cy={y + oy * w * 0.5} r={r * w * 0.5} fill="rgba(40,44,56,0.96)" stroke={`rgba(${COLD},${0.25 + 0.5 * flash})`} strokeWidth={3} />
      ))}
    </svg>
  );
};

// an umbrella, the handle at (x, y); `open` 0..1
export const Umbrella: React.FC<{ x: number; y: number; r?: number; open?: number; rgb?: string; tilt?: number }> = ({ x, y, r = 130, open = 1, rgb = GOLD, tilt = 0 }) => {
  const h = 200;
  const top = { x: x, y: y - h };
  const rr = r * (0.15 + 0.85 * open);
  const sag = 40 * open;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", filter: `drop-shadow(0 0 14px rgba(${rgb},0.6))` }}>
      <g transform={`rotate(${tilt} ${x} ${y})`}>
        <line x1={x} y1={y} x2={top.x} y2={top.y - 10} stroke={`rgb(${rgb})`} strokeWidth={5} />
        <path d={`M${x} ${y} q0 18 -16 18`} stroke={`rgb(${rgb})`} strokeWidth={5} fill="none" />
        <path d={`M${top.x - rr} ${top.y + sag} Q${top.x} ${top.y - 70 * open - 10} ${top.x + rr} ${top.y + sag} Q${top.x + rr * 0.5} ${top.y + sag - 16} ${top.x} ${top.y + sag} Q${top.x - rr * 0.5} ${top.y + sag - 16} ${top.x - rr} ${top.y + sag} Z`} fill={`rgba(${rgb},0.85)`} stroke={`rgb(${rgb})`} strokeWidth={3} />
      </g>
    </svg>
  );
};
export const umbrellaTop = (y: number) => y - 200 - 30;
