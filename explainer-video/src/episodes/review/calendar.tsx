import React from "react";

// 《复盘》's picture: the dark theatre and stick figures of 《欲望》 /
// 《注意力》 — a wall of tear-off calendar pages that are all the same day; a
// meeting table, a late-night lamp and a pile of files; a glowing notebook
// whose three lines light up; the same bill, the same late message, the same
// crack, each stamped 学费; three lines written before bed, one crossed out;
// and calendar pages that are finally all different.

export const GOLD = "255, 206, 120";
export const WARM = "255, 180, 110";
export const DIM = "130, 136, 148";
export const RED = "226, 62, 62";
export const COLDW = "200, 210, 228";

// one tear-off calendar page
export const Page: React.FC<{ x: number; y: number; w?: number; day: string; sub?: string; k?: number; red?: number; rot?: number; glow?: number; flip?: number }> = ({ x, y, w = 150, day, sub = "周二", k = 1, red = 0, rot = 0, glow = 0, flip = 0 }) => {
  if (k <= 0) return null;
  const h = w * 1.2;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: k, transform: `rotate(${rot}deg) perspective(600px) rotateX(${flip * 80}deg)`, transformOrigin: "50% 0" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.08, background: "rgba(236,232,222,0.95)", boxShadow: `0 0 ${10 + 40 * glow}px rgba(${glow > 0 ? GOLD : COLDW},${0.25 + 0.5 * glow})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h * 0.24, borderRadius: `${w * 0.08}px ${w * 0.08}px 0 0`, background: `rgb(${red > 0.5 ? RED : "150, 40, 46"})`, color: "white", fontSize: w * 0.16, fontWeight: 900, textAlign: "center", lineHeight: `${h * 0.24}px`, letterSpacing: 4 }}>{sub}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.24, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: w * 0.5, fontWeight: 900, color: red > 0 ? `rgb(${RED})` : "rgb(30,30,36)" }}>{day}</div>
    </div>
  );
};

// a meeting table with chairs, seen from the front
export const Table: React.FC<{ x: number; floor: number; k?: number; s?: number }> = ({ x, floor, k = 1, s = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g transform={`translate(${x} ${floor}) scale(${s})`} stroke={`rgba(${COLDW},0.85)`} strokeWidth={6} strokeLinecap="round" fill="none">
      <path d="M -200 -130 L 200 -130 L 170 -100 L -170 -100 Z" fill="rgba(60,66,80,0.9)" />
      <line x1={-150} y1={-100} x2={-150} y2={0} />
      <line x1={150} y1={-100} x2={150} y2={0} />
      {[-120, -40, 40, 120].map((cx) => <rect key={cx} x={cx - 18} y={-170} width={36} height={22} rx={4} fill="rgba(236,232,222,0.7)" stroke="none" />)}
      {[-230, 230].map((cx) => <path key={cx} d={`M ${cx} -60 L ${cx} 0 M ${cx - 20} -60 L ${cx + 20} -60 M ${cx + (cx < 0 ? -20 : 20)} -60 L ${cx + (cx < 0 ? -30 : 30)} -140`} />)}
    </g>
  </svg>
);

// a desk lamp burning late, with a moon behind
export const Lamp: React.FC<{ x: number; floor: number; k?: number; warm?: number }> = ({ x, floor, k = 1, warm = 1 }) => (
  <>
    <div style={{ position: "absolute", left: x - 220, top: floor - 360, width: 440, height: 360, opacity: k, borderRadius: "50%", background: `radial-gradient(ellipse at 50% 80%, rgba(${WARM},${0.28 * warm}), rgba(${WARM},0) 70%)` }} />
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
      <g transform={`translate(${x} ${floor})`} stroke={`rgba(${GOLD},0.85)`} strokeWidth={6} strokeLinecap="round" fill="none">
        <line x1={-140} y1={-110} x2={140} y2={-110} strokeWidth={10} />
        <line x1={-120} y1={-110} x2={-120} y2={0} />
        <line x1={120} y1={-110} x2={120} y2={0} />
        <path d="M 60 -110 L 30 -200 L 80 -260" />
        <path d="M 60 -280 L 120 -250 L 96 -228 L 56 -248 Z" fill={`rgba(${WARM},${0.6 * warm + 0.2})`} />
        <rect x={-100} y={-128} width={110} height={18} fill="rgba(236,232,222,0.8)" stroke="none" />
      </g>
    </svg>
  </>
);

// a pile of files; `n` 0–1 how high it's stacked, `fall` 0–1 toppling
export const Files: React.FC<{ x: number; floor: number; n: number; fall?: number; k?: number }> = ({ x, floor, n, fall = 0, k = 1 }) => (
  <div style={{ position: "absolute", inset: 0, opacity: k }}>
    {Array.from({ length: Math.ceil(n * 12) }, (_, i) => {
      const dx = Math.sin(i * 2.3) * 14 + fall * (i - 4) * 26, dy = fall * (i * 30 - 60);
      return <div key={i} style={{ position: "absolute", left: x - 90 + dx, top: floor - 22 - i * 22 + dy * (i / 12), width: 180, height: 20, borderRadius: 3, background: i % 3 ? "rgb(232,226,212)" : "rgb(210,196,160)", border: "1px solid rgba(120,110,90,0.6)", transform: `rotate(${Math.sin(i * 1.7) * 4 + fall * (i - 6) * 9}deg)`, boxShadow: "0 2px 6px rgba(0,0,0,0.4)" }} />;
    })}
  </div>
);

// the glowing notebook, open; `lines` [{text, k}] lit one by one; a line
// `cross` 0–1 struck through
export const Notebook: React.FC<{ x: number; y: number; w?: number; k?: number; glow?: number; lines: { text: string; k: number; cross?: number }[]; s?: number }> = ({ x, y, w = 640, k = 1, glow = 1, lines, s = 1 }) => {
  if (k <= 0) return null;
  const h = w * 0.62;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: k, transform: `scale(${s})`, filter: `drop-shadow(0 0 ${20 + 40 * glow}px rgba(${GOLD},${0.35 + 0.3 * glow}))` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w / 2 - 4, height: h, background: "rgb(250,244,228)", borderRadius: "10px 2px 2px 10px" }} />
      <div style={{ position: "absolute", right: 0, top: 0, width: w / 2 - 4, height: h, background: "rgb(246,238,218)", borderRadius: "2px 10px 10px 2px" }} />
      <div style={{ position: "absolute", left: w / 2 - 4, top: 0, width: 8, height: h, background: "rgba(160,130,90,0.6)" }} />
      {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ position: "absolute", left: 30, right: 30, top: h * 0.2 + i * h * 0.13, borderTop: "2px solid rgba(150,170,200,0.35)" }} />)}
      {lines.map((l, i) => (
        <div key={i} style={{ position: "absolute", left: 40, right: 40, top: h * 0.2 + i * h * 0.26 - h * 0.11, height: h * 0.2, display: "flex", alignItems: "center", fontSize: w * 0.068, fontWeight: 900, color: "rgb(40,36,30)", opacity: l.k, transform: `translateX(${(1 - l.k) * -20}px)` }}>
          <span style={{ position: "relative" }}>
            {l.text}
            {(l.cross ?? 0) > 0 && <span style={{ position: "absolute", left: 0, top: "50%", width: `${100 * (l.cross ?? 0)}%`, height: 6, background: `rgb(${RED})`, borderRadius: 3 }} />}
          </span>
        </div>
      ))}
    </div>
  );
};

// the 学费 seal slamming down; `t` frames since it hit (−1 = not yet)
export const Seal: React.FC<{ x: number; y: number; t: number; s?: number; rot?: number; text?: string }> = ({ x, y, t, s = 1, rot = -12, text = "学费" }) => {
  if (t < 0) return null;
  const sc = t < 4 ? 1.8 - 0.2 * t : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc * s})`, opacity: Math.min(1, t / 2 + 0.3), padding: "6px 22px", border: `6px solid rgb(${RED})`, borderRadius: 12, color: `rgb(${RED})`, fontSize: 64, fontWeight: 900, letterSpacing: 10, whiteSpace: "nowrap", background: "rgba(226,62,62,0.08)", boxShadow: `0 0 ${20 * Math.exp(-t / 6)}px rgba(${RED},0.8)` }}>{text}</div>
  );
};

// a quote slip (报价单) with one line missing
export const Quote: React.FC<{ x: number; y: number; k?: number; rot?: number }> = ({ x, y, k = 1, rot = 0 }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x - 140, top: y - 110, width: 280, height: 220, opacity: k, transform: `rotate(${rot}deg)`, background: "rgb(244,240,230)", borderRadius: 6, padding: "16px 22px", boxSizing: "border-box", color: "rgb(30,30,34)", boxShadow: "0 8px 24px rgba(0,0,0,0.6)" }}>
      <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: 6, textAlign: "center" }}>报价单</div>
      {["人工", "材料", "", "运输"].map((r, i) => (
        <div key={i} style={{ marginTop: 8, height: 26, borderBottom: r ? "2px solid rgba(30,30,34,0.25)" : `3px dashed rgb(${RED})`, fontSize: 22, fontWeight: 900, color: r ? "rgb(60,60,66)" : `rgb(${RED})` }}>{r || "漏了一项"}</div>
      ))}
    </div>
  );

// a chat message that came too late
export const Late: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: k, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
      <div style={{ padding: "12px 24px", borderRadius: 22, background: "rgba(120,200,140,0.95)", color: "rgb(20,30,24)", fontSize: 32, fontWeight: 900, whiteSpace: "nowrap" }}>收到，我晚点说</div>
      <div style={{ fontFamily: "monospace", fontSize: 26, color: `rgb(${RED})`, fontWeight: 900 }}>已过期 · 晚了一步</div>
    </div>
  );

// a crack, drawn `k` 0–1 of the way from (x, y)
export const Crack: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => {
  if (k <= 0) return null;
  const pts = [[0, 0], [30, 40], [10, 80], [50, 120], [30, 170], [70, 210], [60, 260]];
  const n = Math.max(2, Math.ceil(pts.length * k));
  const d = pts.slice(0, n).map(([px, py], i) => `${i ? "L" : "M"} ${x + px * s} ${y + py * s}`).join(" ");
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <path d={d} stroke={`rgb(${RED})`} strokeWidth={8} fill="none" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 12px rgba(${RED},0.9))` }} />
      <path d={`M ${x + 30 * s} ${y + 40 * s} L ${x + 80 * s} ${y + 50 * s} M ${x + 50 * s} ${y + 120 * s} L ${x + 10 * s} ${y + 150 * s}`} stroke={`rgba(${RED},${k})`} strokeWidth={5} fill="none" />
    </svg>
  );
};

// a path of light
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
