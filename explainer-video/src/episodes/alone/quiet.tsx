import React from "react";

// 《独处》's picture: the dark theatre and stick figures of 《欲望》 /
// 《注意力》 — a phone, earphones and chat bubbles lighting up round him in
// turn; a dinner table, a street lamp, a bed; the scattered lights of his
// attention drifting home; a party crowd that walks away; and a meal, a
// walk and a night spent with no screen at all, a battery filling up.
// (The phone and bubbles come from attention/, the body glow, bowl, chair,
// sparks and path from body/.)

export const GOLD = "255, 206, 120";
export const WARM = "255, 180, 110";
export const DIM = "130, 136, 148";
export const RED = "226, 62, 62";
export const SCREENC = "140, 196, 255";

// earphones: a band over the head at (x, y) of radius r
export const Phones: React.FC<{ x: number; y: number; r: number; k?: number }> = ({ x, y, r, k = 1 }) =>
  k <= 0 ? null : (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
      <path d={`M ${x - r * 1.15} ${y + r * 0.2} A ${r * 1.15} ${r * 1.2} 0 0 1 ${x + r * 1.15} ${y + r * 0.2}`} stroke={`rgba(${SCREENC},0.9)`} strokeWidth={r * 0.16} fill="none" />
      {[-1, 1].map((d) => <rect key={d} x={x + d * r * 1.15 - r * 0.25} y={y} width={r * 0.5} height={r * 0.7} rx={r * 0.18} fill={`rgb(${SCREENC})`} style={{ filter: `drop-shadow(0 0 12px rgba(${SCREENC},0.8))` }} />)}
    </svg>
  );

// a dinner table, side view, top at y
export const DinnerTable: React.FC<{ x: number; floor: number; k?: number }> = ({ x, floor, k = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g stroke={`rgba(${DIM},0.95)`} strokeWidth={8} strokeLinecap="round">
      <line x1={x - 150} y1={floor - 230} x2={x + 150} y2={floor - 230} strokeWidth={12} />
      <line x1={x - 120} y1={floor - 230} x2={x - 120} y2={floor} />
      <line x1={x + 120} y1={floor - 230} x2={x + 120} y2={floor} />
    </g>
  </svg>
);

// a street lamp
export const StreetLamp: React.FC<{ x: number; floor: number; k?: number; on?: number }> = ({ x, floor, k = 1, on = 1 }) => (
  <>
    <div style={{ position: "absolute", left: x - 200, top: floor - 640, width: 400, height: 640, opacity: k * on, background: `radial-gradient(ellipse at 50% 10%, rgba(${GOLD},0.22), rgba(${GOLD},0) 60%)` }} />
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
      <line x1={x} y1={floor} x2={x} y2={floor - 560} stroke={`rgba(${DIM},0.9)`} strokeWidth={8} />
      <path d={`M ${x} ${floor - 560} q 0 -30 -50 -30`} stroke={`rgba(${DIM},0.9)`} strokeWidth={8} fill="none" />
      <path d={`M ${x - 80} ${floor - 590} L ${x - 20} ${floor - 590} L ${x - 34} ${floor - 566} L ${x - 66} ${floor - 566} Z`} fill={`rgba(${GOLD},${0.4 + 0.6 * on})`} />
    </svg>
  </>
);

// a bed, side view
export const Bed: React.FC<{ x: number; floor: number; k?: number }> = ({ x, floor, k = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g stroke={`rgba(${DIM},0.95)`} strokeWidth={8} strokeLinecap="round" fill="none">
      <rect x={x - 260} y={floor - 150} width={520} height={60} rx={14} fill="rgba(70,76,96,0.7)" />
      <rect x={x + 150} y={floor - 186} width={90} height={36} rx={14} fill="rgba(200,206,220,0.5)" stroke="none" />
      <line x1={x + 260} y1={floor - 90} x2={x + 260} y2={floor - 280} />
      <line x1={x - 260} y1={floor - 90} x2={x - 260} y2={floor - 200} />
      <line x1={x - 240} y1={floor - 90} x2={x - 240} y2={floor} />
      <line x1={x + 240} y1={floor - 90} x2={x + 240} y2={floor} />
    </g>
  </svg>
);

// a battery; `fill` 0–1
export const Battery: React.FC<{ x: number; y: number; fill: number; k?: number; s?: number }> = ({ x, y, fill, k = 1, s = 1 }) => {
  const rgb = fill > 0.6 ? GOLD : fill > 0.3 ? WARM : RED;
  return (
    <div style={{ position: "absolute", left: x - 90 * s, top: y - 40 * s, width: 180 * s, height: 80 * s, opacity: k }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 166 * s, height: 80 * s, border: `${5 * s}px solid rgba(236,232,222,0.9)`, borderRadius: 14 * s, boxSizing: "border-box" }} />
      <div style={{ position: "absolute", left: 166 * s, top: 24 * s, width: 14 * s, height: 32 * s, background: "rgba(236,232,222,0.9)", borderRadius: `0 ${6 * s}px ${6 * s}px 0` }} />
      <div style={{ position: "absolute", left: 11 * s, top: 11 * s, width: 144 * s * fill, height: 58 * s, background: `rgb(${rgb})`, borderRadius: 6 * s, boxShadow: `0 0 ${20 * s}px rgba(${rgb},0.8)` }} />
      <div style={{ position: "absolute", left: 0, top: 90 * s, width: 180 * s, textAlign: "center", fontFamily: "monospace", fontSize: 30 * s, fontWeight: 900, color: `rgb(${rgb})` }}>{Math.round(fill * 100)}%</div>
    </div>
  );
};

// a small label that floats with a dot of light
export const Mote: React.FC<{ x: number; y: number; text?: string; k?: number; r?: number; rgb?: string }> = ({ x, y, text, k = 1, r = 12, rgb = GOLD }) =>
  k <= 0 ? null : (
    <>
      <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: `rgb(${rgb})`, opacity: k, boxShadow: `0 0 ${r * 3}px rgba(${rgb},0.9)` }} />
      {text && <div style={{ position: "absolute", left: x + r + 8, top: y - 22, fontSize: 34, fontWeight: 900, color: `rgba(${rgb},${0.95 * k})`, whiteSpace: "nowrap" }}>{text}</div>}
    </>
  );
