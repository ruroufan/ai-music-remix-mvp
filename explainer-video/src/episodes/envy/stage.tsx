import React from "react";
import { Stick } from "../desire/contract";

// 《羡慕》's picture: the dark theatre and stick figures of 《欲望》 /
// 《注意力》 — someone else's glowing stage far off; the photos that fly out
// of a phone and pile onto him; the bill that hangs down from that stage,
// line by line; a fork in the road (a steep climb to the stage, a quiet
// path of his own); and the bill folded into his pocket.

export const GOLD = "255, 206, 120";
export const STAGE = "255, 236, 200"; // the stage's hard white-gold glare
export const DIM = "130, 136, 148";
export const RED = "226, 62, 62";
export const WARM = "255, 180, 110";

// someone else's stage: a lit platform, a halo, a figure with arms raised
export const Stage: React.FC<{ x: number; y: number; w?: number; k?: number; glare?: number; s?: number; opacity?: number }> = ({ x, y, w = 520, k = 1, glare = 1, s = 0.8, opacity = 1 }) => {
  const h = w * 0.16;
  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <div style={{ position: "absolute", left: x - w * 0.9, top: y - w * 1.0, width: w * 1.8, height: w * 1.3, borderRadius: "50%", background: `radial-gradient(rgba(${STAGE},${0.5 * k * glare}), rgba(${GOLD},${0.18 * k * glare}) 40%, rgba(${GOLD},0) 70%)` }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id={`beam${x}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={`rgba(${STAGE},0)`} />
            <stop offset="1" stopColor={`rgba(${STAGE},${0.35 * k * glare})`} />
          </linearGradient>
        </defs>
        <polygon points={`${x - 30},${y - w * 1.1} ${x + 30},${y - w * 1.1} ${x + w * 0.32},${y} ${x - w * 0.32},${y}`} fill={`url(#beam${x})`} />
        <polygon points={`${x - w / 2},${y} ${x + w / 2},${y} ${x + w / 2 + 20},${y + h} ${x - w / 2 - 20},${y + h}`} fill="rgba(46,40,36,0.98)" stroke={`rgba(${GOLD},${0.7 * k})`} strokeWidth={3} />
        <rect x={x - w / 2} y={y - 4} width={w} height={8} fill={`rgba(${STAGE},${0.9 * k})`} />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={x - w / 2 + (w / 8) * i} cy={y + h * 0.55} r={5} fill={`rgba(${GOLD},${k})`} />)}
      </svg>
      <Stick x={x} floor={y} s={s} look={0.5} handL={{ x: -40, y: -70 }} handR={{ x: 40, y: -70 }} smile={0.8} ink={`255, 246, 228`} rgb={STAGE} glow={0.9 * k} />
    </div>
  );
};

// a photo out of the feed: a polaroid with a picture and a caption
export type PhotoKind = "body" | "travel" | "work";
export const Photo: React.FC<{ kind: PhotoKind; x: number; y: number; w?: number; rot?: number; k?: number; s?: number; caption: string }> = ({ kind, x, y, w = 240, rot = 0, k = 1, s = 1, caption }) => {
  const h = w * 1.15, ph = w * 0.86;
  const pic = {
    body: (
      <>
        <rect width={ph} height={ph} fill="rgb(255,170,120)" />
        <circle cx={ph / 2} cy={ph * 0.24} r={ph * 0.1} fill="rgb(60,40,40)" />
        <path d={`M ${ph * 0.26} ${ph * 0.4} L ${ph * 0.74} ${ph * 0.4} L ${ph * 0.6} ${ph * 0.66} L ${ph * 0.4} ${ph * 0.66} Z`} fill="rgb(60,40,40)" />
        <rect x={ph * 0.42} y={ph * 0.66} width={ph * 0.06} height={ph * 0.3} fill="rgb(60,40,40)" />
        <rect x={ph * 0.52} y={ph * 0.66} width={ph * 0.06} height={ph * 0.3} fill="rgb(60,40,40)" />
        <path d={`M ${ph * 0.26} ${ph * 0.42} q -0.12 0 ${-ph * 0.1} ${-ph * 0.18} M ${ph * 0.74} ${ph * 0.42} q 0.12 0 ${ph * 0.1} ${-ph * 0.18}`} stroke="rgb(60,40,40)" strokeWidth={ph * 0.07} strokeLinecap="round" fill="none" />
      </>
    ),
    travel: (
      <>
        <rect width={ph} height={ph * 0.6} fill="rgb(110,190,240)" />
        <rect y={ph * 0.6} width={ph} height={ph * 0.4} fill="rgb(240,210,150)" />
        <circle cx={ph * 0.75} cy={ph * 0.22} r={ph * 0.1} fill="rgb(255,230,120)" />
        <path d={`M 0 ${ph * 0.6} q ${ph * 0.25} ${-ph * 0.06} ${ph * 0.5} 0 t ${ph * 0.5} 0`} stroke="white" strokeWidth={6} fill="none" />
        <path d={`M ${ph * 0.25} ${ph * 0.95} Q ${ph * 0.22} ${ph * 0.6} ${ph * 0.3} ${ph * 0.34}`} stroke="rgb(110,80,50)" strokeWidth={10} fill="none" />
        {[-50, -10, 30, 70].map((a) => <path key={a} d={`M ${ph * 0.3} ${ph * 0.34} q ${Math.cos((a * Math.PI) / 180) * 40} ${Math.sin((a * Math.PI) / 180) * 20 - 10} ${Math.cos((a * Math.PI) / 180) * 80} ${Math.sin((a * Math.PI) / 180) * 40 + 10}`} stroke="rgb(60,150,80)" strokeWidth={12} fill="none" strokeLinecap="round" />)}
      </>
    ),
    work: (
      <>
        <rect width={ph} height={ph} fill="rgb(250,236,210)" />
        <rect x={ph * 0.18} y={ph * 0.3} width={ph * 0.5} height={ph * 0.32} rx={6} fill="rgb(50,56,70)" />
        <rect x={ph * 0.22} y={ph * 0.34} width={ph * 0.42} height={ph * 0.24} fill="rgb(140,200,255)" />
        <rect x={ph * 0.1} y={ph * 0.62} width={ph * 0.66} height={ph * 0.05} rx={3} fill="rgb(50,56,70)" />
        <rect x={ph * 0.74} y={ph * 0.48} width={ph * 0.12} height={ph * 0.16} rx={4} fill="rgb(200,120,80)" />
        <rect y={ph * 0.67} width={ph} height={ph * 0.33} fill="rgb(150,110,80)" />
      </>
    ),
  }[kind];
  return (
    <div style={{ position: "absolute", left: x - (w * s) / 2, top: y - (h * s) / 2, width: w * s, height: h * s, opacity: k, transform: `rotate(${rot}deg)` }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", background: "rgb(248,246,240)", borderRadius: 6, boxShadow: "0 10px 30px rgba(0,0,0,0.6), 0 0 30px rgba(255,220,170,0.25)", padding: w * 0.07, boxSizing: "border-box" }}>
        <svg width={ph} height={ph} style={{ display: "block", borderRadius: 3 }}>{pic}</svg>
        <div style={{ textAlign: "center", fontSize: w * 0.11, fontWeight: 900, color: "rgb(40,40,46)", marginTop: w * 0.025, whiteSpace: "nowrap" }}>{caption}</div>
      </div>
    </div>
  );
};

// the bill: a long receipt with a zigzag foot; rows light one by one
export type BillRow = { label: string; value: string; k: number; red?: boolean };
export const Bill: React.FC<{ x: number; y: number; w?: number; rows: BillRow[]; k?: number; s?: number; rot?: number; title?: string }> = ({ x, y, w = 560, rows, k = 1, s = 1, rot = 0, title = "账单" }) => {
  const rowH = 74;
  const h = 150 + rows.length * rowH + 40;
  const zig = Array.from({ length: 21 }, (_, i) => `${(w / 20) * i},${h + (i % 2 ? 18 : 0)}`).join(" ");
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: h + 20, opacity: k, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: "50% 0", filter: "drop-shadow(0 0 40px rgba(255,236,200,0.35))" }}>
      <svg width={w} height={h + 20} style={{ position: "absolute", inset: 0 }}>
        <polygon points={`0,0 ${w},0 ${zig.split(" ").reverse().join(" ")}`} fill="rgb(244,240,230)" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", fontSize: 60, fontWeight: 900, letterSpacing: 20, color: "rgb(30,30,34)" }}>{title}</div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 112, borderTop: "3px dashed rgba(30,30,34,0.5)" }} />
      {rows.map((r, i) => (
        <div key={i} style={{ position: "absolute", left: 36, right: 36, top: 136 + i * rowH, height: rowH - 14, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 38, fontWeight: 900, color: r.red ? `rgb(${RED})` : "rgb(30,30,34)", opacity: 0.12 + 0.88 * r.k, background: r.k > 0 ? `rgba(${r.red ? RED : GOLD},${0.18 * r.k})` : undefined, borderRadius: 8, padding: "0 14px", transform: `scale(${1 + 0.06 * Math.max(0, 1 - Math.abs(r.k - 0.5) * 2)})` }}>
          <span>{r.label}</span>
          <span style={{ fontFamily: "monospace", letterSpacing: 2 }}>{r.value}</span>
        </div>
      ))}
    </div>
  );
};

// the fork: from (x, floor) a steep road climbs left to the stage, a quiet
// path bends right; `left` / `right` light each one (0–1)
export const Fork: React.FC<{ x: number; floor: number; left: number; right: number; k?: number }> = ({ x, floor, left, right, k = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <defs>
      <linearGradient id="steep" x1="1" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor={`rgba(${STAGE},${0.12 + 0.3 * left})`} />
        <stop offset="1" stopColor={`rgba(${STAGE},${0.05 + 0.5 * left})`} />
      </linearGradient>
      <linearGradient id="quiet" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor={`rgba(${WARM},${0.12 + 0.35 * right})`} />
        <stop offset="1" stopColor={`rgba(${WARM},${0.04 + 0.2 * right})`} />
      </linearGradient>
    </defs>
    {/* the steep climb, with rocks */}
    <polygon points={`${x - 120},${floor + 40} ${x + 20},${floor + 40} ${x - 470},${330} ${x - 540},${330}`} fill="url(#steep)" stroke={`rgba(${STAGE},${0.3 + 0.5 * left})`} strokeWidth={3} />
    {[0.25, 0.45, 0.65, 0.82].map((u, i) => <polygon key={i} points={`${x - 60 - 470 * u},${floor + 40 - (floor - 290) * u} l 26 -14 l 18 14 z`} fill={`rgba(150,140,130,${0.5 + 0.4 * left})`} />)}
    {/* the quiet path */}
    <path d={`M ${x - 20} ${floor + 40} C ${x + 160} ${floor - 40}, ${x + 420} ${floor - 30}, ${x + 760} ${floor - 120}`} stroke="url(#quiet)" strokeWidth={90} fill="none" strokeLinecap="round" />
    <path d={`M ${x - 20} ${floor + 40} C ${x + 160} ${floor - 40}, ${x + 420} ${floor - 30}, ${x + 760} ${floor - 120}`} stroke={`rgba(${WARM},${0.3 + 0.6 * right})`} strokeWidth={3} strokeDasharray="14 18" fill="none" />
  </svg>
);

// a bar: a labelled glowing column (for 别人的结果 vs 自己的过程)
export const Bar: React.FC<{ x: number; floor: number; h: number; label: string; rgb: string; k?: number; w?: number }> = ({ x, floor, h, label, rgb, k = 1, w = 90 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: floor - h, width: w, height: h, opacity: k, background: `linear-gradient(rgba(${rgb},0.95), rgba(${rgb},0.4))`, borderRadius: "8px 8px 0 0", boxShadow: `0 0 30px rgba(${rgb},0.6)` }}>
    <div style={{ position: "absolute", left: "50%", top: -56, transform: "translateX(-50%)", fontSize: 34, fontWeight: 900, color: `rgb(${rgb})`, whiteSpace: "nowrap" }}>{label}</div>
  </div>
);
