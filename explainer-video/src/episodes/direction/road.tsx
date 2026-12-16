import React from "react";

// 《方向》's picture: the dark theatre and stick figures of 《欲望》 / 《痛苦》 —
// a treadmill he runs on flat out, going nowhere; fog in front of him when
// it stops; then two roads from where he stands — one straight to a light
// on the horizon, one curling round and round on itself; a shadow he hands
// the paperwork to; a map he reads at the fork; and at last the straight
// road, walked steadily, into the light.

export const WARM = "255, 196, 110";
export const DIM = "120, 126, 138";
export const INK = "232, 236, 242";
export const FOG = "150, 160, 176";
export const H = 420; // the horizon
export const VP = { x: 1320, y: H }; // where the straight road goes, and the light
export const BASE = { x: 900, y: 840 }; // where he stands, at the foot of both roads

// a point on the straight road: p 0 at his feet … 1 at the light; returns
// where to stand and how big to be (linear perspective)
export const onRoad = (p: number, s0 = 1.25) => {
  const q = 1 - Math.pow(1 - p, 1.6); // ease so walking slows into the distance
  const y = BASE.y + (VP.y - BASE.y) * q;
  return { x: BASE.x + (VP.x - BASE.x) * q, floor: y, s: s0 * Math.max(0.02, (y - H) / (BASE.y - H)) };
};

// the treadmill; `run` scrolls the belt
export const Treadmill: React.FC<{ x: number; floor: number; s?: number; frame: number; speed?: number; opacity?: number }> = ({ x, floor, s = 1, frame, speed = 1, opacity = 1 }) => {
  const off = (frame * 14 * speed) % 40;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity, overflow: "visible" }}>
      <g transform={`translate(${x} ${floor}) scale(${s})`}>
        <path d="M-170 0 L170 0 L190 22 L-190 22 Z" fill="#15181e" stroke="rgba(200,206,220,0.6)" strokeWidth={3} />
        <clipPath id="belt"><rect x={-168} y={-8} width={336} height={10} /></clipPath>
        <rect x={-168} y={-8} width={336} height={10} fill="#0a0c10" />
        <g clipPath="url(#belt)">
          {Array.from({ length: 11 }, (_, i) => <rect key={i} x={-190 + i * 40 - off} y={-8} width={16} height={10} fill="rgba(200,206,220,0.35)" />)}
        </g>
        {/* the upright and the console */}
        <path d="M150 0 L120 -210 M130 -210 L60 -200" stroke="rgba(200,206,220,0.75)" strokeWidth={8} strokeLinecap="round" fill="none" />
        <rect x={100} y={-236} width={70} height={34} rx={6} fill="#12151b" stroke="rgba(200,206,220,0.7)" strokeWidth={3} />
        <text x={135} y={-212} fontFamily="monospace" fontSize={18} fill={speed > 0.1 ? "rgb(255,90,80)" : "rgba(200,206,220,0.5)"} textAnchor="middle">{speed > 0.1 ? (12 * speed).toFixed(1) : "0.0"}</text>
      </g>
    </svg>
  );
};

// streaks rushing past, how hard = k
export const SpeedLines: React.FC<{ frame: number; k: number; y0?: number; y1?: number }> = ({ frame, k, y0 = 200, y1 = 860 }) =>
  k <= 0.01 ? null : (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 26 }, (_, i) => {
        const y = y0 + ((i * 97) % (y1 - y0));
        const len = 120 + ((i * 53) % 260);
        const x = 1920 - (((frame * (40 + (i % 5) * 12) + i * 311) % 2400));
        return <line key={i} x1={x} y1={y} x2={x + len * k} y2={y} stroke={`rgba(${INK},${0.08 + 0.25 * k * ((i % 3) / 2)})`} strokeWidth={2 + (i % 3)} strokeLinecap="round" />;
      })}
    </svg>
  );

// a bank of fog, drifting; `k` thickness
export const Fog: React.FC<{ frame: number; k: number; x?: number; w?: number }> = ({ frame, k, x = 1250, w = 1300 }) =>
  k <= 0.01 ? null : (
    <div style={{ position: "absolute", inset: 0, opacity: k, pointerEvents: "none" }}>
      {Array.from({ length: 9 }, (_, i) => {
        const cx = x - w / 2 + ((i * 173 + frame * (0.6 + 0.2 * (i % 3))) % w);
        const cy = 380 + ((i * 89) % 420);
        const r = 220 + ((i * 61) % 180);
        return <div key={i} style={{ position: "absolute", left: cx - r, top: cy - r * 0.6, width: 2 * r, height: 1.2 * r, borderRadius: "50%", background: `radial-gradient(ellipse, rgba(${FOG},0.32) 0%, rgba(${FOG},0) 70%)`, filter: "blur(20px)" }} />;
      })}
    </div>
  );

// the loop: off to the left of the fork, round and round
export const LOOP = "M900 860 C760 820 520 800 440 700 C360 600 460 520 560 560 C660 600 620 700 520 700 C420 700 400 600 470 580";
// the two roads; `straight` / `loop` 0..1 draw them on; `hot` lights one
export const Roads: React.FC<{ straight: number; loop: number; warm?: number; loopDim?: number }> = ({ straight, loop, warm = 0.6, loopDim = 0 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="road" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor={`rgba(${WARM},${0.1 + 0.15 * warm})`} />
        <stop offset="1" stopColor={`rgba(${WARM},${0.25 + 0.5 * warm})`} />
      </linearGradient>
    </defs>
    {straight > 0 && (
      <g opacity={straight}>
        <path d={`M${BASE.x - 150} ${BASE.y + 40} L${VP.x - 6} ${VP.y} L${VP.x + 6} ${VP.y} L${BASE.x + 150} ${BASE.y + 40} Z`} fill="url(#road)" />
        <path d={`M${BASE.x} ${BASE.y + 40} L${VP.x} ${VP.y}`} stroke={`rgba(${WARM},${0.3 + 0.4 * warm})`} strokeWidth={4} strokeDasharray="30 30" />
      </g>
    )}
    {loop > 0 && (
      <g opacity={1 - 0.5 * loopDim}>
        <path d={LOOP} fill="none" stroke={`rgba(${DIM},0.35)`} strokeWidth={70} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - loop} />
        <path d={LOOP} fill="none" stroke={`rgba(${DIM},0.7)`} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="0.02 0.02" strokeDashoffset={0} opacity={loop} />
      </g>
    )}
  </svg>
);

// a point along the loop (0..1) — for someone running round it
export const loopPoint = (t: number) => {
  // sample the cubic segments of LOOP
  const segs = [
    [[900, 860], [760, 820], [520, 800], [440, 700]],
    [[440, 700], [360, 600], [460, 520], [560, 560]],
    [[560, 560], [660, 600], [620, 700], [520, 700]],
    [[520, 700], [420, 700], [400, 600], [470, 580]],
  ];
  const u = Math.max(0, Math.min(0.9999, t)) * segs.length;
  const [a, b, c, d] = segs[Math.floor(u)];
  const k = u - Math.floor(u), m = 1 - k;
  const f = (i: number) => m * m * m * a[i] + 3 * m * m * k * b[i] + 3 * m * k * k * c[i] + k * k * k * d[i];
  return { x: f(0), y: f(1) };
};

// the light on the horizon
export const Beacon: React.FC<{ k: number; frame: number; r?: number }> = ({ k, frame, r = 160 }) =>
  k <= 0.01 ? null : (
    <div style={{ position: "absolute", left: VP.x - r * 2, top: VP.y - r * 2, width: r * 4, height: r * 4, borderRadius: "50%", opacity: k * (0.9 + 0.1 * Math.sin(frame / 10)), background: `radial-gradient(circle, rgba(255,240,210,0.95) 0%, rgba(${WARM},0.55) 12%, rgba(${WARM},0.12) 40%, rgba(${WARM},0) 70%)` }} />
  );

// a to-do list being ticked off
export const Checklist: React.FC<{ x: number; y: number; done: number; opacity?: number; n?: number }> = ({ x, y, done, opacity = 1, n = 9 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity }}>
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={240} height={40 + n * 38} rx={10} fill="rgba(240,236,226,0.92)" />
      {Array.from({ length: n }, (_, i) => {
        const yy = 36 + i * 38;
        const w = 120 + ((i * 37) % 70);
        const struck = Math.max(0, Math.min(1, done - i));
        return (
          <g key={i}>
            <rect x={20} y={yy - 12} width={16} height={16} rx={3} fill="none" stroke="rgba(40,40,50,0.7)" strokeWidth={2} />
            {struck > 0.5 && <path d={`M22 ${yy - 4} L28 ${yy + 2} L38 ${yy - 14}`} stroke="rgb(200,60,50)" strokeWidth={3} fill="none" />}
            <rect x={50} y={yy - 8} width={w} height={8} rx={4} fill="rgba(40,40,50,0.45)" />
            {struck > 0 && <line x1={46} y1={yy - 4} x2={46 + (w + 8) * struck} y2={yy - 4} stroke="rgb(200,60,50)" strokeWidth={3} />}
          </g>
        );
      })}
    </g>
  </svg>
);

// a stack of papers
export const Papers: React.FC<{ x: number; y: number; n?: number; opacity?: number; rot?: number }> = ({ x, y, n = 6, opacity = 1, rot = 0 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity, overflow: "visible" }}>
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${(i % 2 ? 3 : -3)} ${-i * 9}) rotate(${(i % 3) - 1})`}>
          <rect x={-60} y={-8} width={120} height={10} fill="rgba(236,232,220,0.95)" stroke="rgba(120,116,108,0.8)" strokeWidth={1} />
        </g>
      ))}
    </g>
  </svg>
);

// a map held open; `open` 0 folded … 1 open; the route on it to the light
export const MapSheet: React.FC<{ x: number; y: number; open: number; s?: number; frame: number; glow?: number }> = ({ x, y, open, s = 1, frame, glow = 0 }) => {
  if (open <= 0.02) return null;
  const w = 220 * open, h = 140;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform={`translate(${x} ${y}) scale(${s})`} style={{ filter: glow > 0 ? `drop-shadow(0 0 ${20 * glow}px rgba(${WARM},0.8))` : undefined }}>
        <path d={`M${-w / 2} ${-h / 2} L${-w / 6} ${-h / 2 + 8} L${w / 6} ${-h / 2} L${w / 2} ${-h / 2 + 8} L${w / 2} ${h / 2} L${w / 6} ${h / 2 - 8} L${-w / 6} ${h / 2} L${-w / 2} ${h / 2 - 8} Z`} fill="rgba(238,226,196,0.95)" stroke="rgba(120,100,70,0.9)" strokeWidth={2} />
        {open > 0.6 && (
          <g opacity={(open - 0.6) / 0.4}>
            <path d={`M${-w * 0.38} ${h * 0.3} Q${-w * 0.1} ${h * 0.25} ${-w * 0.05} 0 Q${w * 0.05} ${-h * 0.25} ${w * 0.36} ${-h * 0.3}`} fill="none" stroke="rgb(200,70,50)" strokeWidth={3} strokeDasharray="8 6" strokeDashoffset={-frame} />
            <path d={`M${-w * 0.05} 0 Q${-w * 0.3} ${-h * 0.2} ${-w * 0.2} ${-h * 0.35} Q${-w * 0.05} ${-h * 0.3} ${-w * 0.15} ${-h * 0.15}`} fill="none" stroke="rgba(90,80,70,0.6)" strokeWidth={2} />
            <circle cx={w * 0.36} cy={-h * 0.3} r={7} fill={`rgb(${WARM})`} />
            <path d={`M${-w * 0.38 - 6} ${h * 0.3 - 6} L${-w * 0.38 + 6} ${h * 0.3 + 6} M${-w * 0.38 + 6} ${h * 0.3 - 6} L${-w * 0.38 - 6} ${h * 0.3 + 6}`} stroke="rgb(200,70,50)" strokeWidth={3} />
          </g>
        )}
      </g>
    </svg>
  );
};

// a clock face, walking beside him at the end
export const Clock: React.FC<{ x: number; y: number; r?: number; frame: number; opacity?: number }> = ({ x, y, r = 46, frame, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity, overflow: "visible" }}>
    <g transform={`translate(${x} ${y})`} style={{ filter: `drop-shadow(0 0 16px rgba(${WARM},0.8))` }}>
      <circle cx={0} cy={0} r={r} fill="rgba(20,16,10,0.9)" stroke={`rgb(${WARM})`} strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * 2 * Math.PI;
        return <line key={i} x1={Math.sin(a) * r * 0.78} y1={-Math.cos(a) * r * 0.78} x2={Math.sin(a) * r * 0.9} y2={-Math.cos(a) * r * 0.9} stroke={`rgb(${WARM})`} strokeWidth={2} />;
      })}
      <line x1={0} y1={0} x2={Math.sin(frame / 40) * r * 0.5} y2={-Math.cos(frame / 40) * r * 0.5} stroke={`rgb(${WARM})`} strokeWidth={4} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin(frame / 6) * r * 0.72} y2={-Math.cos(frame / 6) * r * 0.72} stroke={`rgb(${WARM})`} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  </svg>
);
