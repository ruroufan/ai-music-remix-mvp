import React from "react";
import { random } from "remotion";

// 《情绪》's picture: the dark theatre and stick figures of 《欲望》 /
// 《时间》 — a fireball hanging over his head, smoking; the same sentence on
// a slip of paper drifting to two people (one fire goes out, one blows up);
// three fires slamming into him; a pause button that freezes the fire in
// mid-air with a tag on it (被冒犯); a calendar flipping a year and the big
// things shrinking to dust; a shadow at the wheel; and the fire, at last,
// turned into a small lamp he carries.

export const FIRE = "255, 110, 50";
export const EMBER = "255, 180, 90";
export const GOLD = "255, 206, 120";
export const ICE = "170, 210, 255";
export const DIM = "130, 136, 148";
export const PAPER = "236, 230, 214";
export const SHADOW = "200, 50, 50";

// a fireball: a hot core, flickering tongues, smoke rising off the top.
// `freeze` stops the flicker and turns it glassy blue-white; `burst` (0..1)
// blows it apart.
export const Fireball: React.FC<{ x: number; y: number; r: number; frame: number; k?: number; freeze?: number; smoke?: number; burst?: number; seed?: string }> = ({ x, y, r, frame, k = 1, freeze = 0, smoke = 1, burst = 0, seed = "fb" }) => {
  if (k <= 0.01 || r <= 0.5) return null;
  const f = freeze > 0.5 ? Math.floor(frame * (1 - freeze) + 40 * freeze) : frame;
  const mixc = (a: number[], b: number[], u: number) => a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(",");
  const hot = mixc([255, 110, 50], [190, 220, 255], freeze);
  const core = mixc([255, 236, 170], [240, 248, 255], freeze);
  const tongues = 9;
  const pts = Array.from({ length: tongues * 2 }, (_, i) => {
    const a = (i / (tongues * 2)) * Math.PI * 2 - Math.PI / 2;
    const up = Math.max(0, -Math.sin(a)); // taller on top
    const fl = i % 2 ? 0.92 : 1.15 + 0.35 * up + 0.18 * Math.sin(f / 2.3 + i * 1.7) * (1 - freeze);
    const rr = r * fl * (1 + burst * 2.5);
    return `${x + Math.cos(a) * rr * (1 - 0.15 * up)},${y + Math.sin(a) * rr - r * 0.25 * up}`;
  }).join(" ");
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: k * (1 - burst), pointerEvents: "none" }}>
      <defs>
        <radialGradient id={`fbg-${seed}`}>
          <stop offset="0" stopColor={`rgb(${core})`} />
          <stop offset="0.55" stopColor={`rgb(${hot})`} />
          <stop offset="1" stopColor={`rgba(${hot},0)`} />
        </radialGradient>
      </defs>
      {smoke > 0 &&
        Array.from({ length: 6 }, (_, i) => {
          const u = ((frame * (1 - freeze) + 40 * freeze) / 50 + i / 6) % 1;
          const sx = x + (random(`${seed}-sx-${i}`) - 0.5) * r * 0.8 + Math.sin(u * 6 + i) * r * 0.3;
          return <circle key={i} cx={sx} cy={y - r * 1.2 - u * r * 2.4} r={r * (0.25 + 0.5 * u)} fill={`rgba(120,120,130,${0.3 * smoke * (1 - u)})`} style={{ filter: "blur(6px)" }} />;
        })}
      <circle cx={x} cy={y} r={r * 2.2} fill={`rgba(${hot},${0.16 * (1 - 0.5 * freeze)})`} style={{ filter: "blur(18px)" }} />
      <polygon points={pts} fill={`url(#fbg-${seed})`} style={{ filter: `drop-shadow(0 0 ${r * 0.5}px rgba(${hot},0.9))` }} />
      <circle cx={x} cy={y + r * 0.1} r={r * 0.55} fill={`rgba(${core},0.9)`} />
      {freeze > 0 && <circle cx={x} cy={y} r={r * 1.45} fill="none" stroke={`rgba(${ICE},${0.7 * freeze})`} strokeWidth={3} strokeDasharray="12 8" />}
    </svg>
  );
};

// an explosion: a ring of sparks and a flash
export const Blast: React.FC<{ x: number; y: number; frame: number; at: number; power?: number; seed?: string }> = ({ x, y, frame, at, power = 1, seed = "bl" }) => {
  const t = frame - at;
  if (t < 0 || t > 40) return null;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <circle cx={x} cy={y} r={40 + 30 * t * power} fill="none" stroke={`rgba(${EMBER},${Math.max(0, 1 - t / 20)})`} strokeWidth={10 * Math.max(0, 1 - t / 20)} />
      <circle cx={x} cy={y} r={160 * power} fill={`rgba(255,230,180,${Math.max(0, 0.8 - t / 8)})`} style={{ filter: "blur(20px)" }} />
      {Array.from({ length: 26 }, (_, i) => {
        const a = random(`${seed}-a-${i}`) * Math.PI * 2;
        const v = (8 + random(`${seed}-v-${i}`) * 14) * power;
        return <circle key={i} cx={x + Math.cos(a) * v * t} cy={y + Math.sin(a) * v * t + 0.3 * t * t} r={3 + 5 * random(`${seed}-r-${i}`)} fill={`rgba(${i % 3 ? FIRE : EMBER},${Math.max(0, 1 - t / 40)})`} />;
      })}
    </svg>
  );
};

// a slip of paper with words on it
export const Note: React.FC<{ x: number; y: number; text: string; k?: number; rot?: number; s?: number; burn?: number }> = ({ x, y, text, k = 1, rot = 0, s = 1, burn = 0 }) =>
  k <= 0.01 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: k * (1 - burn), padding: "12px 26px", background: `rgba(${PAPER},0.95)`, borderRadius: 4, boxShadow: `0 0 24px rgba(${PAPER},0.35)${burn > 0 ? `, 0 0 40px rgba(${FIRE},${burn})` : ""}`, fontSize: 34, fontWeight: 900, color: "rgb(30,30,36)", whiteSpace: "nowrap", letterSpacing: 2 }}>{text}</div>
  );

// a label tied to something
export const Tag: React.FC<{ x: number; y: number; text: string; k: number; rgb?: string; size?: number }> = ({ x, y, text, k, rgb = PAPER, size = 40 }) =>
  k <= 0.01 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * Math.min(1, k)}) rotate(-6deg)`, opacity: Math.min(1, k), padding: "8px 22px", border: `3px solid rgb(${rgb})`, borderRadius: 8, background: "rgba(10,12,16,0.9)", fontSize: size, fontWeight: 900, color: `rgb(${rgb})`, letterSpacing: 4, whiteSpace: "nowrap", boxShadow: `0 0 20px rgba(${rgb},0.5)` }}>{text}</div>
  );

// a big pause button; `press` 0..1 pushes it in
export const PauseButton: React.FC<{ x: number; y: number; r?: number; k?: number; press?: number; glow?: number }> = ({ x, y, r = 70, k = 1, press = 0, glow = 0 }) =>
  k <= 0.01 ? null : (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k, overflow: "visible" }}>
      <circle cx={x} cy={y + 8} r={r} fill="rgba(0,0,0,0.6)" />
      <circle cx={x} cy={y + 6 * press} r={r} fill={`rgba(20,30,44,0.95)`} stroke={`rgb(${ICE})`} strokeWidth={5} style={{ filter: `drop-shadow(0 0 ${12 + 30 * glow}px rgba(${ICE},${0.5 + 0.5 * glow}))` }} />
      <rect x={x - r * 0.32} y={y - r * 0.4 + 6 * press} width={r * 0.2} height={r * 0.8} rx={4} fill={`rgb(${ICE})`} />
      <rect x={x + r * 0.12} y={y - r * 0.4 + 6 * press} width={r * 0.2} height={r * 0.8} rx={4} fill={`rgb(${ICE})`} />
    </svg>
  );

// a steering wheel
export const Wheel: React.FC<{ x: number; y: number; r?: number; rot?: number; rgb?: string; glow?: number; opacity?: number }> = ({ x, y, r = 70, rot = 0, rgb = DIM, glow = 0, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity, overflow: "visible", filter: glow > 0 ? `drop-shadow(0 0 ${20 * glow}px rgba(${rgb},0.9))` : undefined }}>
    <g transform={`translate(${x} ${y}) rotate(${rot})`} stroke={`rgb(${rgb})`} fill="none" strokeLinecap="round">
      <circle r={r} strokeWidth={12} />
      <circle r={r * 0.22} strokeWidth={8} fill={`rgba(${rgb},0.4)`} />
      {[90, 210, 330].map((a) => <line key={a} x1={Math.cos((a * Math.PI) / 180) * r * 0.22} y1={Math.sin((a * Math.PI) / 180) * r * 0.22} x2={Math.cos((a * Math.PI) / 180) * r} y2={Math.sin((a * Math.PI) / 180) * r} strokeWidth={9} />)}
    </g>
  </svg>
);

// a small lantern, hanging from (x, y) — the fire, tamed
export const Lantern: React.FC<{ x: number; y: number; s?: number; frame: number; k?: number }> = ({ x, y, s = 1, frame, k = 1 }) => {
  if (k <= 0.01) return null;
  const fl = 0.85 + 0.15 * Math.sin(frame / 3) * Math.sin(frame / 7);
  const w = 34 * s, h = 46 * s;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: k }}>
      <circle cx={x} cy={y + 20 * s + h / 2} r={110 * s} fill={`rgba(${GOLD},${0.22 * fl})`} style={{ filter: "blur(20px)" }} />
      <line x1={x} y1={y} x2={x} y2={y + 20 * s} stroke={`rgb(${GOLD})`} strokeWidth={3 * s} />
      <rect x={x - w / 2} y={y + 20 * s} width={w} height={h} rx={8 * s} fill={`rgba(${GOLD},${0.35 * fl})`} stroke={`rgb(${GOLD})`} strokeWidth={4 * s} style={{ filter: `drop-shadow(0 0 ${16 * s}px rgba(${GOLD},0.9))` }} />
      <ellipse cx={x} cy={y + 20 * s + h * 0.55} rx={7 * s} ry={11 * s * fl} fill="rgb(255,240,200)" />
      <rect x={x - w / 2 - 4 * s} y={y + 16 * s} width={w + 8 * s} height={6 * s} rx={3 * s} fill={`rgb(${GOLD})`} />
    </svg>
  );
};

// dust: something big crumbling and blowing away to the right
export const Dust: React.FC<{ x: number; y: number; w: number; h: number; u: number; seed: string; rgb?: string }> = ({ x, y, w, h, u, seed, rgb = DIM }) =>
  u <= 0 || u >= 1 ? null : (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      {Array.from({ length: 40 }, (_, i) => {
        const px = x + (random(`${seed}-x-${i}`) - 0.5) * w, py = y + (random(`${seed}-y-${i}`) - 0.5) * h;
        const v = 0.5 + random(`${seed}-v-${i}`);
        return <circle key={i} cx={px + 600 * u * v} cy={py - 160 * u * v + 40 * Math.sin(u * 8 + i)} r={2 + 3 * random(`${seed}-r-${i}`)} fill={`rgba(${rgb},${0.8 * (1 - u)})`} />;
      })}
    </svg>
  );
