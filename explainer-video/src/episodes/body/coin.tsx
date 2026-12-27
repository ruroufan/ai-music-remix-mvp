import React from "react";
import { random } from "remotion";
import { stickPose } from "../desire/contract";

// 《身体》's picture: the dark theatre and stick figures of 《欲望》 /
// 《注意力》 — a glow inside his body that dims with every late night; a gold
// coin in his chest, 本金, with little sparks of 利息 round it; the coin
// gnawed away under a hospital corridor's cold light while bills drift down;
// then the coin lit again by sleep, a walk and a proper meal.

export const GOLD = "255, 206, 120";
export const WARM = "255, 180, 110";
export const DIM = "130, 136, 148";
export const RED = "226, 62, 62";
export const WARD = "180, 220, 210"; // the hospital's cold green-white

// where his chest is
export const chestOf = (x: number, floor: number, s: number, sit = 0, look = 0) => {
  const p = stickPose({ x, floor, s, sit, look });
  return { x: p.neck.x + (p.hip.x - p.neck.x) * 0.3, y: p.neck.y + (p.hip.y - p.neck.y) * 0.3, pose: p };
};

// the glow inside his body (0 = spent, 1 = full)
export const BodyGlow: React.FC<{ x: number; y: number; k: number; s?: number; rgb?: string }> = ({ x, y, k, s = 1, rgb = GOLD }) => (
  <div style={{ position: "absolute", left: x - 170 * s, top: y - 300 * s, width: 340 * s, height: 560 * s, borderRadius: "50%", background: `radial-gradient(rgba(${rgb},${0.5 * k}), rgba(${rgb},${0.14 * k}) 55%, rgba(${rgb},0) 72%)` }} />
);

// the coin: gold disc with a label; `bite` 0–1 how much has been gnawed off
export const Coin: React.FC<{ x: number; y: number; r?: number; k?: number; bite?: number; glow?: number; label?: string; seed?: string }> = ({ x, y, r = 46, k = 1, bite = 0, glow = 1, label = "本金", seed = "c" }) => {
  if (k <= 0) return null;
  const n = Math.round(bite * 9);
  const id = `bite-${seed}`;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k), overflow: "visible" }}>
      <defs>
        <radialGradient id={`${id}-g`}>
          <stop offset="0" stopColor="rgb(255,244,206)" />
          <stop offset="0.7" stopColor={`rgb(${GOLD})`} />
          <stop offset="1" stopColor="rgb(200,140,60)" />
        </radialGradient>
        <mask id={id}>
          <rect x={x - r * 2} y={y - r * 2} width={r * 4} height={r * 4} fill="white" />
          {Array.from({ length: n }, (_, i) => {
            const a = -0.6 + i * 0.78 + random(`${seed}a${i}`) * 0.3;
            return <circle key={i} cx={x + Math.cos(a) * r * 1.05} cy={y + Math.sin(a) * r * 1.05} r={r * (0.36 + random(`${seed}r${i}`) * 0.18)} fill="black" />;
          })}
        </mask>
      </defs>
      <g mask={`url(#${id})`} transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`} style={{ filter: `drop-shadow(0 0 ${8 + 26 * glow}px rgba(${GOLD},${0.5 + 0.4 * Math.min(1, glow)}))` }}>
        <circle cx={x} cy={y} r={r} fill={`url(#${id}-g)`} stroke="rgb(170,110,40)" strokeWidth={r * 0.08} />
        <circle cx={x} cy={y} r={r * 0.78} fill="none" stroke="rgba(170,110,40,0.7)" strokeWidth={r * 0.04} />
        <text x={x} y={y + r * 0.2} textAnchor="middle" fontSize={r * 0.56} fontWeight={900} fill="rgb(120,70,20)">{label}</text>
      </g>
    </svg>
  );
};

// little sparks of interest orbiting (x, y); `n` how many are lit
export const Sparks: React.FC<{ x: number; y: number; n: number; frame: number; r?: number; label?: boolean; rgb?: string; spread?: number }> = ({ x, y, n, frame, r = 110, label = true, rgb = GOLD, spread = 1 }) => (
  <>
    {Array.from({ length: Math.ceil(n) }, (_, i) => {
      const k = Math.min(1, n - i);
      const a = random(`sa${i}`) * Math.PI * 2 + frame * (0.01 + random(`sv${i}`) * 0.02);
      const rr = r * (0.8 + random(`sr${i}`) * 0.9) * spread;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.8;
      const sz = 8 + random(`ss${i}`) * 8;
      return (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: px - sz / 2, top: py - sz / 2, width: sz, height: sz, borderRadius: "50%", background: `rgb(${rgb})`, opacity: k, boxShadow: `0 0 ${sz * 2}px rgba(${rgb},0.9)` }} />
          {label && i < 3 && <div style={{ position: "absolute", left: px + 10, top: py - 30, fontSize: 24, fontWeight: 900, color: `rgba(${rgb},${0.9 * k})`, whiteSpace: "nowrap" }}>利息</div>}
        </React.Fragment>
      );
    })}
  </>
);

// a coffee cup with steam
export const Cup: React.FC<{ x: number; y: number; k?: number; frame: number; s?: number }> = ({ x, y, k = 1, frame, s = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 1].map((i) => <path key={i} d={`M ${-14 + i * 22} -70 q ${10 * Math.sin(frame / 8 + i)} -20 0 -40 q ${-10 * Math.sin(frame / 8 + i)} -20 0 -40`} stroke="rgba(220,224,232,0.45)" strokeWidth={5} fill="none" strokeLinecap="round" />)}
      <path d="M -44 -64 L 44 -64 L 34 0 L -34 0 Z" fill="rgb(236,230,218)" />
      <rect x={-48} y={-72} width={96} height={12} rx={4} fill="rgb(90,60,40)" />
      <rect x={-38} y={-44} width={76} height={18} fill="rgb(150,100,64)" />
      <path d="M 40 -52 q 26 4 18 26 q -6 12 -24 10" stroke="rgb(236,230,218)" strokeWidth={8} fill="none" />
    </g>
  </svg>
);

// a takeout box, half eaten
export const Takeout: React.FC<{ x: number; y: number; k?: number; s?: number }> = ({ x, y, k = 1, s = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -60 -50 L 60 -50 L 48 0 L -48 0 Z" fill="rgb(232,226,212)" stroke="rgb(180,170,150)" strokeWidth={3} />
      <path d="M -60 -50 L -40 -86 L 40 -86 L 60 -50" fill="rgb(214,206,190)" stroke="rgb(180,170,150)" strokeWidth={3} />
      <path d="M -36 -52 q 20 -22 50 -6 q 10 6 16 0" stroke="rgb(220,170,90)" strokeWidth={8} fill="none" strokeLinecap="round" />
      <line x1={10} y1={-60} x2={70} y2={-120} stroke="rgb(170,130,80)" strokeWidth={5} />
      <line x1={22} y1={-56} x2={86} y2={-110} stroke="rgb(170,130,80)" strokeWidth={5} />
    </g>
  </svg>
);

// a chair (side view), seat top at y
export const Chair: React.FC<{ x: number; floor: number; seat: number; k?: number }> = ({ x, floor, seat, k = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g stroke={`rgba(${DIM},0.9)`} strokeWidth={8} strokeLinecap="round" fill="none">
      <line x1={x - 70} y1={seat} x2={x + 60} y2={seat} />
      <line x1={x - 60} y1={seat} x2={x - 60} y2={floor} />
      <line x1={x + 50} y1={seat} x2={x + 50} y2={floor} />
      <line x1={x - 70} y1={seat} x2={x - 86} y2={seat - 170} />
    </g>
  </svg>
);

// the hospital corridor: receding cold walls and doors; `k` how much it has closed in
export const Corridor: React.FC<{ k: number; frame: number }> = ({ k, frame }) => {
  if (k <= 0) return null;
  const vx = 960, vy = 420;
  const flick = 0.85 + 0.15 * Math.sin(frame * 1.7) * Math.sin(frame * 0.37);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
      <defs>
        <linearGradient id="ward" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`rgba(${WARD},${0.22 * flick})`} />
          <stop offset="1" stopColor={`rgba(${WARD},0.02)`} />
        </linearGradient>
      </defs>
      <polygon points={`0,0 1920,0 ${vx + 160},${vy - 90} ${vx - 160},${vy - 90}`} fill="url(#ward)" />
      {[0, 1].map((side) => (
        <g key={side}>
          <line x1={side ? 1920 : 0} y1={0} x2={vx + (side ? 160 : -160)} y2={vy - 90} stroke={`rgba(${WARD},0.4)`} strokeWidth={3} />
          <line x1={side ? 1920 : 0} y1={1000} x2={vx + (side ? 160 : -160)} y2={vy + 90} stroke={`rgba(${WARD},0.4)`} strokeWidth={3} />
          {[0.2, 0.45, 0.65, 0.8].map((u) => {
            const ex = (side ? 1920 : 0) + (vx + (side ? 160 : -160) - (side ? 1920 : 0)) * u;
            const top = 0 + (vy - 90) * u, bot = 1000 + (vy + 90 - 1000) * u;
            const h = (bot - top) * 0.55;
            return <rect key={u} x={ex - (side ? 0 : 1) * (1 - u) * 90} y={bot - h} width={(1 - u) * 90} height={h} fill={`rgba(${WARD},${0.08 + 0.06 * u})`} stroke={`rgba(${WARD},0.3)`} strokeWidth={2} />;
          })}
        </g>
      ))}
      {[0.15, 0.4, 0.6, 0.75].map((u) => <rect key={u} x={vx - 600 * (1 - u) * 0.5} y={(vy - 90) * u + 6} width={600 * (1 - u)} height={10 * (1 - u) + 3} fill={`rgba(235,250,245,${0.6 * flick})`} />)}
    </svg>
  );
};

// a bill slip drifting down
export const Slip: React.FC<{ x: number; y: number; rot: number; text: string; value: string; k?: number }> = ({ x, y, rot, text, value, k = 1 }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x - 110, top: y - 70, width: 220, height: 140, opacity: k, transform: `rotate(${rot}deg)`, background: "rgb(244,240,230)", borderRadius: 4, boxShadow: "0 8px 24px rgba(0,0,0,0.6)", padding: "14px 18px", boxSizing: "border-box", color: "rgb(30,30,34)" }}>
      <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: 4 }}>{text}</div>
      <div style={{ borderTop: "2px dashed rgba(30,30,34,0.4)", margin: "8px 0" }} />
      <div style={{ fontSize: 34, fontWeight: 900, color: `rgb(${RED})`, textAlign: "right", fontFamily: "monospace" }}>{value}</div>
    </div>
  );

// a hospital bed in silhouette
export const Bed: React.FC<{ x: number; floor: number; k?: number; s?: number }> = ({ x, floor, k = 1, s = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g transform={`translate(${x} ${floor}) scale(${s})`} stroke={`rgba(${WARD},0.9)`} strokeWidth={8} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 16px rgba(${WARD},0.6))` }}>
      <rect x={-260} y={-170} width={520} height={50} rx={10} fill={`rgba(${WARD},0.15)`} />
      <path d="M -260 -170 L -260 -280 M -260 -230 L -200 -230" />
      <path d="M 260 -120 L 260 -230" />
      <line x1={-230} y1={-120} x2={-230} y2={-20} />
      <line x1={230} y1={-120} x2={230} y2={-20} />
      <circle cx={-230} cy={-10} r={12} />
      <circle cx={230} cy={-10} r={12} />
      <path d="M 320 -330 L 320 -20 M 290 -330 L 350 -330" />
      <rect x={300} y={-320} width={40} height={60} rx={8} fill={`rgba(${WARD},0.25)`} />
    </g>
  </svg>
);

// a bowl with rice and steam (a proper meal)
export const Bowl: React.FC<{ x: number; y: number; k?: number; frame: number; s?: number }> = ({ x, y, k = 1, frame, s = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: `drop-shadow(0 0 18px rgba(${WARM},0.6))` }}>
      {[-1, 0, 1].map((i) => <path key={i} d={`M ${i * 24} -64 q ${10 * Math.sin(frame / 7 + i)} -20 0 -40 q ${-10 * Math.sin(frame / 7 + i)} -20 0 -40`} stroke={`rgba(${WARM},0.5)`} strokeWidth={5} fill="none" strokeLinecap="round" />)}
      <ellipse cx={0} cy={-44} rx={70} ry={22} fill="rgb(250,246,236)" />
      <path d="M -76 -44 Q -70 10 0 14 Q 70 10 76 -44 Z" fill="rgb(230,120,80)" />
      <rect x={-30} y={12} width={60} height={10} rx={4} fill="rgb(200,100,70)" />
      <circle cx={-20} cy={-52} r={10} fill="rgb(110,180,90)" />
      <circle cx={18} cy={-50} r={9} fill="rgb(230,180,80)" />
    </g>
  </svg>
);

// a path of light from (x, floor) curving away to `to`
export const LightPath: React.FC<{ x: number; floor: number; k?: number; to?: { x: number; y: number } }> = ({ x, floor, k = 1, to = { x: 1860, y: 600 } }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <path d={`M ${x} ${floor} C ${x + 220} ${floor - 30}, ${to.x - 300} ${to.y + 60}, ${to.x} ${to.y}`} stroke={`rgba(${GOLD},0.3)`} strokeWidth={64} fill="none" strokeLinecap="round" />
    <path d={`M ${x} ${floor} C ${x + 220} ${floor - 30}, ${to.x - 300} ${to.y + 60}, ${to.x} ${to.y}`} stroke={`rgba(${GOLD},0.9)`} strokeWidth={3} strokeDasharray="14 16" fill="none" />
  </svg>
);
export const pathAt = (x: number, floor: number, u: number, to = { x: 1860, y: 600 }) => {
  const b = (a: number, p: number, q: number, d: number) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * p + 3 * (1 - u) * u * u * q + u ** 3 * d;
  return { x: b(x, x + 220, to.x - 300, to.x), y: b(floor, floor - 30, to.y + 60, to.y) };
};
