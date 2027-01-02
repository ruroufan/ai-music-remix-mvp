import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { BPM, lineAt, rnd, sampleTimeline, typed, type Line } from "./timing";

// Style C · 霓虹故障: black, neon outlines in cyan and violet (a touch of
// magenta), a synthwave grid floor, RGB-split / slice glitches on every
// keyword hit. Everything random is seeded by the frame number.
export const neonTL = sampleTimeline(BPM.neon);

const C = { bg: "#05040B", cyan: "#19F0FF", violet: "#A23CFF", magenta: "#FF2BD6", white: "#EAFBFF" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (f: number, a: number, len: number) => interpolate(f, [a, a + len], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
const CN = '"ZCOOL QingKe HuangYou"';
const LAT = '"Orbitron"';
const glow = (c: string, s = 1) => `0 0 ${4 * s}px ${c}, 0 0 ${12 * s}px ${c}, 0 0 ${28 * s}px ${c}`;

// how hard the frame is glitching (big on hits, decaying fast)
const glitchAt = (hits: number[], frame: number) => hits.reduce((g, h) => (frame >= h && frame < h + 12 ? Math.max(g, Math.exp(-(frame - h) / 3)) : g), 0);

const Grid: React.FC<{ frame: number }> = ({ frame }) => {
  const scroll = (frame * 4) % 80;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 620, background: `linear-gradient(${C.bg}, #120526 80%, #2A0A4A)` }} />
      <div style={{ position: "absolute", left: 960 - 240, top: 380, width: 480, height: 240, borderRadius: "240px 240px 0 0", background: `repeating-linear-gradient(to bottom, ${C.magenta} 0 22px, transparent 22px 30px), linear-gradient(${C.magenta}, ${C.violet})`, backgroundBlendMode: "multiply", opacity: 0.32, filter: "blur(1px)", maskImage: "repeating-linear-gradient(to bottom, #000 0 20px, transparent 20px 28px)" }} />
      <div style={{ position: "absolute", left: -600, right: -600, top: 620, height: 900, transformOrigin: "50% 0", transform: "perspective(500px) rotateX(62deg)", backgroundImage: `linear-gradient(${C.violet} 2px, transparent 2px), linear-gradient(90deg, ${C.violet} 2px, transparent 2px)`, backgroundSize: "80px 80px", backgroundPosition: `0 ${scroll}px`, opacity: 0.55, maskImage: "linear-gradient(transparent, #000 25%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 616, height: 4, background: C.magenta, boxShadow: glow(C.magenta, 1.5) }} />
    </AbsoluteFill>
  );
};

// scanlines, noise, vignette — always on top
const Screen: React.FC<{ frame: number; g: number }> = ({ frame, g }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(transparent 0 3px, rgba(0,0,0,0.28) 3px 4px)" }} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.7))" }} />
    {Array.from({ length: Math.round(2 + 10 * g) }, (_, i) => {
      const y = rnd(`n${frame}${i}`) * 1080;
      return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: 1 + rnd(`h${frame}${i}`) * 3, background: i % 2 ? C.cyan : C.white, opacity: 0.05 + 0.25 * g }} />;
    })}
  </AbsoluteFill>
);

// neon outline text with RGB split and horizontal slice-shifts while glitching
const NeonText: React.FC<{ text: string; size: number; color: string; g: number; frame: number; font?: string; fill?: boolean; spacing?: number; seed?: string }> = ({ text, size, color, g, frame, font = CN, fill = false, spacing = 4, seed = "" }) => {
  const base: React.CSSProperties = { fontFamily: font, fontSize: size, letterSpacing: spacing, lineHeight: 1.1, whiteSpace: "pre", fontWeight: font === LAT ? 900 : 400 };
  const outline: React.CSSProperties = { ...base, color: fill ? color : "transparent", WebkitTextStroke: `${Math.max(2, size / 40)}px ${color}`, textShadow: glow(color, size / 80) };
  const off = g * size * 0.06;
  const slices = g > 0.1 ? 5 : 0;
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      {g > 0.05 && <div style={{ ...base, position: "absolute", left: -off, top: 0, color: "transparent", WebkitTextStroke: `2px ${C.magenta}`, opacity: 0.8, mixBlendMode: "screen" }}>{text}</div>}
      {g > 0.05 && <div style={{ ...base, position: "absolute", left: off, top: 0, color: "transparent", WebkitTextStroke: `2px ${C.cyan}`, opacity: 0.8, mixBlendMode: "screen" }}>{text}</div>}
      <div style={{ ...outline, opacity: slices ? 0 : 1 }}>{text}</div>
      {Array.from({ length: slices }, (_, i) => {
        const a = (i / slices) * 100, b = ((i + 1) / slices) * 100;
        const dx = (rnd(`${seed}${frame}${i}`) - 0.5) * size * 0.5 * g;
        return <div key={i} style={{ ...outline, position: "absolute", left: dx, top: 0, clipPath: `inset(${a}% 0 ${100 - b}% 0)` }}>{text}</div>;
      })}
    </div>
  );
};

// caption: a HUD strip; plain characters type on in white, keywords flash on
// as neon with a glitch burst
const Caption: React.FC<{ line: Line; frame: number }> = ({ line, frame }) => {
  const shown = typed(line, frame);
  let keyIdx = 0;
  const rows: React.ReactNode[][] = [[]];
  line.segs.forEach((seg, si) => {
    const hit = seg.key ? line.hits[keyIdx++] : 0;
    if (seg.key) {
      const chars = [...seg.text.replace(/\n/g, "")].slice(0, Math.max(0, shown - seg.from)).join("");
      if (!chars) return;
      const g = frame >= hit ? Math.exp(-(frame - hit) / 4) : 0;
      const on = frame >= hit || rnd(`fl${frame}${si}`) > 0.6;
      rows[rows.length - 1].push(
        <span key={si} style={{ display: "inline-block", margin: "0 6px", opacity: on ? 1 : 0.15, transform: `scale(${1 + 0.35 * g})` }}>
          <NeonText text={chars} size={68} color={keyIdx % 2 ? C.cyan : C.violet} g={g} frame={frame} fill seed={`k${si}`} spacing={2} />
        </span>,
      );
      return;
    }
    const parts = seg.text.split("\n");
    let at = seg.from;
    parts.forEach((p, pi) => {
      if (pi > 0) rows.push([]);
      const vis = [...p].slice(0, Math.max(0, shown - at)).join("");
      at += [...p].length;
      if (vis) rows[rows.length - 1].push(<span key={`${si}_${pi}`} style={{ color: C.white, textShadow: glow("rgba(25,240,255,0.5)", 0.5) }}>{vis}</span>);
    });
  });
  const cursorOn = Math.floor(frame / 8) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 80, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", padding: "18px 56px", border: `2px solid ${C.cyan}`, background: "rgba(5,4,11,0.72)", boxShadow: `${glow(C.cyan, 0.5)}, inset 0 0 30px rgba(25,240,255,0.15)`, clipPath: "polygon(24px 0, 100% 0, 100% calc(100% - 24px), calc(100% - 24px) 100%, 0 100%, 0 24px)" }}>
        <div style={{ position: "absolute", left: 30, top: -2, fontFamily: LAT, fontSize: 14, color: C.bg, background: C.cyan, padding: "0 8px", letterSpacing: 3 }}>SIGNAL</div>
        <div style={{ fontFamily: CN, fontSize: 64, lineHeight: 1.35, textAlign: "center", letterSpacing: 3 }}>
          {rows.map((r, i) => <div key={i}>{r}{i === rows.length - 1 && shown < line.chars + 1 && cursorOn && <span style={{ color: C.cyan }}>▌</span>}</div>)}
        </div>
      </div>
    </div>
  );
};

const Phone: React.FC<{ x: number; y: number; frame: number; s?: number }> = ({ x, y, frame, s = 1 }) => (
  <div style={{ position: "absolute", left: x - 130 * s, top: y - 240 * s, width: 260 * s, height: 480 * s, border: `4px solid ${C.cyan}`, borderRadius: 36 * s, boxShadow: `${glow(C.cyan, 0.8)}, inset ${glow(C.cyan, 0.4)}`, overflow: "hidden" }}>
    {Array.from({ length: 8 }, (_, i) => {
      const yy = (((i * 90 - frame * 9) % 720) + 720) % 720 - 90;
      return <div key={i} style={{ position: "absolute", left: 22 * s, top: yy * s, width: 216 * s, height: 70 * s, border: `2px solid ${i % 3 ? C.violet : C.magenta}`, borderRadius: 10, boxShadow: glow(i % 3 ? C.violet : C.magenta, 0.4) }} />;
    })}
  </div>
);

const Bar: React.FC<{ x: number; y: number; w: number; k: number; color: string; label: string }> = ({ x, y, w, k, color, label }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w }}>
    <div style={{ fontFamily: LAT, fontSize: 20, color, letterSpacing: 4, marginBottom: 10, textShadow: glow(color, 0.4) }}>{label}</div>
    <div style={{ height: 26, border: `2px solid ${color}`, boxShadow: glow(color, 0.5), padding: 3 }}>
      <div style={{ height: "100%", width: `${k * 100}%`, background: `repeating-linear-gradient(90deg, ${color} 0 14px, transparent 14px 20px)`, boxShadow: glow(color, 0.4) }} />
    </div>
  </div>
);

const Scene: React.FC<{ li: number; frame: number; line: Line; g: number }> = ({ li, frame, line, g }) => {
  const f = frame - line.start;
  const [h0, h1] = line.hits;
  const after = (h: number | undefined) => h !== undefined && frame >= h;
  if (li === 0) {
    // screen time ticking up towards three hours over the line
    const secs = Math.floor(10799 * ease(frame, line.start, line.end - line.start - 10));
    const clock = `0${Math.floor(secs / 3600)}:${String(Math.floor(secs / 60) % 60).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
    return (
      <>
        <Phone x={960} y={330} frame={frame} s={0.95 + 0.05 * g} />
        <div style={{ position: "absolute", left: 1200, top: 150 }}><NeonText text={clock} size={80} color={C.violet} g={g} frame={frame} font={LAT} seed="clk" /></div>
        <div style={{ position: "absolute", left: 1210, top: 260, fontFamily: LAT, fontSize: 18, color: C.cyan, letterSpacing: 6, opacity: 0.8 }}>SCREEN TIME ▲</div>
      </>
    );
  }
  if (li === 1) {
    return (
      <>
        {after(h0) && <div style={{ position: "absolute", left: 0, right: 0, top: 140, textAlign: "center" }}><NeonText text="03:00:00" size={190} color={C.cyan} g={g} frame={frame} font={LAT} seed="3h" spacing={10} /></div>}
        <Bar x={560} y={430} w={800} k={ease(frame, line.start, 60)} color={C.violet} label="DAILY · SCREEN TIME" />
      </>
    );
  }
  if (li === 2) {
    const n = Math.round(45 * ease(frame, line.start + 4, (h0 ?? line.start + 40) - line.start - 4));
    return (
      <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center" }}>
          <NeonText text={`${String(n).padStart(2, "0")}`} size={260} color={after(h0) ? C.magenta : C.cyan} g={g} frame={frame} font={LAT} seed="45" spacing={12} />
          <div style={{ fontFamily: LAT, fontSize: 30, color: C.cyan, letterSpacing: 16, marginTop: -10, textShadow: glow(C.cyan, 0.4) }}>DAYS / YEAR</div>
        </div>
        <div style={{ position: "absolute", left: 360, top: 470, width: 1200, display: "flex", flexWrap: "wrap", gap: 6 }}>
          {Array.from({ length: 365 }, (_, i) => <div key={i} style={{ width: 8, height: 8, background: i < n * 8.1 ? C.violet : "rgba(162,60,255,0.15)", boxShadow: i < n * 8.1 ? `0 0 6px ${C.violet}` : "none" }} />)}
        </div>
      </>
    );
  }
  if (li === 3) {
    // the algorithm: an eye made of rings; the month's squares stream into it
    const suck = ease(frame, h1 ?? line.start + 90, 30);
    return (
      <>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g transform={`translate(1240 320)`} style={{ filter: `drop-shadow(0 0 8px ${C.magenta}) drop-shadow(0 0 22px ${C.magenta})` }}>
            {[200, 150, 100].map((r, i) => <circle key={r} r={r} fill="none" stroke={i ? C.violet : C.magenta} strokeWidth={3} strokeDasharray={`${20 + i * 10} ${12}`} transform={`rotate(${(i % 2 ? -1 : 1) * f * (2 + i)})`} />)}
            <path d="M -170 0 Q 0 -120 170 0 Q 0 120 -170 0 Z" fill="none" stroke={C.cyan} strokeWidth={4} />
            <circle r={44 + 10 * g} fill={C.magenta} opacity={0.9} />
          </g>
        </svg>
        {Array.from({ length: 45 }, (_, i) => {
          const sx = 260 + (i % 9) * 56, sy = 120 + Math.floor(i / 9) * 56;
          const t = Math.max(0, Math.min(1, suck * 1.6 - (i / 45) * 0.6));
          return <div key={i} style={{ position: "absolute", left: sx + (1240 - sx) * t - 20, top: sy + (320 - sy) * t - 20, width: 40, height: 40, border: `2px solid ${C.cyan}`, boxShadow: glow(C.cyan, 0.4), opacity: (1 - t) * ease(frame, line.start + i * 0.6, 6), transform: `scale(${1 - 0.8 * t}) rotate(${t * 180}deg)` }} />;
        })}
        {after(h1) && <div style={{ position: "absolute", left: 1140, top: 560, fontFamily: LAT, fontSize: 26, color: C.magenta, letterSpacing: 8, textShadow: glow(C.magenta, 0.5) }}>FEEDING…</div>}
      </>
    );
  }
  if (li === 4) {
    // a cursor beam: wherever the focus point goes, the "life" track lights up behind it
    const run = ease(frame, h0 ?? line.start, (line.end - (h0 ?? line.start)) * 0.8);
    const fx = 340 + 1240 * run;
    return (
      <>
        <div style={{ position: "absolute", left: 340, top: 290, width: fx - 340, height: 6, background: `linear-gradient(90deg, ${C.violet}, ${C.cyan})`, boxShadow: glow(C.cyan, 0.8) }} />
        <div style={{ position: "absolute", left: 340, top: 290, width: 1240, height: 6, border: `1px dashed rgba(25,240,255,0.3)` }} />
        <div style={{ position: "absolute", left: fx - 50, top: 243, width: 100, height: 100, borderRadius: "50%", border: `4px solid ${C.cyan}`, boxShadow: glow(C.cyan, 1) }} />
        <div style={{ position: "absolute", left: fx - 12, top: 281, width: 24, height: 24, borderRadius: "50%", background: C.white, boxShadow: glow(C.cyan, 1.4) }} />
        <div style={{ position: "absolute", left: fx - 60, top: 360, fontFamily: LAT, fontSize: 20, color: C.cyan, letterSpacing: 6 }}>FOCUS</div>
        {after(h1) && <div style={{ position: "absolute", left: fx - 70, top: 120 }}><NeonText text="LIFE" size={70} color={C.violet} g={g} frame={frame} font={LAT} seed="life" spacing={10} /></div>}
      </>
    );
  }
  const back = ease(frame, h0 ?? line.start, 50);
  return (
    <>
      <Bar x={560} y={250} w={800} k={1 - back * 0.9} color={after(h1) ? C.cyan : C.magenta} label={after(h1) ? "ATTENTION · RECLAIMED" : "ATTENTION · LEAKING"} />
      {after(h1) && <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center" }}><NeonText text="RECLAIM" size={110} color={C.cyan} g={g} frame={frame} font={LAT} seed="rc" spacing={18} /></div>}
    </>
  );
};

const EndCard: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const f = frame - at;
  // neon sign flickering on: a few dropouts in the first second
  const flick = f < 4 ? 0 : f < 30 ? (rnd(`ec${frame}`) > 0.3 ? 1 : 0.15) : 1;
  const g = f >= 4 && f < 16 ? Math.exp(-(f - 4) / 4) : 0;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Grid frame={frame} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", opacity: flick }}>
        <NeonText text="背光观察室" size={170} color={C.cyan} g={g} frame={frame} seed="ecT" spacing={24} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", opacity: ease(frame, at + 34, 10) * (rnd(`sub${frame}`) > 0.03 ? 1 : 0.3) }}>
        <NeonText text="观察人性 · 理解自己" size={60} color={C.violet} g={0} frame={frame} seed="ecS" spacing={12} fill />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 580, textAlign: "center", fontFamily: LAT, fontSize: 20, color: C.cyan, letterSpacing: 14, opacity: 0.7 * ease(frame, at + 46, 10) }}>BACKLIT OBSERVATORY</div>
    </AbsoluteFill>
  );
};

export const NeonSample: React.FC = () => {
  const frame = useCurrentFrame();
  const tl = neonTL;
  const li = Math.max(0, lineAt(tl, frame));
  const line = tl.lines[li];
  const allHits = tl.lines.flatMap((l) => l.hits).concat(tl.lines.map((l) => l.start));
  const g = glitchAt(allHits, frame) * (frame < tl.endAt ? 1 : 0);
  const shake = g * 14;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("music/sample-neon.wav")} />
      {frame < tl.endAt ? (
        <AbsoluteFill style={{ transform: `translate(${(rnd(`sx${frame}`) - 0.5) * shake}px, ${(rnd(`sy${frame}`) - 0.5) * shake * 0.5}px)` }}>
          <Grid frame={frame} />
          <AbsoluteFill style={{ opacity: ease(frame, line.start, 4) }}>
            <Scene li={li} frame={frame} line={line} g={g} />
          </AbsoluteFill>
          {frame >= line.start && <Caption line={line} frame={frame} />}
        </AbsoluteFill>
      ) : (
        <EndCard frame={frame} at={tl.endAt} />
      )}
      <Screen frame={frame} g={g} />
    </AbsoluteFill>
  );
};
