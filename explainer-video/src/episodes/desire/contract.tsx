import React from "react";
import { random } from "remotion";

// 《欲望》's picture: a dark theatre, one spotlight, a stick figure on a
// stool — and over his head, glowing, the contract he signed with himself.
// The things he wants come out of his phone and turn into chains on his
// wrists; three mirrors break; he pushes the stack of contracts away and
// keeps one, and the one he keeps becomes a paper plane.

export const PAPER = "255, 222, 160"; // the contract's glow
export const STAMP = "226, 52, 62"; // the red seal
export const COLD = "196, 214, 240"; // the spotlight, at first
export const WARM = "255, 184, 108"; // the spotlight, at last
export const STEEL = "168, 178, 194";
export const FLOOR = 840;

const mixRgb = (a: string, b: string, k: number) => {
  const pa = a.split(",").map(Number), pb = b.split(",").map(Number);
  return pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(", ");
};

// ---------- the theatre: black, a floor line, one spotlight ----------

export const Spotlight: React.FC<{ x?: number; k?: number; warm?: number; width?: number; floor?: number }> = ({ x = 960, k = 1, warm = 0, width = 420, floor = FLOOR }) => {
  const rgb = mixRgb(COLD, WARM, warm);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
      <defs>
        <linearGradient id={`cone-${x}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`rgba(${rgb},0.02)`} />
          <stop offset="1" stopColor={`rgba(${rgb},0.2)`} />
        </linearGradient>
        <radialGradient id={`pool-${x}`}>
          <stop offset="0" stopColor={`rgba(${rgb},0.45)`} />
          <stop offset="1" stopColor={`rgba(${rgb},0)`} />
        </radialGradient>
      </defs>
      <path d={`M${x - 40} -20 L${x + 40} -20 L${x + width / 2} ${floor} L${x - width / 2} ${floor} Z`} fill={`url(#cone-${x})`} />
      <ellipse cx={x} cy={floor} rx={width * 0.62} ry={46} fill={`url(#pool-${x})`} />
    </svg>
  );
};

export const Floor: React.FC<{ y?: number; opacity?: number }> = ({ y = FLOOR, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity }}>
    <line x1={0} y1={y} x2={1920} y2={y} stroke="rgba(232,238,242,0.1)" strokeWidth={2} />
    {/* curtain folds at the edges */}
    {[0, 1].map((side) =>
      Array.from({ length: 5 }, (_, i) => {
        const x = side ? 1920 - 30 - i * 34 : 30 + i * 34;
        return <path key={`${side}${i}`} d={`M${x} 0 Q${x + (side ? -10 : 10)} 540 ${x} ${y}`} stroke="rgba(120,30,36,0.35)" strokeWidth={22} fill="none" />;
      }),
    )}
  </svg>
);

// ---------- the stick figure ----------

type P = { x: number; y: number };
export type StickProps = {
  x: number;
  floor?: number;
  s?: number;
  sit?: number; // 0 standing … 1 sitting on the stool
  look?: number; // −1 head hung … 0 ahead … 1 looking up
  handL?: P; // hand target, relative to the shoulder (screen-left arm)
  handR?: P;
  rgb?: string;
  glow?: number;
  opacity?: number;
  stool?: boolean;
  smile?: number; // 0..1, a small arc under the eyes
  ink?: string; // the line colour, an rgb triple
  stride?: number; // a walking/running phase (radians); 0 standing still
  run?: number; // 0..1 how big the stride is
  gaze?: number; // −1 looking to screen-left … 1 to screen-right
};

const HANG_L = { x: -26, y: 128 };
const HANG_R = { x: 26, y: 128 };

// two-bone IK: the elbow bends away from the body
const ik = (S: P, T: P, a: number, b: number, side: number): P => {
  const dx = T.x - S.x, dy = T.y - S.y;
  const d = Math.max(1, Math.min(a + b - 0.5, Math.hypot(dx, dy)));
  const base = Math.atan2(dy, dx);
  const alpha = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  const c1 = { x: S.x + a * Math.cos(base + alpha), y: S.y + a * Math.sin(base + alpha) };
  const c2 = { x: S.x + a * Math.cos(base - alpha), y: S.y + a * Math.sin(base - alpha) };
  return (c1.x - S.x) * side > (c2.x - S.x) * side ? c1 : c2;
};

// Every joint, in screen coordinates — scenes use the hands to hang a phone,
// a chain, a contract on them.
export const stickPose = ({ x, floor = FLOOR, s = 1, sit = 0, look = 0, handL = HANG_L, handR = HANG_R, stride = 0, run = 0 }: StickProps) => {
  const L = (v: number) => v * s;
  const hipY = floor - L(150 - 38 * sit);
  const hip = { x, y: hipY };
  const neck = { x, y: hipY - L(128) };
  const shoulder = { x, y: neck.y + L(14) };
  const r = L(25);
  const head = { x, y: neck.y - r - L(6) + L(look < 0 ? -look * 12 : -look * 4) };
  const legs = [-1, 1].map((d) => {
    const sw = run * Math.sin(stride + (d > 0 ? Math.PI : 0));
    const lift = run * Math.max(0, Math.sin(stride + (d > 0 ? Math.PI : 0) + Math.PI / 2));
    return {
      knee: { x: x + d * L(14 + 26 * sit) + L(30 * sw), y: hipY + L(75 - 65 * sit) - L(18 * lift) },
      foot: { x: x + d * L(22 + 20 * sit) + L(46 * sw), y: floor - L(30 * lift) },
    };
  });
  const hl = { x: shoulder.x + L(handL.x), y: shoulder.y + L(handL.y) };
  const hr = { x: shoulder.x + L(handR.x), y: shoulder.y + L(handR.y) };
  const arms = [
    { elbow: ik(shoulder, hl, L(68), L(66), -1), hand: hl },
    { elbow: ik(shoulder, hr, L(68), L(66), 1), hand: hr },
  ];
  // clamp the hands to what the arm can reach
  arms.forEach((arm) => {
    const dx = arm.hand.x - arm.elbow.x, dy = arm.hand.y - arm.elbow.y, d = Math.hypot(dx, dy);
    if (d > L(66)) arm.hand = { x: arm.elbow.x + (dx / d) * L(66), y: arm.elbow.y + (dy / d) * L(66) };
  });
  return { hip, neck, shoulder, head, r, legs, arms };
};

export const Stick: React.FC<StickProps> = (props) => {
  const { s = 1, look = 0, rgb = COLD, glow = 0.6, opacity = 1, stool = false, sit = 0, floor = FLOOR, x, smile = 0, ink: inkRgb = "240, 244, 248", gaze = 0 } = props;
  const p = stickPose(props);
  const w = 7 * s;
  const ink = `rgba(${inkRgb},0.96)`;
  const seg = (a: P, b: P) => `M${a.x} ${a.y} L${b.x} ${b.y}`;
  const d = [seg(p.hip, p.neck), ...p.legs.map((l) => seg(p.hip, l.knee) + seg(l.knee, l.foot).replace("M", " M")), ...p.arms.map((a) => seg(p.shoulder, a.elbow) + seg(a.elbow, a.hand).replace("M", " M"))].join(" ");
  const eyeY = p.head.y - look * 9 * s;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity, filter: `drop-shadow(0 0 ${10 * s}px rgba(${rgb},${glow}))` }}>
      {stool && sit > 0.5 && (
        <g stroke="rgba(150,140,130,0.55)" strokeWidth={6 * s} strokeLinecap="round" fill="none">
          <line x1={x - 50 * s} y1={floor - 114 * s} x2={x + 50 * s} y2={floor - 114 * s} />
          <line x1={x - 40 * s} y1={floor - 114 * s} x2={x - 54 * s} y2={floor} />
          <line x1={x + 40 * s} y1={floor - 114 * s} x2={x + 54 * s} y2={floor} />
          <line x1={x - 46 * s} y1={floor - 50 * s} x2={x + 46 * s} y2={floor - 50 * s} />
        </g>
      )}
      <path d={d} stroke={ink} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={p.head.x} cy={p.head.y} r={p.r} stroke={ink} strokeWidth={w} fill="#05070a" />
      {[-1, 1].map((k) => (
        <circle key={k} cx={p.head.x + (k * 8 + gaze * 9) * s} cy={eyeY} r={3 * s} fill={ink} />
      ))}
      {smile > 0 && <path d={`M${p.head.x + (gaze * 9 - 9) * s} ${eyeY + 9 * s} Q${p.head.x + gaze * 9 * s} ${eyeY + (9 + 7 * smile) * s} ${p.head.x + (gaze * 9 + 9) * s} ${eyeY + 9 * s}`} stroke={ink} strokeWidth={2.5 * s} fill="none" strokeLinecap="round" opacity={smile} />}
    </svg>
  );
};

// ---------- the contract ----------

export const Contract: React.FC<{
  x: number;
  y: number;
  w?: number;
  open?: number; // unfolds top to bottom
  glow?: number;
  rot?: number;
  opacity?: number;
  title?: string;
  clauses?: string[];
  shown?: number; // how many clauses are written
  sign?: number; // the signatures, 0..1
  dim?: number;
}> = ({ x, y, w = 300, open = 1, glow = 1, rot = 0, opacity = 1, title = "合　同", clauses = [], shown = 0, sign = 0, dim = 0 }) => {
  const h = w * 1.32;
  const f = w / 300;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity, transform: `rotate(${rot}deg) scaleY(${Math.max(0.02, open)})`, transformOrigin: "50% 0%", borderRadius: 6 * f, background: `linear-gradient(170deg, rgb(${mixRgb("255, 244, 220", "70, 66, 60", dim)}), rgb(${mixRgb("236, 210, 160", "50, 46, 42", dim)}))`, boxShadow: `0 0 ${70 * f * glow}px rgba(${PAPER},${0.55 * glow}), 0 0 ${16 * f}px rgba(${PAPER},${0.5 * glow})`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 26 * f, textAlign: "center", fontSize: 44 * f, fontWeight: 900, letterSpacing: 6 * f, color: "#3a2410" }}>{title}</div>
      <div style={{ position: "absolute", left: 30 * f, right: 30 * f, top: 92 * f, height: 2 * f, background: "rgba(90,60,30,0.5)" }} />
      {clauses.map((c, i) => (
        <div key={i} style={{ position: "absolute", left: 30 * f, right: 20 * f, top: (112 + i * 40) * f, fontSize: 22 * f, fontWeight: 700, color: "#4a3018", whiteSpace: "nowrap", opacity: Math.max(0, Math.min(1, shown - i)) }}>{c}</div>
      ))}
      {Array.from({ length: Math.max(0, 5 - clauses.length) }, (_, i) => (
        <div key={`l${i}`} style={{ position: "absolute", left: 30 * f, width: (200 - (i % 2) * 60) * f, top: (126 + (clauses.length + i) * 40) * f, height: 7 * f, borderRadius: 4 * f, background: "rgba(90,60,30,0.22)" }} />
      ))}
      <div style={{ position: "absolute", left: 24 * f, right: 24 * f, bottom: 28 * f, display: "flex", justifyContent: "space-between", fontSize: 18 * f, fontWeight: 700, color: "#5a3a1c" }}>
        {["甲方：我", "乙方：我"].map((t, i) => (
          <div key={t} style={{ position: "relative", width: 112 * f }}>
            {t}
            <svg width={112 * f} height={30 * f} style={{ position: "absolute", left: 0, top: 22 * f, overflow: "visible" }}>
              <line x1={0} y1={26 * f} x2={112 * f} y2={26 * f} stroke="rgba(90,60,30,0.5)" strokeWidth={1.5 * f} />
              <path d={`M${6 * f} ${20 * f} q${10 * f} ${-18 * f} ${18 * f} 0 t${18 * f} 0 t${18 * f} ${-4 * f} t${22 * f} ${2 * f} t${20 * f} ${-6 * f}`} fill="none" stroke="#1d2a5a" strokeWidth={2.4 * f} strokeLinecap="round" strokeDasharray={140 * f} strokeDashoffset={140 * f * (1 - Math.max(0, Math.min(1, sign * 2 - i)))} />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
};

// the red seal, slammed down at `t` = 0 (frames since it lands)
export const Seal: React.FC<{ x: number; y: number; t: number; text: string; size?: number; rot?: number }> = ({ x, y, t, text, size = 180, rot = -12 }) => {
  if (t < -4) return null;
  const k = t < 0 ? 1 + (-t / 4) * 1.4 : 1 + 0.12 * Math.exp(-t / 2) * Math.cos(t);
  const op = t < 0 ? 0.5 + 0.5 * (1 + t / 4) : 1;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", border: `${size * 0.06}px solid rgb(${STAMP})`, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${rot}deg) scale(${k})`, opacity: op, boxShadow: `0 0 ${size * 0.25}px rgba(${STAMP},0.5), inset 0 0 ${size * 0.1}px rgba(${STAMP},0.4)` }}>
      <div style={{ position: "absolute", inset: size * 0.09, borderRadius: "50%", border: `${size * 0.015}px solid rgba(${STAMP},0.8)` }} />
      <div style={{ fontSize: size * (text.length > 2 ? 0.26 : 0.34), fontWeight: 900, color: `rgb(${STAMP})`, letterSpacing: size * 0.02, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

// ---------- chains ----------

// Links along a curve from `a` to `b` (control `c`), drawn up to `p` (0..1).
// `slack` drops it, `fade` lets it go.
export const Chain: React.FC<{ a: P; b: P; c?: P; p?: number; size?: number; opacity?: number; drop?: number; seed?: string }> = ({ a, b, c, p = 1, size = 18, opacity = 1, drop = 0, seed = "ch" }) => {
  const ctrl = c ?? { x: (a.x + b.x) / 2, y: Math.max(a.y, b.y) + 80 };
  const len = Math.hypot(b.x - a.x, b.y - a.y) + 60;
  const n = Math.max(2, Math.floor(len / (size * 1.25)));
  const at = (t: number) => ({ x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * ctrl.x + t * t * b.x, y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * ctrl.y + t * t * b.y });
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: opacity * (1 - drop), filter: `drop-shadow(0 0 6px rgba(${STEEL},0.4))` }}>
      {Array.from({ length: n }, (_, i) => {
        const t = i / (n - 1);
        if (t > p) return null;
        const q = at(t), q2 = at(Math.min(1, t + 0.01));
        const ang = (Math.atan2(q2.y - q.y, q2.x - q.x) * 180) / Math.PI;
        const fall = drop * (300 + 200 * random(`${seed}${i}`)) * (0.4 + t);
        return <ellipse key={i} cx={q.x} cy={q.y + fall} rx={size * 0.72} ry={i % 2 ? size * 0.16 : size * 0.38} transform={`rotate(${ang + drop * 90 * (random(`${seed}r${i}`) - 0.5)} ${q.x} ${q.y + fall})`} fill="none" stroke={`rgba(${STEEL},0.95)`} strokeWidth={size * 0.2} />;
      })}
    </svg>
  );
};

// a cuff on the wrist
export const Cuff: React.FC<{ at: P; size?: number; opacity?: number }> = ({ at, size = 16, opacity = 1 }) => (
  <div style={{ position: "absolute", left: at.x - size, top: at.y - size * 0.6, width: size * 2, height: size * 1.2, borderRadius: size * 0.4, border: `${size * 0.28}px solid rgba(${STEEL},0.95)`, opacity }} />
);

// ---------- the little things on the screen ----------

export const Icon: React.FC<{ kind: "house" | "money" | "plane"; x: number; y: number; size?: number; opacity?: number; rot?: number; rgb?: string }> = ({ kind, x, y, size = 90, opacity = 1, rot = 0, rgb = PAPER }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, opacity, transform: `rotate(${rot}deg)`, overflow: "visible", filter: `drop-shadow(0 0 10px rgba(${rgb},0.8))` }}>
    <g fill="none" stroke={`rgb(${rgb})`} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
      {kind === "house" && (
        <>
          <path d="M-36 -4 L0 -36 L36 -4" />
          <path d="M-26 -12 L-26 34 L26 34 L26 -12" />
          <rect x={-9} y={10} width={18} height={24} />
        </>
      )}
      {kind === "money" && (
        <>
          <rect x={-42} y={-24} width={84} height={48} rx={6} />
          <circle cx={0} cy={0} r={13} />
          <path d="M-30 -12 L-30 12 M30 -12 L30 12" />
        </>
      )}
      {kind === "plane" && <path d="M-40 4 L40 -8 Q46 -6 40 0 L-6 10 L-22 32 L-30 30 L-20 12 L-40 14 L-46 24 L-52 22 L-46 6 Z" />}
    </g>
  </svg>
);

// ---------- a mirror, and what's left of it ----------

// cracks radiating from the centre once `crack` > 0; `t` frames since the hit
export const Cracks: React.FC<{ x: number; y: number; r: number; crack: number; seed: string }> = ({ x, y, r, crack, seed }) => {
  if (crack <= 0) return null;
  const n = 11;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`${seed}a${i}`) * 0.5;
        const pts = [0, 0.3, 0.6, 1].map((k, j) => {
          const jit = j ? (random(`${seed}j${i}${j}`) - 0.5) * 0.35 : 0;
          return `${x + Math.cos(a + jit) * r * k * crack} ${y + Math.sin(a + jit) * r * k * 1.3 * crack}`;
        });
        return <path key={i} d={`M${pts.join(" L")}`} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={2.5} />;
      })}
      {[0.35, 0.7].map((k) => (
        <ellipse key={k} cx={x} cy={y} rx={r * k * crack} ry={r * k * 1.3 * crack} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={1.5} strokeDasharray="14 22" />
      ))}
    </svg>
  );
};

// ---------- the paper plane ----------

export const Plane: React.FC<{ x: number; y: number; size?: number; rot?: number; opacity?: number; glow?: number }> = ({ x, y, size = 160, rot = 0, opacity = 1, glow = 1 }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `rotate(${rot}deg)`, opacity, overflow: "visible", filter: `drop-shadow(0 0 ${14 * glow}px rgba(${PAPER},0.9))` }}>
    <path d="M-46 -4 L48 -18 L-14 22 Z" fill="rgb(255,244,220)" />
    <path d="M-14 22 L48 -18 L-6 6 Z" fill="rgb(226,200,150)" />
    <path d="M-6 6 L-4 30 L-14 22 Z" fill="rgb(196,170,124)" />
  </svg>
);

// a giant outlined word behind everything (same look as the impact layer's)
export const GhostWord: React.FC<{ text: string; t: number; opacity?: number; y?: number; size?: number; rgb?: string }> = ({ text, t, opacity = 1, y = 440, size = 360, rgb = "255, 199, 122" }) => {
  if (t < 0) return null;
  const slam = Math.exp(-t / 5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y - size / 2, textAlign: "center", fontSize: size, fontWeight: 900, letterSpacing: size * 0.08, whiteSpace: "nowrap", color: "transparent", WebkitTextStroke: `${Math.max(2, size / 70)}px rgba(${rgb},${(0.18 + 0.5 * slam) * opacity})`, transform: `scale(${1 + 0.35 * slam})`, filter: slam > 0.3 ? `blur(${slam * 3}px)` : undefined }}>
      {text}
    </div>
  );
};
