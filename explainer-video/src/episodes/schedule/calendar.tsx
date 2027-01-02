import React from "react";

// 《时间》's picture: the dark theatre and stick figures of 《欲望》 / 《杠杆》 —
// a huge calendar, every slot filled with someone else's name and none with
// his; a day planner of twenty-four squares filling up, him squeezed into
// the last; three glowing slots he writes first (运动 · 阅读 · 独处); three
// hands — the boss's stamp, the phone, other people's expectations —
// scribbling over it; and at the end, his own name back in the first slot.

export const GOLD = "255, 200, 110";
export const DIM = "130, 136, 148";
export const PAPER = "236, 232, 222";
export const INKC = "40, 42, 52";
export const RED = "220, 70, 60";
export const COLD = "150, 180, 230";

export type Cell = { text?: string; k?: number; rgb?: string; glow?: number; strike?: number; me?: number; scribble?: number };

// a calendar grid: top-left (x, y), cell size (cw, ch); headers over the columns
export const Calendar: React.FC<{
  x: number; y: number; cw: number; ch: number; cols: number; rows: number;
  cells: Cell[]; headers?: string[]; side?: string[]; opacity?: number; frame: number; fontSize?: number; hours?: boolean; dx?: number[];
}> = ({ x, y, cw, ch, cols, rows, cells, headers, side, opacity = 1, frame, fontSize = 30, hours = false, dx = [] }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, opacity }}>
    <div style={{ position: "absolute", left: x - 8, top: y - (headers ? 56 : 8), width: cols * cw + 16, height: rows * ch + (headers ? 64 : 16), borderRadius: 14, background: "rgba(14,16,22,0.92)", border: "2px solid rgba(200,206,220,0.35)" }} />
    {headers?.map((h, i) => (
      <div key={h} style={{ position: "absolute", left: x + i * cw, top: y - 46, width: cw, textAlign: "center", fontFamily: "monospace", fontSize: 22, letterSpacing: 4, color: "rgba(200,206,220,0.6)" }}>{h}</div>
    ))}
    {side?.map((h, i) => (
      <div key={h} style={{ position: "absolute", left: x - 80, top: y + i * ch + ch / 2 - 12, width: 64, textAlign: "right", fontFamily: "monospace", fontSize: 20, color: "rgba(200,206,220,0.5)" }}>{h}</div>
    ))}
    {Array.from({ length: cols * rows }, (_, i) => {
      const c = cells[i] ?? {};
      const cx = x + (i % cols) * cw + (dx[i] ?? 0), cy = y + Math.floor(i / cols) * ch;
      const k = c.k ?? 0;
      const rgb = c.rgb ?? DIM;
      const glow = c.glow ?? 0;
      return (
        <div key={i} style={{ position: "absolute", left: cx + 4, top: cy + 4, width: cw - 8, height: ch - 8, borderRadius: 8, border: `2px solid rgba(${glow > 0 ? rgb : "200,206,220"},${0.18 + 0.6 * glow})`, background: k > 0 ? `rgba(${rgb},${0.12 + 0.25 * glow})` : "rgba(255,255,255,0.02)", boxShadow: glow > 0 ? `0 0 ${24 * glow}px rgba(${rgb},${0.7 * glow})` : undefined, overflow: "hidden" }}>
          {hours && <div style={{ position: "absolute", left: 8, top: 4, fontFamily: "monospace", fontSize: 16, color: "rgba(200,206,220,0.4)" }}>{String(i).padStart(2, "0")}</div>}
          {c.text && k > 0 && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize, fontWeight: 800, letterSpacing: 2, color: `rgb(${rgb})`, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 10}px) scale(${0.8 + 0.2 * k})`, whiteSpace: "nowrap" }}>{c.text}</div>
          )}
          {(c.strike ?? 0) > 0 && <div style={{ position: "absolute", left: 6, top: "50%", height: 4, width: (cw - 20) * (c.strike ?? 0), background: `rgb(${RED})` }} />}
          {(c.scribble ?? 0) > 0 && (
            <svg width={cw - 8} height={ch - 8} style={{ position: "absolute", inset: 0 }}>
              <path d={Array.from({ length: 7 }, (_, j) => `${j ? "L" : "M"}${8 + ((cw - 24) * j) / 6} ${(ch - 8) / 2 + (j % 2 ? -1 : 1) * (ch / 4)}`).join(" ")} stroke={`rgba(${rgb},0.9)`} strokeWidth={4} fill="none" strokeDasharray={(cw * 2.2).toFixed(0)} strokeDashoffset={(cw * 2.2 * (1 - (c.scribble ?? 0))).toFixed(0)} strokeLinecap="round" />
            </svg>
          )}
          {(c.me ?? 0) > 0 && <MiniMe w={cw - 8} h={ch - 8} k={c.me ?? 0} frame={frame} />}
        </div>
      );
    })}
  </div>
);

// a tiny stick figure squeezed into a slot
const MiniMe: React.FC<{ w: number; h: number; k: number; frame: number }> = ({ w, h, k, frame }) => {
  const s = Math.min(w, h) / 100;
  const cx = w / 2, by = h - 6;
  const wob = Math.sin(frame / 6) * 2;
  return (
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, opacity: k }}>
      <g stroke={`rgb(${GOLD})`} strokeWidth={3} strokeLinecap="round" fill="none" style={{ filter: `drop-shadow(0 0 6px rgba(${GOLD},0.8))` }}>
        <circle cx={cx} cy={by - 72 * s} r={10 * s} fill="#05070a" />
        <path d={`M${cx} ${by - 62 * s} L${cx} ${by - 28 * s} M${cx} ${by - 28 * s} L${cx - 10 * s} ${by} M${cx} ${by - 28 * s} L${cx + 10 * s} ${by} M${cx} ${by - 52 * s} L${cx - 14 * s} ${by - 36 * s + wob} M${cx} ${by - 52 * s} L${cx + 14 * s} ${by - 36 * s - wob}`} />
      </g>
    </svg>
  );
};

// a speech/message bubble
export const Msg: React.FC<{ x: number; y: number; text: string; k: number; rgb?: string; size?: number; tail?: "left" | "right" }> = ({ x, y, text, k, rgb = "200, 225, 255", size = 30, tail = "left" }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${0.7 + 0.3 * Math.min(1, k)})`, opacity: Math.min(1, k), padding: "10px 22px", borderRadius: 20, border: `3px solid rgba(${rgb},0.85)`, background: "rgba(10,12,16,0.9)", fontSize: size, fontWeight: 800, color: `rgb(${rgb})`, whiteSpace: "nowrap" }}>
      {text}
      <div style={{ position: "absolute", bottom: -14, [tail]: 26, width: 0, height: 0, borderLeft: "10px solid transparent", borderRight: "10px solid transparent", borderTop: `14px solid rgba(${rgb},0.85)` }} />
    </div>
  );

// a hand reaching in from (fx, fy) to (tx, ty), holding something; `k` reach
export const Hand: React.FC<{ from: { x: number; y: number }; to: { x: number; y: number }; k: number; rgb: string; label: string; holding: "stamp" | "phone" | "cloud"; frame: number }> = ({ from, to, k, rgb, label, holding, frame }) => {
  if (k <= 0.01) return null;
  const wob = 8 * Math.sin(frame / 2.2);
  const hx = from.x + (to.x - from.x) * k + wob, hy = from.y + (to.y - from.y) * k + wob * 0.6;
  const ang = Math.atan2(to.y - from.y, to.x - from.x);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", filter: `drop-shadow(0 0 12px rgba(${rgb},0.6))` }}>
      <line x1={from.x} y1={from.y} x2={hx} y2={hy} stroke={`rgba(${rgb},0.85)`} strokeWidth={34} strokeLinecap="round" />
      <line x1={from.x} y1={from.y} x2={hx} y2={hy} stroke="rgba(10,12,16,0.9)" strokeWidth={24} strokeLinecap="round" />
      <g transform={`translate(${hx} ${hy}) rotate(${(ang * 180) / Math.PI})`}>
        <circle cx={0} cy={0} r={30} fill="rgba(10,12,16,0.95)" stroke={`rgb(${rgb})`} strokeWidth={5} />
        {holding === "stamp" && (
          <g transform="translate(46 0)">
            <rect x={-14} y={-22} width={28} height={44} rx={6} fill={`rgb(${rgb})`} />
            <rect x={10} y={-34} width={18} height={68} rx={4} fill={`rgb(${RED})`} />
          </g>
        )}
        {holding === "phone" && <rect x={30} y={-34} width={40} height={68} rx={8} fill="rgba(200,225,255,0.9)" stroke={`rgb(${rgb})`} strokeWidth={3} />}
        {holding === "cloud" && (
          <g transform="translate(60 0)">
            {[[-14, 0, 22], [10, -10, 24], [26, 8, 18], [0, 14, 20]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={`rgba(${rgb},0.85)`} />)}
          </g>
        )}
      </g>
      <text x={from.x + (hx - from.x) * 0.55} y={from.y + (hy - from.y) * 0.55 - 34} textAnchor="middle" fontSize={34} fontWeight={900} fill={`rgb(${rgb})`} letterSpacing={6}>{label}</text>
    </svg>
  );
};

// a pen line from a hand to a point (drawn as a short glowing stroke)
export const Pen: React.FC<{ at: { x: number; y: number }; to: { x: number; y: number }; k?: number }> = ({ at, to, k = 1 }) =>
  k <= 0 ? null : (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
      <line x1={at.x} y1={at.y} x2={at.x + (to.x - at.x) * 0.25} y2={at.y + (to.y - at.y) * 0.25} stroke={`rgb(${GOLD})`} strokeWidth={8} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px rgba(${GOLD},0.9))` }} />
    </svg>
  );
