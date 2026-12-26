import React from "react";
import { Stick, stickPose, type StickProps } from "../desire/contract";

// 《圈子》's picture: the dark theatre and stick figures of 《欲望》 / 《身份》 —
// five of them seated in a ring, one in the middle. The middle one takes on
// the others' colour; their hands keep him in his seat; lines run from their
// heads to his; a grey cloud on one side, runners in the light on the other;
// and at the end he walks out of the ring towards a light.

export const GOLD = "255, 200, 120";
export const GREY = "150, 156, 166";
export const RAIN = "120, 130, 150";
export const CX = 960, CY = 600; // the ring's centre on the floor
export const RX = 540, RY = 170;
export { greyToGold } from "../identity/vote";

// the five seats round the ring: angle 90° is nearest the camera
export const SEATS = [198, 270, 342, 54, 126].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  const depth = (Math.sin(a) + 1) / 2; // 0 back … 1 front
  return { i, x: CX + RX * Math.cos(a), floor: CY + RY * Math.sin(a), s: 0.9 + 0.35 * depth, depth };
});
export const MIDDLE = { x: CX, floor: CY + 50, s: 1.2 };

export type RingProps = {
  frame: number;
  ink?: string; // the five's colour
  glow?: number;
  bob?: number; // 0..1: nodding together, on the beat
  reach?: number; // 0..1: the hands of the two nearest reaching for his shoulders
  opacity?: number;
  scale?: number; // the whole ring, around its centre (to recede)
  middle?: Partial<StickProps> | null; // the one in the middle, or none
  beat?: number;
};

// back seats first, then the middle, then the front seats
export const Ring: React.FC<RingProps> = ({ frame, ink = GREY, glow = 0.25, bob = 0, reach = 0, opacity = 1, scale = 1, middle = {}, beat = 15 }) => {
  const nod = bob * Math.exp(-(frame % beat) / 4);
  const mp = stickPose({ x: MIDDLE.x, floor: MIDDLE.floor, s: MIDDLE.s, sit: 1, ...(middle ?? {}) });
  const seat = (st: (typeof SEATS)[number]) => {
    // the two beside him at the front reach for his shoulders
    const near = st.i === 3 || st.i === 4;
    let handR = { x: 38, y: 116 }, handL = { x: -38, y: 116 };
    if (near && reach > 0) {
      const p = stickPose({ x: st.x, floor: st.floor, s: st.s, sit: 1 });
      const tgt = { x: (mp.shoulder.x + (st.x < CX ? -30 : 30) - p.shoulder.x) / st.s, y: (mp.shoulder.y + 10 - p.shoulder.y) / st.s };
      const lerp = (a: { x: number; y: number }) => ({ x: a.x + (tgt.x - a.x) * reach, y: a.y + (tgt.y - a.y) * reach });
      if (st.x < CX) handR = lerp(handR); else handL = lerp(handL);
    }
    return <Stick key={st.i} x={st.x} floor={st.floor} s={st.s} sit={1} stool look={-0.1 - 0.5 * nod} handL={handL} handR={handR} ink={ink} glow={glow * (0.6 + 0.4 * st.depth)} rgb={ink} />;
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity, transformOrigin: `${CX}px ${CY}px`, transform: `scale(${scale})` }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <ellipse cx={CX} cy={CY + 10} rx={RX + 80} ry={RY + 30} fill="none" stroke="rgba(232,238,242,0.12)" strokeWidth={3} strokeDasharray="10 14" />
      </svg>
      {SEATS.filter((s) => s.depth < 0.5).map(seat)}
      {middle && <Stick x={MIDDLE.x} floor={MIDDLE.floor} s={MIDDLE.s} sit={1} stool look={-0.5 * nod} {...middle} />}
      {SEATS.filter((s) => s.depth >= 0.5).map(seat)}
    </div>
  );
};

// the head of the middle one / of each seat (for lines between them)
export const middleHead = (props: Partial<StickProps> = {}) => stickPose({ x: MIDDLE.x, floor: MIDDLE.floor, s: MIDDLE.s, sit: 1, ...props }).head;
export const seatHead = (i: number) => {
  const st = SEATS[i];
  return stickPose({ x: st.x, floor: st.floor, s: st.s, sit: 1 }).head;
};

export const Bubble: React.FC<{ x: number; y: number; text: string; k: number; tail?: "left" | "right"; rgb?: string; size?: number }> = ({ x, y, text, k, tail = "left", rgb = GREY, size = 34 }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${0.7 + 0.3 * k})`, opacity: k, padding: "12px 24px", borderRadius: 22, border: `3px solid rgba(${rgb},0.85)`, background: "rgba(10,12,16,0.85)", fontSize: size, fontWeight: 800, color: `rgb(${rgb})`, whiteSpace: "nowrap" }}>
      {text}
      <div style={{ position: "absolute", bottom: -14, [tail]: 30, width: 0, height: 0, borderLeft: "10px solid transparent", borderRight: "10px solid transparent", borderTop: `14px solid rgba(${rgb},0.85)` }} />
    </div>
  );

// a grey cloud raining, for the complainers' side
export const Cloud: React.FC<{ x: number; y: number; frame: number; s?: number; opacity?: number }> = ({ x, y, frame, s = 1, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity }}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[[-80, 10, 60], [-20, -20, 75], [50, 0, 65], [100, 20, 45], [10, 30, 60]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="rgba(70,76,90,0.9)" />)}
      {Array.from({ length: 14 }, (_, i) => {
        const rx = -110 + i * 17;
        const ry = 60 + ((frame * 9 + i * 37) % 220);
        return <line key={i} x1={rx} y1={ry} x2={rx - 6} y2={ry + 22} stroke={`rgba(${RAIN},0.7)`} strokeWidth={3} />;
      })}
    </g>
  </svg>
);
