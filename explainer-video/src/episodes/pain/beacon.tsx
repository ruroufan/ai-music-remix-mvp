import React from "react";

// 《痛苦》's picture: the dark theatre and stick figures of 《欲望》 / 《圈子》 —
// and above his head a red alarm beacon, spinning, flashing. He throws cloth
// over it, layer on layer; it still shows through. A cut-away of the brain
// with its alarm wiring lit. Three icons — 连接 · 方向 · 休息. A plug pulled
// that changes nothing. Then he takes the cloth off, looks straight at it,
// and the red turns to a warm yellow; at the end it goes out.

export const RED = "255, 58, 52";
export const AMBER = "255, 196, 110";
export const SCREEN = "200, 225, 255";
export const CLOTH = "86, 80, 92";
export const mix = (a: string, b: string, k: number) => {
  const pa = a.split(",").map(Number), pb = b.split(",").map(Number);
  return pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, k)))).join(", ");
};
export const lampRgb = (warm: number) => mix(RED, AMBER, warm);

// where the lamp turns: angle (radians) of its first beam
const angle = (frame: number, spin: number) => (frame * 0.21 * spin) % (2 * Math.PI);
// how hard it flashes at the viewer right now (0..1): a beam swinging past
export const flashAt = (frame: number, spin = 1) => {
  const a = angle(frame, spin);
  return Math.max(Math.pow(Math.max(0, Math.sin(a)), 8), Math.pow(Math.max(0, Math.sin(a + Math.PI)), 8));
};

export type BeaconProps = {
  x: number; // centre of the lamp's base
  y: number;
  frame: number;
  s?: number;
  k?: number; // 0 off … 1 on
  warm?: number; // 0 red … 1 warm yellow
  spin?: number; // turning speed
  cover?: number; // layers of cloth over it (fractional = a layer on its way)
  beams?: number; // how far the beams reach (0..1)
};

// the beams, drawn behind everything (full frame)
export const Beams: React.FC<BeaconProps> = ({ x, y, frame, s = 1, k = 1, warm = 0, spin = 1, cover = 0, beams = 1 }) => {
  if (k <= 0.01) return null;
  const rgb = lampRgb(warm);
  const through = Math.pow(0.42, cover);
  const a = angle(frame, spin);
  const cy = y - 34 * s;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id={`bm-${Math.round(x)}`} cx={0} cy={0} r={1}>
          <stop offset="0" stopColor={`rgba(${rgb},0.6)`} />
          <stop offset="1" stopColor={`rgba(${rgb},0)`} />
        </radialGradient>
      </defs>
      {[0, Math.PI].map((o, i) => {
        const b = a + o;
        const side = Math.cos(b);
        const front = Math.max(0, Math.sin(b));
        const len = 1200 * beams * (0.25 + 0.75 * Math.abs(side));
        const spread = 60 + 220 * front;
        const ex = x + side * len, op = k * through * (0.25 + 0.75 * front) * 0.55;
        return <path key={i} d={`M${x} ${cy} L${ex} ${cy - spread} L${ex} ${cy + spread} Z`} fill={`rgba(${rgb},${op})`} style={{ filter: "blur(18px)" }} />;
      })}
      <circle cx={x} cy={cy} r={260 * s} fill={`url(#bm-${Math.round(x)})`} opacity={k * through * (0.35 + 0.65 * flashAt(frame, spin))} />
    </svg>
  );
};

// the lamp itself, and the cloth over it
export const Beacon: React.FC<BeaconProps> = ({ x, y, frame, s = 1, k = 1, warm = 0, spin = 1, cover = 0 }) => {
  const rgb = lampRgb(warm);
  const through = Math.pow(0.42, cover);
  const f = flashAt(frame, spin);
  const lit = k * (0.45 + 0.55 * f);
  const layers = Math.ceil(cover - 1e-6);
  const a = angle(frame, spin);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {/* the base */}
        <rect x={-38} y={-10} width={76} height={14} rx={3} fill="#15181e" stroke="rgba(180,186,196,0.6)" strokeWidth={2} />
        {/* the dome */}
        <path d="M-30 -10 L-30 -40 A30 30 0 0 1 30 -40 L30 -10 Z" fill={`rgba(${rgb},${0.18 + 0.8 * lit})`} stroke={`rgba(${rgb},${0.5 + 0.5 * k})`} strokeWidth={3} style={{ filter: k > 0.05 ? `drop-shadow(0 0 ${10 + 30 * lit}px rgba(${rgb},${0.9 * k}))` : undefined }} />
        {/* the reflector inside, turning */}
        {k > 0.05 && <rect x={-6 + 18 * Math.cos(a)} y={-58} width={12} height={44} rx={4} fill={`rgba(255,255,240,${0.4 + 0.6 * lit})`} opacity={0.4 + 0.6 * Math.max(0, Math.sin(a))} />}
        <path d="M-22 -36 A22 22 0 0 1 -6 -58" stroke="rgba(255,255,255,0.45)" strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* cloth, layer on layer: each one dims it, none puts it out */}
        {Array.from({ length: layers }, (_, i) => {
          const part = Math.min(1, cover - i); // 1 = settled
          const dy = -(1 - part) * 160, op = Math.min(1, part * 1.5);
          const w = 54 + 10 * i, h = 92 + 10 * i;
          const sag = 6 * Math.sin(frame / 9 + i);
          const glowThrough = k * Math.pow(0.42, i + 1) * (0.4 + 0.6 * f);
          return (
            <g key={i} transform={`translate(0 ${dy}) rotate(${(i % 2 ? 4 : -3) * (1 - part)})`} opacity={op}>
              <path d={`M${-w} ${18} Q${-w + 6} ${-h + 30} 0 ${-h} Q${w - 6} ${-h + 30} ${w} ${18} Q${w / 2} ${8 + sag} 0 ${20} Q${-w / 2} ${10 - sag} ${-w} ${18} Z`} fill={`rgba(${CLOTH},0.97)`} stroke="rgba(150,144,160,0.7)" strokeWidth={2} />
              <path d={`M${-w * 0.4} ${10} Q${-w * 0.3} ${-h * 0.5} ${-w * 0.08} ${-h + 10} M${w * 0.35} ${12} Q${w * 0.25} ${-h * 0.4} ${w * 0.05} ${-h + 14}`} stroke="rgba(40,36,46,0.8)" strokeWidth={3} fill="none" />
              {/* the red still bleeding through the weave */}
              <ellipse cx={0} cy={-h * 0.45} rx={w * 0.6} ry={h * 0.35} fill={`rgba(${rgb},${0.65 * glowThrough})`} style={{ filter: "blur(10px)" }} />
            </g>
          );
        })}
      </g>
      {k > 0.05 && through > 0.05 && <circle cx={x} cy={y - 34 * s} r={70 * s} fill={`rgba(${rgb},${0.25 * lit * through})`} style={{ filter: "blur(16px)" }} />}
    </svg>
  );
};

// the whole room washed in the lamp's colour, pulsing as the beams come round
export const Wash: React.FC<{ frame: number; k?: number; warm?: number; spin?: number; cover?: number; x?: number; y?: number }> = ({ frame, k = 1, warm = 0, spin = 1, cover = 0, x = 960, y = 300 }) => {
  const op = k * Math.pow(0.5, cover) * (0.05 + 0.2 * flashAt(frame, spin));
  if (op < 0.005) return null;
  return <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${x}px ${y}px, rgba(${lampRgb(warm)},${op * 1.6}) 0%, rgba(${lampRgb(warm)},${op * 0.4}) 45%, rgba(0,0,0,0) 80%)` }} />;
};

// a phone in the hand; its glare up into the face
export const Phone: React.FC<{ x: number; y: number; k?: number; face?: { x: number; y: number }; frame: number }> = ({ x, y, k = 1, face, frame }) => {
  const flick = 0.85 + 0.15 * Math.sin(frame * 1.7) * Math.sin(frame * 0.6);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {face && k > 0 && <path d={`M${x - 16} ${y - 20} L${face.x - 80} ${face.y - 40} L${face.x + 80} ${face.y + 30} L${x + 16} ${y - 20} Z`} fill={`rgba(${SCREEN},${0.16 * k * flick})`} style={{ filter: "blur(12px)" }} />}
      <rect x={x - 20} y={y - 34} width={40} height={68} rx={7} fill={`rgba(${SCREEN},${0.2 + 0.75 * k * flick})`} stroke="rgba(220,230,245,0.9)" strokeWidth={3} style={{ filter: `drop-shadow(0 0 ${20 + 30 * k}px rgba(${SCREEN},${0.9 * k}))` }} />
      {k > 0 && <circle cx={x} cy={y} r={120} fill={`rgba(${SCREEN},${0.12 * k * flick})`} style={{ filter: "blur(30px)" }} />}
    </svg>
  );
};

// a snack bag
export const Bag: React.FC<{ x: number; y: number; opacity?: number; rot?: number }> = ({ x, y, opacity = 1, rot = 0 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity, overflow: "visible" }}>
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d="M-44 -60 L44 -60 L50 60 L-50 60 Z" fill="rgba(60,52,44,0.95)" stroke={`rgba(${AMBER},0.8)`} strokeWidth={3} />
      <path d="M-44 -60 L-38 -72 L-26 -60 L-14 -72 L-2 -60 L10 -72 L22 -60 L34 -72 L44 -60" fill="none" stroke={`rgba(${AMBER},0.8)`} strokeWidth={3} />
      <circle cx={0} cy={4} r={22} fill="none" stroke={`rgba(${AMBER},0.7)`} strokeWidth={3} />
    </g>
  </svg>
);

// the brain, side-on, cut away: its alarm wiring lit up from the core
export const Brain: React.FC<{ x: number; y: number; s?: number; lit: number; frame: number; warm?: number }> = ({ x, y, s = 1, lit, frame, warm = 0 }) => {
  const rgb = lampRgb(warm);
  const pulse = 0.5 + 0.5 * Math.sin(frame / 3);
  const wires = [
    "M10 20 Q60 -40 140 -60",
    "M10 20 Q-40 -60 -120 -70",
    "M10 20 Q90 10 170 20",
    "M10 20 Q-60 0 -170 10",
    "M10 20 Q40 80 30 150 L30 330",
  ];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-210 20 Q-230 -120 -110 -170 Q0 -215 110 -175 Q220 -140 225 -30 Q235 60 170 90 Q150 130 80 120 Q40 160 0 130 Q-60 150 -110 110 Q-200 100 -210 20 Z" fill="rgba(18,22,30,0.92)" stroke="rgba(200,206,220,0.75)" strokeWidth={4} />
        {/* folds */}
        <g fill="none" stroke="rgba(200,206,220,0.28)" strokeWidth={3} strokeLinecap="round">
          <path d="M-160 -60 Q-120 -110 -60 -100 Q-30 -140 20 -120" />
          <path d="M40 -140 Q90 -110 150 -120 Q190 -80 180 -20" />
          <path d="M-180 30 Q-140 -10 -90 20 Q-60 -20 -20 0" />
          <path d="M80 -60 Q130 -50 150 0 Q130 50 90 60" />
          <path d="M-100 70 Q-60 50 -30 80" />
        </g>
        {/* the cerebellum and the stem */}
        <path d="M110 95 Q170 100 175 60" fill="none" stroke="rgba(200,206,220,0.4)" strokeWidth={3} />
        <path d="M20 130 L30 330 M40 130 L48 330" stroke="rgba(200,206,220,0.5)" strokeWidth={4} />
        {/* the alarm wiring */}
        {wires.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={`rgba(${rgb},${0.15 + 0.85 * lit})`} strokeWidth={5} strokeLinecap="round" strokeDasharray="18 14" strokeDashoffset={-frame * 3} style={{ filter: lit > 0.2 ? `drop-shadow(0 0 ${8 + 10 * pulse}px rgba(${rgb},${lit}))` : undefined }} pathLength={undefined} opacity={Math.min(1, lit * 1.4 - i * 0.12 + 0.12)} />
        ))}
        <circle cx={10} cy={20} r={18 + 6 * pulse * lit} fill={`rgba(${rgb},${0.3 + 0.7 * lit})`} style={{ filter: `drop-shadow(0 0 ${20 * lit}px rgba(${rgb},1))` }} />
      </g>
    </svg>
  );
};

// the three things an alarm can be asking for
export const Need: React.FC<{ kind: "link" | "compass" | "rest"; x: number; y: number; on: number; t: number; label: string; size?: number }> = ({ kind, x, y, on, t, label, size = 210 }) => {
  const c = on > 0.5 ? AMBER : "120, 126, 138";
  const slam = on > 0 && t >= 0 ? Math.exp(-t / 6) : 0;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `scale(${0.9 + 0.1 * on + 0.25 * slam})` }}>
      <svg width={size} height={size} viewBox="-60 -60 120 120" style={{ overflow: "visible", filter: on > 0.5 ? `drop-shadow(0 0 ${14 + 30 * slam}px rgba(${AMBER},0.9))` : undefined }}>
        <circle cx={0} cy={0} r={56} fill="rgba(10,12,16,0.85)" stroke={`rgba(${c},${0.4 + 0.6 * on})`} strokeWidth={3} />
        <g fill="none" stroke={`rgb(${c})`} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
          {kind === "link" && (
            <>
              <circle cx={-18} cy={0} r={18} />
              <circle cx={18} cy={0} r={18} />
            </>
          )}
          {kind === "compass" && (
            <>
              <circle cx={0} cy={0} r={34} />
              <path d="M0 -26 L10 0 L0 26 L-10 0 Z" fill={`rgba(${c},0.85)`} />
              <path d="M0 -42 L0 -36 M0 42 L0 36 M-42 0 L-36 0 M42 0 L36 0" />
            </>
          )}
          {kind === "rest" && (
            <>
              <path d="M8 -32 A32 32 0 1 0 30 12 A26 26 0 1 1 8 -32 Z" fill={`rgba(${c},0.3)`} />
              <path d="M24 -36 L38 -36 L24 -22 L38 -22" strokeWidth={3.5} />
            </>
          )}
        </g>
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: size + 8, textAlign: "center", fontSize: 44, fontWeight: 900, letterSpacing: 8, color: `rgb(${c})`, opacity: 0.4 + 0.6 * on }}>{label}</div>
    </div>
  );
};

// a wall socket and a plug on a cable; `out` 0 plugged … 1 yanked out
export const Plug: React.FC<{ x: number; y: number; out: number; to: { x: number; y: number }; frame: number }> = ({ x, y, out, to, frame }) => {
  const px = x - 30 - 170 * out, py = y + 60 * out * out;
  const sparks = out > 0.05 && out < 0.6;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <rect x={x - 10} y={y - 50} width={70} height={100} rx={10} fill="#12151b" stroke="rgba(200,206,220,0.6)" strokeWidth={3} />
      <circle cx={x + 25} cy={y - 14} r={6} fill="#020304" /><circle cx={x + 25} cy={y + 14} r={6} fill="#020304" />
      <path d={`M${px} ${py} Q${(px + to.x) / 2} ${Math.max(py, to.y) + 160} ${to.x} ${to.y}`} fill="none" stroke="rgba(170,176,190,0.7)" strokeWidth={6} />
      <g transform={`translate(${px} ${py}) rotate(${-30 * out})`}>
        <rect x={-50} y={-26} width={52} height={52} rx={8} fill="#2a2e36" stroke="rgba(220,226,236,0.8)" strokeWidth={3} />
        <path d="M2 -12 L22 -12 M2 12 L22 12" stroke="rgba(220,226,236,0.9)" strokeWidth={6} strokeLinecap="round" />
      </g>
      {sparks && Array.from({ length: 6 }, (_, i) => {
        const a = i * 1.1 + frame * 0.7;
        return <line key={i} x1={x - 4} y1={y} x2={x - 4 - 30 * Math.abs(Math.cos(a))} y2={y + 30 * Math.sin(a)} stroke="rgba(255,240,180,0.9)" strokeWidth={3} />;
      })}
    </svg>
  );
};

// the lamp sits just over the head of a figure with this pose
export const overHead = (head: { x: number; y: number }, r: number) => ({ x: head.x, y: head.y - r - 4 });
