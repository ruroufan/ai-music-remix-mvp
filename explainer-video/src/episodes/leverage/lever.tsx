import React from "react";
import { FLOOR } from "../desire/contract";

// 《杠杆》's picture: the dark theatre and stick figures of 《欲望》 / 《方向》 —
// a boulder pushed uphill; a man running on a clock's hand next to a man
// asleep under rising view counts and coins; four levers, two in chains;
// a publish button whose beam copies itself out into the dark; and the
// boulder turned into a seesaw — one light push and the far end flies up.

export const GOLD = "255, 200, 110";
export const DIM = "130, 136, 148";
export const INK = "232, 236, 242";
export const STONE = "120, 112, 104";
export { FLOOR };

// a boulder, rolling (`spin` degrees)
export const Boulder: React.FC<{ x: number; y: number; r: number; spin?: number; opacity?: number }> = ({ x, y, r, spin = 0, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity, overflow: "visible" }}>
    <g transform={`translate(${x} ${y}) rotate(${spin})`}>
      <path d={`M${-r} 0 Q${-r * 0.95} ${-r * 0.9} ${-r * 0.1} ${-r} Q${r * 0.8} ${-r * 0.95} ${r} ${-r * 0.1} Q${r * 1.02} ${r * 0.85} ${r * 0.1} ${r} Q${-r * 0.9} ${r * 0.95} ${-r} 0 Z`} fill={`rgb(${STONE})`} stroke="rgba(200,190,180,0.6)" strokeWidth={4} />
      <path d={`M${-r * 0.5} ${-r * 0.3} Q${-r * 0.2} ${-r * 0.5} ${r * 0.1} ${-r * 0.35} M${r * 0.2} ${r * 0.3} Q${r * 0.45} ${r * 0.15} ${r * 0.55} ${r * 0.4} M${-r * 0.4} ${r * 0.45} L${-r * 0.15} ${r * 0.3}`} stroke="rgba(40,36,32,0.6)" strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={-r * 0.35} cy={-r * 0.45} rx={r * 0.25} ry={r * 0.12} fill="rgba(255,255,255,0.12)" />
    </g>
  </svg>
);

// a wall clock; the minute hand turns with `t` (turns)
export const BigClock: React.FC<{ x: number; y: number; r: number; t: number; opacity?: number }> = ({ x, y, r, t, opacity = 1 }) => {
  const a = t * 2 * Math.PI;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity }}>
      <circle cx={x} cy={y} r={r} fill="rgba(14,16,22,0.9)" stroke="rgba(200,206,220,0.6)" strokeWidth={5} />
      {Array.from({ length: 12 }, (_, i) => {
        const b = (i / 12) * 2 * Math.PI;
        return <line key={i} x1={x + Math.sin(b) * r * 0.84} y1={y - Math.cos(b) * r * 0.84} x2={x + Math.sin(b) * r * 0.95} y2={y - Math.cos(b) * r * 0.95} stroke="rgba(200,206,220,0.6)" strokeWidth={i % 3 ? 3 : 6} />;
      })}
      <line x1={x} y1={y} x2={x + Math.sin(a / 12) * r * 0.5} y2={y - Math.cos(a / 12) * r * 0.5} stroke="rgba(220,226,236,0.85)" strokeWidth={10} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.sin(a) * r * 0.82} y2={y - Math.cos(a) * r * 0.82} stroke="rgba(220,226,236,0.95)" strokeWidth={7} strokeLinecap="round" />
      <circle cx={x} cy={y} r={10} fill="rgba(220,226,236,0.95)" />
    </svg>
  );
};

// a coin
export const Coin: React.FC<{ x: number; y: number; r?: number; opacity?: number; spin?: number }> = ({ x, y, r = 22, opacity = 1, spin = 0 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, opacity, transform: `scaleX(${0.35 + 0.65 * Math.abs(Math.cos(spin))})`, background: `radial-gradient(circle at 35% 35%, rgb(255,236,170), rgb(${GOLD}) 55%, rgb(190,130,50))`, boxShadow: `0 0 18px rgba(${GOLD},0.7)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: r * 1.1, fontWeight: 900, color: "rgba(120,70,20,0.8)" }}>¥</div>
);

// a pill: ▶ and a count
export const Views: React.FC<{ x: number; y: number; n: number; opacity?: number; s?: number }> = ({ x, y, n, opacity = 1, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, opacity, display: "flex", alignItems: "center", gap: 10, padding: "6px 16px", borderRadius: 20, border: `2px solid rgba(${GOLD},0.8)`, background: "rgba(10,12,16,0.85)", fontFamily: "monospace", fontSize: 28, color: `rgb(${GOLD})`, whiteSpace: "nowrap" }}>
    <svg width={20} height={22}><path d="M2 2 L18 11 L2 20 Z" fill={`rgb(${GOLD})`} /></svg>
    {n >= 10000 ? `${(n / 10000).toFixed(1)}万` : Math.round(n)}
  </div>
);

// the four kinds of lever: a beam on a fulcrum with its sign over it
export type LeverKind = "people" | "money" | "code" | "media";
export const LeverIcon: React.FC<{ kind: LeverKind; x: number; y: number; size?: number; rgb?: string }> = ({ kind, x, y, size = 110, rgb = GOLD }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, overflow: "visible" }}>
    <g fill="none" stroke={`rgb(${rgb})`} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
      {kind === "people" && [-26, 0, 26].map((dx, i) => (
        <g key={i} transform={`translate(${dx} ${i === 1 ? -6 : 4})`}>
          <circle cx={0} cy={-14} r={9} />
          <path d="M-14 24 Q-14 0 0 0 Q14 0 14 24" />
        </g>
      ))}
      {kind === "money" && (
        <>
          <path d="M-12 -30 L12 -30 L6 -18 Q34 -6 30 18 Q26 36 0 36 Q-26 36 -30 18 Q-34 -6 -6 -18 Z" />
          <path d="M-8 2 L0 12 L8 2 M0 12 L0 26 M-8 18 L8 18" />
        </>
      )}
      {kind === "code" && (
        <>
          <path d="M-18 -20 L-38 0 L-18 20 M18 -20 L38 0 L18 20" />
          <path d="M8 -30 L-8 30" />
        </>
      )}
      {kind === "media" && (
        <>
          <rect x={-38} y={-28} width={76} height={56} rx={12} />
          <path d="M-10 -14 L16 0 L-10 14 Z" fill={`rgb(${rgb})`} />
        </>
      )}
    </g>
  </svg>
);

// a lever: a fulcrum and a beam tipped by `tilt` (radians, + = right end up)
export const Lever: React.FC<{ x: number; floor: number; len: number; tilt: number; rgb: string; glow?: number; opacity?: number }> = ({ x, floor, len, tilt, rgb, glow = 0, opacity = 1 }) => {
  const py = floor - 70;
  const dx = Math.cos(tilt) * len / 2, dy = Math.sin(tilt) * len / 2;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity, overflow: "visible", filter: glow > 0 ? `drop-shadow(0 0 ${20 * glow}px rgba(${rgb},${0.9 * glow}))` : undefined }}>
      <path d={`M${x} ${py} L${x - 46} ${floor} L${x + 46} ${floor} Z`} fill="rgba(20,22,28,0.95)" stroke={`rgba(${rgb},0.8)`} strokeWidth={4} strokeLinejoin="round" />
      <line x1={x - dx} y1={py + dy} x2={x + dx} y2={py - dy} stroke={`rgb(${rgb})`} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};
// the two ends of that lever's beam
export const leverEnds = (x: number, floor: number, len: number, tilt: number) => {
  const py = floor - 70, dx = Math.cos(tilt) * len / 2, dy = Math.sin(tilt) * len / 2;
  return { left: { x: x - dx, y: py + dy - 7 }, right: { x: x + dx, y: py - dy - 7 } };
};

// the publish button
export const PublishButton: React.FC<{ x: number; y: number; press: number; glow: number }> = ({ x, y, press, glow }) => (
  <div style={{ position: "absolute", left: x - 90, top: y - 40 + 8 * press, width: 180, height: 80, borderRadius: 40, background: `linear-gradient(180deg, rgb(255,${Math.round(150 + 60 * glow)},90), rgb(220,110,40))`, boxShadow: `0 ${10 - 8 * press}px 0 rgb(120,60,20), 0 0 ${20 + 60 * glow}px rgba(${GOLD},${0.4 + 0.5 * glow})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900, letterSpacing: 8, color: "rgb(40,20,8)" }}>发布</div>
);

// beams of light from (x, y) fanning out to the right, `n` of them, each
// reaching `reach` (0..1); seeded spread
export const Rays: React.FC<{ x: number; y: number; n: number; reach: number; frame: number; opacity?: number }> = ({ x, y, n, reach, frame, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity, mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, i) => {
      const u = n === 1 ? 0.5 : i / (n - 1);
      const a = (-0.55 + 1.1 * ((u * 0.618 * 7 + i * 0.13) % 1)) * (n === 1 ? 0 : 1);
      const L = (700 + ((i * 131) % 500)) * reach;
      const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L * 0.75;
      const pulse = 0.5 + 0.5 * Math.sin(frame / 5 + i);
      return (
        <g key={i}>
          <line x1={x} y1={y} x2={ex} y2={ey} stroke={`rgba(${GOLD},${(n > 40 ? 0.25 : 0.55) * (0.6 + 0.4 * pulse)})`} strokeWidth={n > 40 ? 2 : 4} strokeLinecap="round" />
          {reach > 0.95 && <circle cx={ex} cy={ey} r={n > 40 ? 4 : 8} fill={`rgba(255,236,190,${0.6 + 0.4 * pulse})`} />}
        </g>
      );
    })}
  </svg>
);

// an exponential curve drawn on to `k`, with axes
export const Curve: React.FC<{ x: number; y: number; w: number; h: number; k: number; opacity?: number }> = ({ x, y, w, h, k, opacity = 1 }) => {
  const pts = Array.from({ length: 60 }, (_, i) => {
    const u = (i / 59) * k;
    return `${x + u * w},${y - h * (Math.exp(4 * u) - 1) / (Math.exp(4) - 1)}`;
  }).join(" ");
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity }}>
      <path d={`M${x} ${y - h - 20} L${x} ${y} L${x + w + 20} ${y}`} stroke="rgba(200,206,220,0.5)" strokeWidth={3} fill="none" />
      <polyline points={pts} fill="none" stroke={`rgb(${GOLD})`} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 14px rgba(${GOLD},0.9))` }} />
    </svg>
  );
};
