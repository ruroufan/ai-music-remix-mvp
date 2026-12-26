import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { BPM, lineAt, sampleTimeline, typed, type Line } from "./timing";

// Style B · 水墨国风: rice paper, ink that blooms and bleeds, vertical
// calligraphy on the right, most of the frame left empty. Black, greys and
// one vermilion (seal, keyword dots) — nothing else.
export const inkTL = sampleTimeline(BPM.ink);

const C = { paper: "#F2ECDD", ink: "#1A1A1A", grey: "#6E6A63", wash: "#9A958B", red: "#B8322A" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, len: number) => interpolate(f, [a, a + len], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
const BRUSH = '"Ma Shan Zheng"';

const Paper: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <filter id="fiber"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.6" numOctaves={3} seed={9} /><feColorMatrix values="0 0 0 0 0.4  0 0 0 0 0.36  0 0 0 0 0.3  0 0 0 0.10 0" /></filter>
      <filter id="speck"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={2} /><feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.27  0 0 0 0 0.22  0 0 0 0.12 0" /></filter>
      <rect width={1920} height={1080} filter="url(#fiber)" />
      <rect width={1920} height={1080} filter="url(#speck)" />
      <radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="60%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#3A3020" stopOpacity={0.18} /></radialGradient>
      <rect width={1920} height={1080} fill="url(#vig)" />
    </svg>
  </AbsoluteFill>
);

// an ink bloom: a soft blot whose edge is roughened, growing from 0 to r
let bloomId = 0;
const Bloom: React.FC<{ x: number; y: number; r: number; k: number; tone?: number; seed?: number; sx?: number }> = ({ x, y, r, k, tone = 0.85, seed = 1, sx = 1 }) => {
  if (k <= 0) return null;
  const id = `bl${seed}_${bloomId++ % 1000}`;
  const rr = r * (0.2 + 0.8 * k);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
          <feTurbulence type="fractalNoise" baseFrequency={0.018} numOctaves={4} seed={seed} />
          <feDisplacementMap in="SourceGraphic" scale={r * 0.45} />
          <feGaussianBlur stdDeviation={3 + 6 * (1 - k)} />
        </filter>
        <radialGradient id={`${id}g`}>
          <stop offset="0%" stopColor={C.ink} stopOpacity={tone} />
          <stop offset="55%" stopColor={C.ink} stopOpacity={tone * 0.75} />
          <stop offset="85%" stopColor={C.ink} stopOpacity={tone * 0.3} />
          <stop offset="100%" stopColor={C.ink} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={rr * sx} ry={rr} fill={`url(#${id}g)`} filter={`url(#${id})`} opacity={Math.min(1, k * 1.6)} />
    </svg>
  );
};

// a brush stroke along a path, drawn by progress k, with a roughened edge
const Stroke: React.FC<{ d: string; k: number; w: number; color?: string; seed?: number; opacity?: number }> = ({ d, k, w, color = C.ink, seed = 3, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <filter id={`st${seed}`}><feTurbulence type="fractalNoise" baseFrequency={0.08} numOctaves={2} seed={seed} /><feDisplacementMap in="SourceGraphic" scale={w * 0.5} /></filter>
    <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" filter={`url(#st${seed})`} opacity={opacity} />
  </svg>
);

// far mountains in grey washes
const Mountains: React.FC<{ k: number; y?: number }> = ({ k, y = 0 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <filter id="mt"><feTurbulence type="fractalNoise" baseFrequency="0.01 0.04" numOctaves={3} seed={5} /><feDisplacementMap in="SourceGraphic" scale={40} /><feGaussianBlur stdDeviation={4} /></filter>
    <linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.ink} stopOpacity={0.35} /><stop offset="100%" stopColor={C.ink} stopOpacity={0} /></linearGradient>
    <linearGradient id="mg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.ink} stopOpacity={0.6} /><stop offset="100%" stopColor={C.ink} stopOpacity={0} /></linearGradient>
    <path d={`M0 ${760 + y} Q 220 ${560 + y} 420 ${700 + y} T 860 ${640 + y} T 1300 ${720 + y} L 1300 1080 L 0 1080 Z`} fill="url(#mg)" filter="url(#mt)" />
    <path d={`M-40 ${900 + y} Q 160 ${700 + y} 360 ${860 + y} T 760 ${880 + y} L 760 1080 L -40 1080 Z`} fill="url(#mg2)" filter="url(#mt)" />
  </svg>
);

// a tiny figure, two or three brush marks
const Figure: React.FC<{ x: number; y: number; s?: number; k?: number; lean?: number }> = ({ x, y, s = 1, k = 1, lean = 0 }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${lean})`}>
      <circle cx={0} cy={-118} r={13} fill={C.ink} />
      <path d="M0 -100 Q -16 -50 -26 0 L 26 0 Q 14 -50 0 -100 Z" fill={C.ink} opacity={0.88} />
    </g>
  </svg>
);

// the vermilion seal
const Seal: React.FC<{ x: number; y: number; size: number; text: string; k: number; cols?: number }> = ({ x, y, size, text, k, cols = 1 }) => {
  if (k <= 0) return null;
  const s = k < 1 ? 1.5 - 0.5 * k : 1;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, background: C.red, transform: `scale(${s}) rotate(-3deg)`, opacity: Math.min(1, k * 2), borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "inset 0 0 10px rgba(80,10,5,0.5)", filter: "url(#sealedge)" }}>
      <div style={{ writingMode: "vertical-rl", display: "flex", flexWrap: "wrap", width: size * 0.84, height: size * 0.84, alignContent: "center", justifyContent: "center", fontFamily: BRUSH, fontSize: (size * 0.8) / Math.ceil(text.length / cols), lineHeight: 1, color: C.paper }}>{text}</div>
    </div>
  );
};

// vertical calligraphy caption, columns right-to-left at the right edge.
// Each character settles out of a wet blur; keywords are bigger, land on the
// beat with an ink splash, and get a vermilion dot beside them.
const Caption: React.FC<{ line: Line; frame: number }> = ({ line, frame }) => {
  const shown = typed(line, frame);
  const charFrame = (idx: number) => line.start + (idx / 7) * 30;
  let keyIdx = 0;
  const cols: React.ReactNode[][] = [[]];
  line.segs.forEach((seg, si) => {
    const hit = seg.key ? line.hits[keyIdx++] : 0;
    let at = seg.from;
    for (const ch of seg.text) {
      if (ch === "\n") { cols.push([]); continue; }
      const idx = at++;
      if (idx >= shown) continue;
      if (seg.key) {
        const t = frame - hit - (idx - seg.from) * 2;
        const k = ease(frame, hit + (idx - seg.from) * 2, 8);
        cols[cols.length - 1].push(
          <span key={`${si}${idx}`} style={{ position: "relative", display: "block", fontSize: 108, color: C.ink, opacity: k, filter: `blur(${(1 - k) * 8}px)`, transform: `scale(${t < 0 ? 0.6 : 1 + 0.25 * Math.exp(-t / 5)})`, margin: "6px 0" }}>
            {ch}
            <span style={{ position: "absolute", left: -34, top: "50%", width: 16, height: 16, borderRadius: "50%", background: C.red, opacity: idx === seg.from ? ease(frame, hit + 4, 6) : 0 }} />
          </span>,
        );
      } else {
        const k = ease(frame, charFrame(idx), 8);
        cols[cols.length - 1].push(<span key={`${si}${idx}`} style={{ display: "block", opacity: k, filter: `blur(${(1 - k) * 6}px)`, color: C.ink }}>{ch}</span>);
      }
    }
  });
  return (
    <div style={{ position: "absolute", right: 140, top: 130, height: 820, display: "flex", flexDirection: "row-reverse", gap: 46, fontFamily: BRUSH, fontSize: 76, lineHeight: 1.12 }}>
      {cols.map((c, i) => <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: i * 90 }}>{c}</div>)}
    </div>
  );
};

// a splash of ink at each keyword hit, behind the caption
const Splashes: React.FC<{ line: Line; frame: number }> = ({ line, frame }) => (
  <>
    {line.hits.map((h, i) => {
      const k = ease(frame, h, 14);
      return frame >= h ? <Bloom key={i} x={1640 - i * 120} y={300 + i * 240} r={150} k={k} tone={0.12 * (1 - 0.4 * ease(frame, h + 20, 40))} seed={20 + i} /> : null;
    })}
  </>
);

const Scene: React.FC<{ li: number; frame: number; line: Line }> = ({ li, frame, line }) => {
  const f = frame - line.start;
  const [h0, h1] = line.hits;
  if (li === 0) {
    // a lone figure on a dark shore; the phone's glow is a pale hole in the night ink
    return (
      <>
        <Mountains k={ease(frame, 0, 40)} />
        <Bloom x={560} y={560} r={420} k={ease(frame, line.start, 50)} tone={0.5} seed={2} sx={1.4} />
        <div style={{ position: "absolute", left: 560 - 90, top: 640 - 220, width: 180, height: 180, borderRadius: "50%", background: `radial-gradient(${C.paper}, rgba(242,236,221,0))`, opacity: 0.9 * ease(frame, line.start + 10, 20) * (0.85 + 0.15 * Math.sin(f / 3)) }} />
        <Figure x={560} y={760} s={1.3} lean={8} k={ease(frame, line.start + 6, 20)} />
      </>
    );
  }
  if (li === 1) {
    // an incense stick burning down three hours
    const burn = ease(frame, line.start, line.end - line.start);
    const top = 300 + 420 * burn;
    return (
      <>
        <Stroke d="M 620 720 L 620 300" k={1} w={8} color={C.grey} seed={4} opacity={0.25} />
        <Stroke d={`M 620 720 L 620 ${top}`} k={1} w={9} seed={4} />
        <div style={{ position: "absolute", left: 612, top: top - 10, width: 16, height: 16, borderRadius: "50%", background: C.red, boxShadow: `0 0 18px ${C.red}` }} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <filter id="smoke"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves={2} seed={f % 200} /><feDisplacementMap in="SourceGraphic" scale={30} /><feGaussianBlur stdDeviation={2} /></filter>
          <path d={`M 620 ${top} C 600 ${top - 120}, 660 ${top - 200}, 620 ${top - 320} S 560 ${top - 460}, 640 ${top - 560}`} stroke={C.grey} strokeWidth={4} fill="none" opacity={0.5} filter="url(#smoke)" />
        </svg>
        <Bloom x={620} y={760} r={150} k={1} tone={0.55} seed={7} sx={2} />
        {h0 !== undefined && <div style={{ position: "absolute", left: 820, top: 360, fontFamily: BRUSH, fontSize: 300, color: C.ink, opacity: ease(frame, h0, 10), filter: `blur(${(1 - ease(frame, h0, 10)) * 12}px)` }}>三</div>}
        {h0 !== undefined && <Seal x={1050} y={680} size={90} text="时" k={ease(frame, h0 + 6, 6)} />}
      </>
    );
  }
  if (li === 2) {
    // forty-five brush dots, like days ticked off — five columns of nine, right to left
    return (
      <>
        {Array.from({ length: 45 }, (_, i) => {
          const col = Math.floor(i / 9), row = i % 9;
          const at = line.start + 4 + i * 1.5;
          return <Bloom key={i} x={1060 - col * 120} y={200 + row * 74} r={24} k={ease(frame, at, 10)} tone={0.9} seed={30 + i} />;
        })}
        {h0 !== undefined && <Stroke d="M 1130 160 Q 760 120 480 180 Q 420 520 500 880 Q 800 940 1130 880" k={ease(frame, h0, 18)} w={6} color={C.red} seed={8} opacity={0.85} />}
      </>
    );
  }
  if (li === 3) {
    // a half moon, swallowed by a spreading ink vortex (the algorithm)
    const eat = ease(frame, h1 ?? line.start + 100, 40);
    const spin = f * 1.2;
    return (
      <>
        <div style={{ position: "absolute", left: 520, top: 230, width: 240, height: 240, borderRadius: "50%", boxShadow: `inset -60px 0 0 0 ${C.ink}`, opacity: 0.85 * (1 - eat) * ease(frame, line.start, 20), transform: `translate(${eat * 200}px, ${eat * 220}px) scale(${1 - 0.7 * eat})` }} />
        {h0 !== undefined && <Seal x={520} y={200} size={70} text="月" k={ease(frame, h0, 6) * (1 - eat)} />}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: ease(frame, line.start + 30, 40) }}>
          <filter id="vx"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={3} seed={11} /><feDisplacementMap in="SourceGraphic" scale={50} /><feGaussianBlur stdDeviation={2.5} /></filter>
          <g transform={`translate(780 640) rotate(${spin})`} filter="url(#vx)">
            {Array.from({ length: 7 }, (_, i) => (
              <path key={i} d={`M 0 0 m ${-40 - i * 36} 0 a ${40 + i * 36} ${40 + i * 36} 0 1 1 ${80 + i * 72} 0`} stroke={C.ink} strokeWidth={10 + i * 3} fill="none" opacity={0.75 - i * 0.08} transform={`rotate(${i * 47})`} />
            ))}
          </g>
        </svg>
        <Bloom x={780} y={640} r={120} k={1} tone={0.9} seed={12} />
      </>
    );
  }
  if (li === 4) {
    // a boat on a river of light that follows wherever the brush line goes
    const drift = ease(frame, h0 ?? line.start, (line.end - (h0 ?? line.start)));
    const bx = 260 + 760 * drift;
    return (
      <>
        <Mountains k={0.6} y={-120} />
        <Stroke d="M 120 760 C 400 700, 700 820, 1000 760 S 1260 720, 1280 700" k={ease(frame, line.start, 30)} w={4} color={C.grey} seed={13} opacity={0.6} />
        <Stroke d="M 160 800 C 460 760, 760 860, 1060 800" k={ease(frame, line.start + 6, 30)} w={3} color={C.grey} seed={14} opacity={0.4} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${bx} ${745 + Math.sin(f / 10) * 4})`}>
            <path d="M -70 0 Q 0 26 70 0 L 56 -6 L -56 -6 Z" fill={C.ink} />
            <path d="M -6 -6 L -6 -80" stroke={C.ink} strokeWidth={3} />
            <circle cx={-6} cy={-92} r={9} fill={C.ink} />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 1140, top: 520, width: 160, height: 160, borderRadius: "50%", background: C.red, opacity: 0.85 * ease(frame, h1 ?? line.start + 100, 20), filter: "blur(1px)" }} />
      </>
    );
  }
  // one unbroken ensō, drawn in a single breath, then the seal
  const k = ease(frame, h0 ?? line.start, (h1 ?? line.start + 100) - (h0 ?? line.start) + 10);
  return (
    <>
      <Stroke d="M 760 260 A 270 270 0 1 0 900 270" k={k} w={34} seed={15} />
      <Stroke d="M 770 270 A 255 255 0 1 0 880 276" k={k} w={10} seed={16} color={C.grey} opacity={0.5} />
      {h1 !== undefined && <Seal x={950} y={760} size={110} text="人生" k={ease(frame, h1 + 4, 6)} />}
    </>
  );
};

const EndCard: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const title = [..."背光观察室"];
  return (
    <AbsoluteFill>
      <Bloom x={760} y={540} r={360} k={ease(frame, at, 40)} tone={0.14} seed={40} sx={1.6} />
      <div style={{ position: "absolute", left: 1060, top: 170, writingMode: "vertical-rl", fontFamily: BRUSH, fontSize: 130, lineHeight: 1, color: C.ink, letterSpacing: 4 }}>
        {title.map((ch, i) => {
          const k = ease(frame, at + 6 + i * 5, 12);
          return <span key={i} style={{ opacity: k, filter: `blur(${(1 - k) * 10}px)` }}>{ch}</span>;
        })}
      </div>
      <div style={{ position: "absolute", left: 880, top: 330, writingMode: "vertical-rl", fontFamily: BRUSH, fontSize: 56, color: C.grey, letterSpacing: 14, opacity: ease(frame, at + 40, 20) }}>观察人性 · 理解自己</div>
      <Seal x={1126} y={900} size={84} text="观察" k={ease(frame, at + 58, 6)} />
    </AbsoluteFill>
  );
};

export const InkSample: React.FC = () => {
  const frame = useCurrentFrame();
  const tl = inkTL;
  const li = Math.max(0, lineAt(tl, frame));
  const line = tl.lines[li];
  const next = tl.lines[li + 1]?.start ?? tl.endAt;
  // scenes cross-dissolve like ink on wet paper
  const fadeIn = li === 0 ? ease(frame, 0, 20) : ease(frame, line.start - 4, 14);
  const fadeOut = 1 - ease(frame, next - 10, 10);
  return (
    <AbsoluteFill>
      <Audio src={staticFile("music/sample-ink.wav")} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="sealedge"><feTurbulence type="fractalNoise" baseFrequency="0.25" numOctaves={2} seed={3} /><feDisplacementMap in="SourceGraphic" scale={5} /></filter>
      </svg>
      <Paper />
      {frame < tl.endAt && (
        <>
          <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
            <Scene li={li} frame={frame} line={line} />
            <Splashes line={line} frame={frame} />
          </AbsoluteFill>
          <AbsoluteFill style={{ opacity: fadeOut }}>{frame >= line.start && <Caption line={line} frame={frame} />}</AbsoluteFill>
        </>
      )}
      {frame >= tl.endAt - 10 && <EndCard frame={frame} at={tl.endAt} />}
    </AbsoluteFill>
  );
};
