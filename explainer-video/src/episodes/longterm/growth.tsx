import React from "react";
import { random } from "remotion";

// 《长期主义》's picture: the dark theatre and stick figures of 《欲望》 /
// 《身体》 — a seedling just planted and a stopwatch spinning over it; a gym,
// a follower count and a piggy bank whose numbers never move; roots spreading
// under the ground while a snowball starts rolling above it; a scale and a
// phone put down for a watering can; the seedling grown into a tree; and the
// snowball grown into a mountain. (The sprout and the tree come from enfp/.)

export const GOLD = "255, 206, 120";
export const WARM = "255, 180, 110";
export const DIM = "130, 136, 148";
export const RED = "226, 62, 62";
export const SNOW = "236, 240, 248";
export const ROOT = "214, 170, 120";

// a stopwatch; `t` in turns of the hand, `stop` 0–1 freezes and greens it
export const Stopwatch: React.FC<{ x: number; y: number; r?: number; t: number; k?: number; stop?: number }> = ({ x, y, r = 70, t, k = 1, stop = 0 }) => {
  const a = t * 2 * Math.PI;
  const rgb = stop > 0.5 ? GOLD : RED;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k, overflow: "visible" }}>
      <g style={{ filter: `drop-shadow(0 0 ${14 + 10 * (1 - stop)}px rgba(${rgb},0.6))` }}>
        <rect x={x - r * 0.16} y={y - r * 1.32} width={r * 0.32} height={r * 0.22} rx={4} fill={`rgb(${rgb})`} />
        <circle cx={x} cy={y} r={r} fill="rgba(14,16,22,0.92)" stroke={`rgb(${rgb})`} strokeWidth={r * 0.08} />
        {Array.from({ length: 12 }, (_, i) => {
          const b = (i / 12) * 2 * Math.PI;
          return <line key={i} x1={x + Math.sin(b) * r * 0.78} y1={y - Math.cos(b) * r * 0.78} x2={x + Math.sin(b) * r * 0.9} y2={y - Math.cos(b) * r * 0.9} stroke="rgba(236,232,222,0.7)" strokeWidth={3} />;
        })}
        <line x1={x} y1={y} x2={x + Math.sin(a) * r * 0.75} y2={y - Math.cos(a) * r * 0.75} stroke={`rgb(${rgb})`} strokeWidth={r * 0.06} strokeLinecap="round" />
        <circle cx={x} cy={y} r={r * 0.07} fill={`rgb(${rgb})`} />
      </g>
    </svg>
  );
};

// the soil, seen in cross-section from `y` down `depth` px
export const Soil: React.FC<{ y: number; depth?: number; k?: number }> = ({ y, depth = 220, k = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y, height: depth, opacity: k, background: `linear-gradient(rgba(58,40,28,0.85), rgba(30,22,16,0))`, borderTop: `2px solid rgba(${ROOT},0.45)` }} />
);

// roots from (x, y) down into the soil; `g` 0–1 how far they have reached
export const Roots: React.FC<{ x: number; y: number; g: number; spread?: number; depth?: number; glow?: number; seed?: string }> = ({ x, y, g, spread = 1, depth = 190, glow = 0, seed = "r" }) => {
  if (g <= 0) return null;
  const branches = 9;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", filter: glow > 0 ? `drop-shadow(0 0 ${12 * glow}px rgba(${GOLD},${glow}))` : undefined }}>
      {Array.from({ length: branches }, (_, i) => {
        const at = (i / branches) * 0.5;
        const u = Math.max(0, Math.min(1, (g - at) / (1 - at)));
        if (u <= 0) return null;
        const d = (random(`${seed}d${i}`) - 0.5) * 2;
        const L = (80 + 160 * random(`${seed}l${i}`)) * spread * u;
        const ex = x + d * L * 1.3, ey = y + Math.min(depth, 30 + L * (0.5 + 0.5 * random(`${seed}y${i}`)));
        const mx = x + d * L * 0.4, my = y + (ey - y) * 0.7;
        return (
          <React.Fragment key={i}>
            <path d={`M ${x} ${y} Q ${mx} ${my} ${ex} ${ey}`} stroke={`rgba(${glow > 0.3 ? GOLD : ROOT},0.9)`} strokeWidth={6 - 3 * (i / branches) + 2 * glow} fill="none" strokeLinecap="round" />
            {u > 0.5 && <path d={`M ${mx + (ex - mx) * 0.5} ${my + (ey - my) * 0.5} q ${d * 30} ${20} ${d * 50} ${30 + 20 * random(`${seed}t${i}`)}`} stroke={`rgba(${ROOT},0.7)`} strokeWidth={2.5} fill="none" strokeLinecap="round" />}
          </React.Fragment>
        );
      })}
    </svg>
  );
};

// a snowball resting on the ground at (x, floor); `rot` in radians
export const Snowball: React.FC<{ x: number; floor: number; r: number; rot?: number; k?: number; glow?: number }> = ({ x, floor, r, rot = 0, k = 1, glow = 0.4 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k, overflow: "visible" }}>
    <g style={{ filter: `drop-shadow(0 0 ${r * 0.5 * glow + 6}px rgba(${SNOW},${0.5 * glow + 0.2}))` }}>
      <circle cx={x} cy={floor - r} r={r} fill={`rgb(${SNOW})`} />
      {[0, 1, 2, 3].map((i) => {
        const b = rot + (i * Math.PI) / 2;
        return <path key={i} d={`M ${x + Math.cos(b) * r * 0.2} ${floor - r + Math.sin(b) * r * 0.2} Q ${x + Math.cos(b + 0.5) * r * 0.6} ${floor - r + Math.sin(b + 0.5) * r * 0.6} ${x + Math.cos(b + 0.3) * r * 0.92} ${floor - r + Math.sin(b + 0.3) * r * 0.92}`} stroke="rgba(170,182,204,0.8)" strokeWidth={Math.max(2, r * 0.05)} fill="none" strokeLinecap="round" />;
      })}
    </g>
  </svg>
);

// a snow mountain rising from the floor; `h` its height in px
export const SnowHill: React.FC<{ x: number; floor: number; h: number; k?: number }> = ({ x, floor, h, k = 1 }) =>
  h <= 0 ? null : (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
      <defs>
        <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`rgb(${SNOW})`} />
          <stop offset="1" stopColor="rgba(150,160,184,0.6)" />
        </linearGradient>
      </defs>
      <path d={`M ${x - h * 1.6} ${floor} Q ${x - h * 0.5} ${floor - h * 0.9} ${x} ${floor - h} Q ${x + h * 0.55} ${floor - h * 0.85} ${x + h * 1.5} ${floor} Z`} fill="url(#hill)" style={{ filter: `drop-shadow(0 0 30px rgba(${SNOW},0.35))` }} />
    </svg>
  );

// a dumbbell, centred on (x, y)
export const Dumbbell: React.FC<{ x: number; y: number; s?: number; k?: number; rot?: number }> = ({ x, y, s = 1, k = 1, rot = 0 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill="rgba(170,178,194,0.95)">
      <rect x={-60} y={-5} width={120} height={10} rx={4} />
      <rect x={-78} y={-30} width={22} height={60} rx={6} />
      <rect x={56} y={-30} width={22} height={60} rx={6} />
      <rect x={-92} y={-20} width={14} height={40} rx={5} />
      <rect x={78} y={-20} width={14} height={40} rx={5} />
    </g>
  </svg>
);

// a mirror with a counter card hanging next to it
export const Mirror: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <div style={{ position: "absolute", left: x - 110, top: y - 170, width: 220, height: 340, opacity: k, borderRadius: 110, border: "6px solid rgba(170,178,194,0.8)", background: "linear-gradient(135deg, rgba(120,140,170,0.25), rgba(40,48,64,0.1))" }} />
);

// a piggy bank (side view), facing right
export const Piggy: React.FC<{ x: number; y: number; s?: number; k?: number }> = ({ x, y, s = 1, k = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: "drop-shadow(0 0 16px rgba(255,150,170,0.5))" }}>
      <ellipse cx={0} cy={0} rx={110} ry={80} fill="rgb(240,150,170)" />
      <ellipse cx={108} cy={6} rx={26} ry={22} fill="rgb(226,128,150)" />
      <circle cx={102} cy={2} r={4} fill="rgb(120,50,70)" /><circle cx={116} cy={2} r={4} fill="rgb(120,50,70)" />
      <circle cx={64} cy={-24} r={7} fill="rgb(40,20,30)" />
      <path d="M 40 -66 L 56 -100 L 76 -60 Z" fill="rgb(226,128,150)" />
      <rect x={-34} y={-82} width={60} height={9} rx={4} fill="rgb(120,50,70)" />
      {[-64, -24, 24, 64].map((lx) => <rect key={lx} x={lx - 12} y={60} width={24} height={40} rx={8} fill="rgb(226,128,150)" />)}
      <path d="M -108 -10 q -30 -10 -22 -34 q 10 -6 14 8" stroke="rgb(226,128,150)" strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
  </svg>
);

// a bathroom scale, top at (x, y)
export const BathScale: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) => (
  <div style={{ position: "absolute", left: x - 90, top: y, width: 180, height: 46, opacity: k, transform: `rotate(${rot}deg)`, borderRadius: 14, background: "rgb(200,206,220)", boxShadow: "0 0 16px rgba(200,206,220,0.4)" }}>
    <div style={{ position: "absolute", left: 56, top: 10, width: 68, height: 24, borderRadius: 4, background: "rgb(30,36,48)", color: `rgb(${RED})`, fontFamily: "monospace", fontSize: 18, fontWeight: 900, textAlign: "center", lineHeight: "24px" }}>70.2</div>
  </div>
);

// a watering can held at (x, y), spout to the right; `pour` 0–1
export const WaterCan: React.FC<{ x: number; y: number; pour: number; frame: number; k?: number; s?: number }> = ({ x, y, pour, frame, k = 1, s = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k, overflow: "visible" }}>
    <g transform={`translate(${x} ${y}) rotate(${25 * pour}) scale(${s})`}>
      <path d="M -40 -30 L 30 -30 L 36 30 L -46 30 Z" fill="rgb(120,170,200)" />
      <path d="M 30 -10 L 92 -44" stroke="rgb(120,170,200)" strokeWidth={10} strokeLinecap="round" />
      <path d="M -40 -20 q -34 10 -6 40" stroke="rgb(120,170,200)" strokeWidth={8} fill="none" />
    </g>
    {pour > 0.5 &&
      Array.from({ length: 8 }, (_, i) => {
        const u = ((frame * 0.08 + i / 8) % 1);
        const sx = x + 92 * s * Math.cos(0.43) + 10, sy = y - 20 * s;
        return <circle key={i} cx={sx + 20 * u} cy={sy + 160 * u * u + 30 * u} r={3.5} fill="rgba(150,200,240,0.9)" opacity={1 - u} />;
      })}
  </svg>
);

// a number card: title above, a big value that refuses to move
export const Counter: React.FC<{ x: number; y: number; title: string; value: string; k?: number; rgb?: string; shake?: number }> = ({ x, y, title, value, k = 1, rgb = RED, shake = 0 }) => (
  <div style={{ position: "absolute", left: x - 150, top: y - 70, width: 300, height: 140, opacity: k, transform: `translateX(${shake}px)`, borderRadius: 18, border: `3px solid rgba(${rgb},0.8)`, background: "rgba(14,16,22,0.88)", textAlign: "center", boxShadow: `0 0 24px rgba(${rgb},0.35)` }}>
    <div style={{ marginTop: 14, fontSize: 28, fontWeight: 900, color: "rgba(236,232,222,0.8)", letterSpacing: 4 }}>{title}</div>
    <div style={{ fontFamily: "monospace", fontSize: 58, fontWeight: 900, color: `rgb(${rgb})` }}>{value}</div>
  </div>
);
