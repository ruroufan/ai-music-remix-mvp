import React from "react";
import { random } from "remotion";

// 《三件就够》's picture: the dark theatre and stick figures of 《欲望》 /
// 《身体》 — a long goal list hanging in front of him; its words turning into
// little figures that pull him every way; a drawer shutting on it and dust
// settling; ten lights chopped to pieces and three that grow; a running shoe,
// a coin and a family round a table; the list blown to scraps and three small
// cards in his hands, each getting its red tick.

export const GOLD = "255, 206, 120";
export const WARM = "255, 180, 110";
export const DIM = "130, 136, 148";
export const RED = "226, 62, 62";
export const PAPER = "240, 234, 220";

export const GOALS = ["减肥", "存钱", "学英语", "升职", "旅行", "早睡早起", "读书", "健身", "考证", "副业"];

// the long list: paper at (x, y) top-left, `n` lines written (0–10); `grey`
// greys it out, `cross` 0–1 puts a red ✕ over it
export const BigList: React.FC<{ x: number; y: number; n: number; k?: number; grey?: number; rot?: number; lit?: number[]; gone?: number[]; scale?: number }> = ({ x, y, n, k = 1, grey = 0, rot = 0, lit = [], gone = [], scale = 1 }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: 300, height: 560, opacity: k, transform: `rotate(${rot}deg) scale(${scale})`, transformOrigin: "50% 0", background: `rgb(${PAPER})`, borderRadius: 6, boxShadow: `0 0 ${40 * (1 - grey)}px rgba(${PAPER},0.35)`, filter: `grayscale(${grey}) brightness(${1 - 0.45 * grey})` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 18, textAlign: "center", fontSize: 30, fontWeight: 900, color: "rgb(40,36,32)", letterSpacing: 6 }}>年度目标</div>
      {GOALS.map((g, i) => {
        const w = Math.max(0, Math.min(1, n - i));
        if (w <= 0) return null;
        const on = lit.includes(i), off = gone.includes(i);
        return (
          <div key={g} style={{ position: "absolute", left: 30, top: 74 + i * 47, height: 40, width: 240, overflow: "hidden" }}>
            <div style={{ width: `${w * 100}%`, overflow: "hidden", whiteSpace: "nowrap", fontSize: 30, fontWeight: 800, color: off ? "rgba(40,36,32,0.15)" : on ? `rgb(${RED})` : "rgb(50,46,42)" }}>
              {i + 1}. {g}
            </div>
          </div>
        );
      })}
    </div>
  );

// a chest of drawers with the top drawer open by `open` (0–1)
export const Drawer: React.FC<{ x: number; floor: number; open: number; k?: number }> = ({ x, floor, open, k = 1 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity: k }}>
    <div style={{ position: "absolute", left: x - 180, top: floor - 300, width: 360, height: 300, background: "rgb(60,48,40)", border: "4px solid rgba(214,170,120,0.5)", boxSizing: "border-box" }}>
      {[1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 16, right: 16, top: 16 + i * 92, height: 80, border: "3px solid rgba(214,170,120,0.35)" }}><div style={{ position: "absolute", left: 140, top: 32, width: 50, height: 10, borderRadius: 4, background: "rgba(214,170,120,0.6)" }} /></div>)}
    </div>
    {/* the top drawer, sliding out towards the viewer (down and wider) */}
    <div style={{ position: "absolute", left: x - 164 - 30 * open, top: floor - 284 + 40 * open, width: 328 + 60 * open, height: 80 + 14 * open, background: "rgb(84,66,54)", border: "3px solid rgba(214,170,120,0.6)", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: "42%", top: 34, width: 56, height: 10, borderRadius: 4, background: "rgba(214,170,120,0.8)" }} />
    </div>
  </div>
);

// dust settling over (x, y) in a w-wide band; `t` frames since it started
export const Dust: React.FC<{ x: number; y: number; w: number; t: number; n?: number }> = ({ x, y, w, t, n = 40 }) =>
  t < 0 ? null : (
    <>
      {Array.from({ length: n }, (_, i) => {
        const px = x + (random(`dx${i}`) - 0.5) * w + Math.sin(t / 20 + i) * 10;
        const py = y - 220 + ((random(`dy${i}`) * 220 + t * (0.8 + random(`dv${i}`))) % 240);
        return <div key={i} style={{ position: "absolute", left: px, top: py, width: 4, height: 4, borderRadius: "50%", background: "rgba(200,196,188,0.7)", opacity: Math.min(1, t / 10) * 0.8 }} />;
      })}
    </>
  );

// a rope from a to b, slightly sagging
export const Rope: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; k?: number; taut?: number }> = ({ a, b, k = 1, taut = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <path d={`M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + 40 * (1 - taut)} ${b.x} ${b.y}`} stroke={`rgba(${PAPER},0.8)`} strokeWidth={3} fill="none" />
  </svg>
);

// a running shoe, centred on (x, y)
export const Shoe: React.FC<{ x: number; y: number; s?: number; k?: number }> = ({ x, y, s = 1, k = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: `drop-shadow(0 0 18px rgba(${GOLD},0.6))` }}>
      <path d="M -90 20 Q -92 -30 -60 -36 L -20 -40 Q 0 -10 40 -6 Q 86 0 92 20 Z" fill={`rgb(${GOLD})`} />
      <rect x={-94} y={18} width={190} height={16} rx={8} fill="rgb(240,234,220)" />
      {[-40, -26, -12].map((lx) => <line key={lx} x1={lx} y1={-36 + (lx + 40) * 0.3} x2={lx + 14} y2={-24 + (lx + 40) * 0.3} stroke="rgb(60,48,40)" strokeWidth={4} />)}
    </g>
  </svg>
);

// a family round a table: three stick silhouettes and a lamp's glow
export const Family: React.FC<{ x: number; y: number; s?: number; k?: number }> = ({ x, y, s = 1, k = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={`rgb(${GOLD})`} strokeWidth={6} strokeLinecap="round" fill="none" style={{ filter: `drop-shadow(0 0 14px rgba(${GOLD},0.7))` }}>
      <ellipse cx={0} cy={-40} rx={120} ry={90} fill={`rgba(${WARM},0.15)`} stroke="none" />
      {[[-70, 1], [0, 0.75], [70, 1]].map(([dx, h], i) => (
        <g key={i}>
          <circle cx={dx} cy={-60 * h - 30} r={16 * h} fill={`rgb(${GOLD})`} />
          <line x1={dx} y1={-60 * h - 14} x2={dx} y2={0} />
        </g>
      ))}
      <line x1={-110} y1={0} x2={110} y2={0} strokeWidth={8} />
      <line x1={-90} y1={0} x2={-90} y2={40} />
      <line x1={90} y1={0} x2={90} y2={40} />
    </g>
  </svg>
);

// a small goal card; `check` 0–1 draws the red tick
export const Card: React.FC<{ x: number; y: number; text: string; check?: number; k?: number; rot?: number; glow?: number; s?: number }> = ({ x, y, text, check = 0, k = 1, rot = 0, glow = 0.5, s = 1 }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x - 90 * s, top: y - 60 * s, width: 180 * s, height: 120 * s, opacity: k, transform: `rotate(${rot}deg)`, borderRadius: 10 * s, background: `rgb(${PAPER})`, boxShadow: `0 0 ${30 * glow * s}px rgba(${GOLD},${0.6 * glow})` }}>
      <div style={{ position: "absolute", left: 0, width: (check > 0 ? 120 : 180) * s, top: 36 * s, textAlign: "center", fontSize: 40 * s, fontWeight: 900, color: "rgb(40,36,32)", letterSpacing: 6 * s }}>{text}</div>
      {check > 0 && (
        <svg width={180 * s} height={120 * s} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={`M ${118 * s} ${62 * s} L ${140 * s} ${88 * s} L ${176 * s} ${24 * s}`} stroke={`rgb(${RED})`} strokeWidth={11 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} style={{ filter: `drop-shadow(0 0 10px rgba(${RED},0.8))` }} />
        </svg>
      )}
    </div>
  );

// paper scraps blowing up and away from (x, y); `u` 0–1
export const Scraps: React.FC<{ x: number; y: number; u: number; n?: number }> = ({ x, y, u, n = 36 }) =>
  u <= 0 || u >= 1 ? null : (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = -Math.PI / 2 + (random(`sa${i}`) - 0.3) * 2.2;
        const d = 900 * u * (0.5 + random(`sd${i}`));
        const px = x + (random(`sx${i}`) - 0.5) * 300 + Math.cos(a) * d, py = y + random(`sy${i}`) * 500 + Math.sin(a) * d * 0.7;
        return <div key={i} style={{ position: "absolute", left: px, top: py, width: 30, height: 20, background: `rgb(${PAPER})`, opacity: 1 - u, transform: `rotate(${(random(`sr${i}`) - 0.5) * 720 * u}deg)` }} />;
      })}
    </>
  );
