import React from "react";
import { Stick } from "../desire/contract";

// 《边界感》's picture: the dark theatre and stick figures of 《欲望》 /
// 《注意力》 — hands reaching in from the dark and chat bubbles crowding
// round him; a week grid filling with other people's errands; his own small
// desk shoved into the corner; a glowing cake of time cut away slice by
// slice; four words, 这次不行, the only light on the screen; and a warm ring
// he draws round himself, with a book, his family and a little path inside.

export const GOLD = "255, 206, 120";
export const WARM = "255, 180, 110";
export const DIM = "130, 136, 148";
export const RED = "226, 62, 62";
export const ASK = "150, 170, 200"; // the cold grey-blue of other people's asks

// an arm reaching in from (x0, y0) toward (x1, y1); `k` 0–1 is how far
export const Hand: React.FC<{ x0: number; y0: number; x1: number; y1: number; k: number; w?: number; rgb?: string; opacity?: number }> = ({ x0, y0, x1, y1, k, w = 14, rgb = ASK, opacity = 1 }) => {
  if (k <= 0) return null;
  const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k;
  const a = Math.atan2(y1 - y0, x1 - x0);
  const fx = Math.cos(a), fy = Math.sin(a), nx = -fy, ny = fx;
  const mx = (x0 + x) / 2 + nx * 30, my = (y0 + y) / 2 + ny * 30;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity }}>
      <path d={`M ${x0} ${y0} Q ${mx} ${my} ${x} ${y}`} stroke={`rgba(${rgb},0.85)`} strokeWidth={w} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px rgba(${rgb},0.5))` }} />
      <circle cx={x} cy={y} r={w * 1.3} fill={`rgba(${rgb},0.9)`} />
      {[-0.6, -0.2, 0.2, 0.6].map((d) => (
        <line key={d} x1={x} y1={y} x2={x + (fx + nx * d) * w * 2.6} y2={y + (fy + ny * d) * w * 2.6} stroke={`rgba(${rgb},0.9)`} strokeWidth={w * 0.5} strokeLinecap="round" />
      ))}
    </svg>
  );
};

// a request bubble (cold grey-blue; other people's)
export const Ask: React.FC<{ x: number; y: number; text: string; k?: number; s?: number; rgb?: string; dark?: boolean }> = ({ x, y, text, k = 1, s = 1, rgb = ASK, dark }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, opacity: k, padding: "12px 24px", borderRadius: 24, background: dark ? "rgba(20,24,32,0.95)" : `rgba(${rgb},0.95)`, border: dark ? `2px solid rgba(${rgb},0.8)` : undefined, color: dark ? `rgb(${rgb})` : "rgb(16,20,28)", fontSize: 32, fontWeight: 900, whiteSpace: "nowrap", boxShadow: `0 0 24px rgba(${rgb},0.45)` }}>
      {text}
      <div style={{ position: "absolute", left: 24, bottom: -14, width: 0, height: 0, borderLeft: "12px solid transparent", borderRight: "12px solid transparent", borderTop: `16px solid ${dark ? `rgba(${rgb},0.8)` : `rgba(${rgb},0.95)`}` }} />
    </div>
  );

// a week grid: 7 days × `rows`; cells[i] = { k (0–1 filled), text, own }
export type Cell = { k: number; text?: string; own?: boolean };
export const Week: React.FC<{ x: number; y: number; cells: Cell[]; rows?: number; cw?: number; ch?: number; k?: number; s?: number; hot?: number[] }> = ({ x, y, cells, rows = 2, cw = 110, ch = 84, k = 1, s = 1, hot = [] }) => {
  const days = ["一", "二", "三", "四", "五", "六", "日"];
  const W = cw * 7, H = ch * rows + 44;
  return (
    <div style={{ position: "absolute", left: x - W / 2, top: y - H / 2, width: W, height: H, opacity: k, transform: `scale(${s})`, transformOrigin: "50% 50%" }}>
      {days.map((d, i) => <div key={d} style={{ position: "absolute", left: i * cw, top: 0, width: cw, textAlign: "center", fontSize: 26, fontWeight: 900, color: i >= 5 ? `rgb(${GOLD})` : `rgb(${DIM})` }}>{d}</div>)}
      {Array.from({ length: 7 * rows }, (_, i) => {
        const c = cells[i] ?? { k: 0 };
        const col = c.own ? GOLD : RED;
        return (
          <div key={i} style={{ position: "absolute", left: (i % 7) * cw + 4, top: 40 + Math.floor(i / 7) * ch + 4, width: cw - 8, height: ch - 8, borderRadius: 8, border: `2px solid rgba(${DIM},0.5)`, background: `rgba(${col},${0.75 * c.k})`, boxShadow: c.k > 0 ? `0 0 ${16 * c.k * (hot.includes(i) ? 2 : 1)}px rgba(${col},${0.6 * c.k})` : undefined, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 900, color: "rgb(255,244,236)", transform: `scale(${1 + 0.12 * Math.max(0, 1 - Math.abs(c.k - 0.6) * 3)})` }}>
            <span style={{ opacity: c.k }}>{c.text}</span>
          </div>
        );
      })}
    </div>
  );
};

// his own small desk with a lamp and a notebook
export const Desk: React.FC<{ x: number; floor: number; s?: number; k?: number; lamp?: number; rot?: number }> = ({ x, floor, s = 1, k = 1, lamp = 1, rot = 0 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g transform={`translate(${x} ${floor}) rotate(${rot}) scale(${s})`}>
      <ellipse cx={0} cy={-170} rx={160} ry={120} fill={`rgba(${WARM},${0.18 * lamp})`} />
      <rect x={-110} y={-110} width={220} height={14} rx={4} fill={`rgba(${GOLD},0.85)`} />
      <rect x={-96} y={-96} width={10} height={96} fill={`rgba(${GOLD},0.7)`} />
      <rect x={86} y={-96} width={10} height={96} fill={`rgba(${GOLD},0.7)`} />
      <rect x={-70} y={-126} width={80} height={16} rx={3} fill="rgb(236,232,222)" />
      <line x1={50} y1={-110} x2={70} y2={-190} stroke={`rgba(${GOLD},0.8)`} strokeWidth={5} />
      <path d="M 50 -200 L 96 -200 L 82 -178 L 64 -178 Z" fill={`rgba(${WARM},${0.4 + 0.6 * lamp})`} />
    </g>
  </svg>
);

// the cake of time: a glowing disc; `cut[i]` (0–1) is how far slice i has
// been pulled away; `n` slices; the last slice is never cut (自己的)
export const Cake: React.FC<{ x: number; y: number; r?: number; n?: number; cut: number[]; labels: string[]; k?: number; own?: string; ownK?: number }> = ({ x, y, r = 230, n = 8, cut, labels, k = 1, own = "自己", ownK = 0 }) => {
  const step = (Math.PI * 2) / n;
  const slice = (i: number) => {
    const a0 = -Math.PI / 2 + i * step, a1 = a0 + step;
    return `M 0 0 L ${Math.cos(a0) * r} ${Math.sin(a0) * r} A ${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`;
  };
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k, overflow: "visible" }}>
      <defs>
        <radialGradient id="cake">
          <stop offset="0" stopColor="rgb(255,240,200)" />
          <stop offset="1" stopColor={`rgb(${GOLD})`} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r + 6} fill="none" stroke={`rgba(${DIM},0.5)`} strokeWidth={3} strokeDasharray="10 10" />
      {Array.from({ length: n }, (_, i) => {
        const c = cut[i] ?? 0;
        const am = -Math.PI / 2 + (i + 0.5) * step;
        const d = c * 380;
        const tx = x + Math.cos(am) * d, ty = y + Math.sin(am) * d * 0.8 + c * c * 120;
        const isOwn = i === n - 1;
        return (
          <g key={i} transform={`translate(${tx} ${ty}) rotate(${c * 40 * (i % 2 ? 1 : -1)})`} opacity={1 - Math.min(1, Math.max(0, c - 0.35) / 0.5)}>
            <path d={slice(i)} fill={isOwn ? `rgb(255,226,170)` : "url(#cake)"} stroke="rgb(20,20,24)" strokeWidth={4} style={{ filter: `drop-shadow(0 0 ${isOwn ? 10 + 30 * ownK : 14}px rgba(${GOLD},0.7))` }} />
            <text x={Math.cos(am) * r * 0.62} y={Math.sin(am) * r * 0.62 + 12} textAnchor="middle" fontSize={34} fontWeight={900} fill={isOwn ? `rgb(${RED})` : "rgb(60,40,24)"} opacity={isOwn ? ownK : c > 0 ? 1 : 0}>{isOwn ? own : labels[i]}</text>
          </g>
        );
      })}
    </svg>
  );
};

// the ring he draws round himself: `k` 0–1 how much of it is drawn
export const Ring: React.FC<{ x: number; floor: number; rx?: number; ry?: number; k: number; glow?: number }> = ({ x, floor, rx = 420, ry = 110, k, glow = 1 }) => {
  const C = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  return (
    <>
      <div style={{ position: "absolute", left: x - rx, top: floor - ry, width: rx * 2, height: ry * 2, borderRadius: "50%", background: `radial-gradient(rgba(${WARM},${0.3 * k * glow}), rgba(${WARM},${0.08 * k * glow}) 70%, rgba(${WARM},0) 100%)` }} />
      <div style={{ position: "absolute", left: x - rx * 1.1, top: floor - ry * 5, width: rx * 2.2, height: ry * 6, borderRadius: "50%", background: `radial-gradient(ellipse at 50% 80%, rgba(${WARM},${0.16 * k * glow}), rgba(${WARM},0) 65%)` }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={x} cy={floor} rx={rx} ry={ry} fill="none" stroke={`rgb(${GOLD})`} strokeWidth={6} strokeDasharray={`${C * k} ${C}`} transform={`rotate(180 ${x} ${floor})`} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 ${12 + 18 * glow}px rgba(${WARM},0.95))` }} />
      </svg>
    </>
  );
};

// what's inside the ring: a book, his family, a little path
export const Book: React.FC<{ x: number; y: number; k?: number; s?: number }> = ({ x, y, k = 1, s = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: `drop-shadow(0 0 14px rgba(${GOLD},0.7))` }}>
      <path d="M 0 0 Q -40 -16 -80 -6 L -80 44 Q -40 34 0 50 Z" fill="rgb(250,236,206)" stroke={`rgb(${GOLD})`} strokeWidth={3} />
      <path d="M 0 0 Q 40 -16 80 -6 L 80 44 Q 40 34 0 50 Z" fill="rgb(244,228,196)" stroke={`rgb(${GOLD})`} strokeWidth={3} />
      {[8, 18, 28].map((yy) => <line key={yy} x1={-66} y1={yy} x2={-14} y2={yy + 4} stroke="rgba(120,90,60,0.6)" strokeWidth={3} />)}
    </g>
  </svg>
);
export const Family: React.FC<{ x: number; floor: number; k?: number; s?: number }> = ({ x, floor, k = 1, s = 0.6 }) => (
  <div style={{ position: "absolute", inset: 0, opacity: k }}>
    <Stick x={x} floor={floor} s={s} smile={0.9} ink="255, 230, 196" rgb={WARM} glow={0.7} handR={{ x: 40, y: 70 }} />
    <Stick x={x + 70 * s} floor={floor} s={s * 0.62} smile={0.9} look={0.3} ink="255, 230, 196" rgb={WARM} glow={0.7} handL={{ x: -30, y: 40 }} />
  </div>
);
export const Path: React.FC<{ x: number; floor: number; k?: number; to?: { x: number; y: number } }> = ({ x, floor, k = 1, to = { x: 1840, y: 600 } }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <path d={`M ${x} ${floor} C ${x + 200} ${floor - 30}, ${to.x - 300} ${to.y + 60}, ${to.x} ${to.y}`} stroke={`rgba(${WARM},0.35)`} strokeWidth={60} fill="none" strokeLinecap="round" />
    <path d={`M ${x} ${floor} C ${x + 200} ${floor - 30}, ${to.x - 300} ${to.y + 60}, ${to.x} ${to.y}`} stroke={`rgba(${GOLD},0.85)`} strokeWidth={3} strokeDasharray="14 16" fill="none" />
  </svg>
);
export const pathAt = (x: number, floor: number, u: number, to = { x: 1840, y: 600 }) => {
  const b = (a: number, p: number, q: number, d: number) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * p + 3 * (1 - u) * u * u * q + u ** 3 * d;
  return { x: b(x, x + 200, to.x - 300, to.x), y: b(floor, floor - 30, to.y + 60, to.y) };
};
