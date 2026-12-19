import React from "react";

// 《身份》's picture: the same dark theatre and stick figure as 《欲望》
// (../desire/contract.tsx) — a row of alarm clocks rung and slapped quiet, a
// desk where the phone's light stretches his shadow long, a ballot box he
// drops his votes into, two doors (我在戒烟 · 我不抽烟), and a lit door he
// walks through.

export const GOLD = "255, 196, 110";
export const GREY = "150, 156, 166";
export const PHONE = "120, 170, 255";
export { FLOOR } from "../desire/contract";

const mix = (a: string, b: string, k: number) => {
  const pa = a.split(",").map(Number), pb = b.split(",").map(Number);
  return pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(", ");
};
export const greyToGold = (k: number) => mix("150, 156, 166", "255, 210, 130", k);

// an alarm clock; `ring` shakes it, `off` is slapped quiet (dim, pressed)
export const Alarm: React.FC<{ x: number; y: number; size?: number; ring?: number; off?: number; frame: number }> = ({ x, y, size = 90, ring = 0, off = 0, frame }) => {
  const shake = ring * Math.sin(frame * 2.6) * 9;
  const c = off > 0.5 ? "rgba(150,156,166,0.55)" : `rgb(${GOLD})`;
  const press = off * 0.12;
  return (
    <svg width={size * 1.6} height={size * 1.6} viewBox="-80 -80 160 160" style={{ position: "absolute", left: x - size * 0.8, top: y - size * 0.8, transform: `rotate(${shake}deg) scaleY(${1 - press})`, transformOrigin: "50% 100%", overflow: "visible", filter: off > 0.5 ? undefined : `drop-shadow(0 0 ${8 + 16 * ring}px rgba(${GOLD},0.8))` }}>
      <g fill="none" stroke={c} strokeWidth={6} strokeLinecap="round">
        <circle cx={0} cy={6} r={44} fill="#07090c" />
        <path d="M-44 -30 A22 22 0 0 1 -18 -48 Z M44 -30 A22 22 0 0 0 18 -48 Z" fill={c} />
        <path d="M0 6 L0 -20 M0 6 L18 16" />
        <path d="M-30 46 L-40 62 M30 46 L40 62" />
        <path d="M-10 -56 L10 -56" strokeWidth={10} />
      </g>
      {ring > 0.2 &&
        [-1, 1].map((d) => (
          <g key={d} stroke={`rgba(${GOLD},${ring})`} strokeWidth={4} strokeLinecap="round">
            <path d={`M${d * 58} -18 L${d * 70} -26 M${d * 62} 2 L${d * 76} 2 M${d * 58} 22 L${d * 70} 30`} />
          </g>
        ))}
    </svg>
  );
};

// the desk, a book (open 1 … shut 0), the phone on it (lit 0..1)
export const Desk: React.FC<{ x: number; top: number; book: number; lit: number }> = ({ x, top, book, lit }) => {
  const bw = 120 * (0.3 + 0.7 * book);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <rect x={x - 320} y={top} width={640} height={16} rx={4} fill="#2a2622" stroke="rgba(232,238,242,0.2)" />
        <line x1={x - 290} y1={top + 16} x2={x - 290} y2={top + 200} stroke="#2a2622" strokeWidth={14} />
        <line x1={x + 290} y1={top + 16} x2={x + 290} y2={top + 200} stroke="#2a2622" strokeWidth={14} />
        {/* the book */}
        <g transform={`translate(${x - 170} ${top})`}>
          <path d={`M0 0 L${-bw} ${-14 * book - 4} L${-bw} -4 Z`} fill="rgb(236,220,190)" />
          <path d={`M0 0 L${bw} ${-14 * book - 4} L${bw} -4 Z`} fill="rgb(226,208,176)" />
          <rect x={-bw} y={-8} width={bw * 2} height={8} fill="rgb(150,60,50)" />
        </g>
      </svg>
      {lit > 0 && <div style={{ position: "absolute", left: x + 140, top: top - 10, width: 100, height: 14, borderRadius: 4, background: `rgba(${PHONE},${0.4 + 0.6 * lit})`, boxShadow: `0 -10px 60px rgba(${PHONE},${0.8 * lit})` }} />}
    </>
  );
};

// the ballot box: a slot on top, a little window of votes inside
export const BallotBox: React.FC<{ x: number; y: number; votes: number; glow?: number }> = ({ x, y, votes, glow = 0.6 }) => (
  <div style={{ position: "absolute", left: x - 180, top: y, width: 360, height: 300 }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: "linear-gradient(180deg, rgba(40,36,30,0.95), rgba(18,16,14,0.95))", border: `3px solid rgba(${GOLD},0.7)`, boxShadow: `0 0 ${50 * glow}px rgba(${GOLD},${0.4 * glow})` }} />
    <div style={{ position: "absolute", left: 100, right: 100, top: -6, height: 12, borderRadius: 6, background: "#000", border: `2px solid rgba(${GOLD},0.8)` }} />
    <div style={{ position: "absolute", left: 50, right: 50, top: 70, height: 150, borderRadius: 6, background: "rgba(0,0,0,0.5)", border: "1px solid rgba(232,238,242,0.2)", overflow: "hidden" }}>
      {Array.from({ length: Math.floor(votes) }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: 10 + ((i * 37) % 200), bottom: 4 + Math.floor((i * 37) / 200) * 18, width: 44, height: 26, background: "rgb(245,236,214)", transform: `rotate(${((i * 53) % 40) - 20}deg)` }} />
      ))}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, textAlign: "center", fontSize: 30, fontWeight: 900, letterSpacing: 16, color: `rgb(${GOLD})` }}>投 票 箱</div>
  </div>
);

export const Slip: React.FC<{ x: number; y: number; text: string; rot?: number; opacity?: number; s?: number }> = ({ x, y, text, rot = 0, opacity = 1, s = 1 }) => (
  <div style={{ position: "absolute", left: x - 70 * s, top: y - 34 * s, width: 140 * s, height: 68 * s, borderRadius: 4, background: "rgb(248,240,220)", boxShadow: `0 0 20px rgba(${GOLD},0.6)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 * s, fontWeight: 900, color: "#3a2410", transform: `rotate(${rot}deg)`, opacity }}>
    <span style={{ position: "absolute", left: 8 * s, top: 4 * s, fontSize: 14 * s, color: "#8a6a40" }}>一票</span>
    {text}
  </div>
);

// a door: frame, a label over it; `open` swings the leaf; `light` what's
// behind it (rgb) and how bright; children are drawn inside the doorway
export const Door: React.FC<{ x: number; floor: number; w?: number; h?: number; label?: string; open?: number; light?: number; rgb?: string; dim?: number; children?: React.ReactNode }> = ({ x, floor, w = 360, h = 560, label, open = 1, light = 0.3, rgb = GOLD, dim = 0, children }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: floor - h, width: w, height: h, opacity: 1 - 0.7 * dim }}>
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: `radial-gradient(ellipse at 50% 70%, rgba(${rgb},${0.55 * light}), rgba(${rgb},${0.12 * light}) 60%, rgba(6,8,12,0.95))`, boxShadow: `0 0 ${120 * light}px rgba(${rgb},${0.5 * light})` }}>{children}</div>
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, background: "linear-gradient(90deg, #1a1714, #2a2520)", border: "2px solid rgba(232,238,242,0.25)", transformOrigin: "0% 50%", transform: `perspective(1400px) rotateY(${-80 * open}deg)` }}>
      <div style={{ position: "absolute", right: 30, top: h / 2, width: 16, height: 16, borderRadius: 8, background: `rgb(${GOLD})` }} />
    </div>
    <div style={{ position: "absolute", left: -14, right: -14, top: -14, bottom: 0, border: "8px solid rgba(232,238,242,0.35)", borderBottom: "none", pointerEvents: "none" }} />
    {label && <div style={{ position: "absolute", left: -60, right: -60, top: -78, textAlign: "center", fontSize: 40, fontWeight: 900, letterSpacing: 4, color: "rgb(240,244,248)" }}>{label}</div>}
  </div>
);
