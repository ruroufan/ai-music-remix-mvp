import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BPM, lineAt, rnd, sampleTimeline, typed, type Line } from "./timing";

// Style A · 纸片拼贴: beige paper, cut-paper figures moving in stop-motion
// (positions step every 3 frames), magazine-clipping type, keywords slapped
// on like stickers, warm colours only.
export const paperTL = sampleTimeline(BPM.paper);

const C = { paper: "#EDE3CF", kraft: "#C99A6B", cream: "#FBF5E6", ink: "#2B2622", tomato: "#D9573E", mustard: "#E8B23A", olive: "#8C8F4E", rose: "#E59A84", brown: "#7A4E33" };
const TILE = [C.mustard, C.tomato, C.ink, C.kraft, C.cream, C.rose, C.olive];
const FONTS = ['"Noto Serif SC"', '"Noto Sans SC"', '"ZCOOL KuaiLe"'];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ramp = (f: number, a: number, len = 6) => interpolate(f, [a, a + len], [0, 1], clamp);
const step = (f: number) => Math.floor(f / 3) * 3; // stop-motion
const jit = (f: number, id: string, amt = 3) => (rnd(`${step(f)}${id}`) - 0.5) * amt;
const shadow = "drop-shadow(5px 7px 0 rgba(60,40,20,0.28))";

// a torn-edged polygon (w × h), as an SVG points string
const torn = (w: number, h: number, seed: string, amp = 6) => {
  const pts: string[] = [];
  const n = Math.max(6, Math.round(w / 28)), m = Math.max(4, Math.round(h / 28));
  for (let i = 0; i <= n; i++) pts.push(`${(w * i) / n},${rnd(`${seed}t${i}`) * amp}`);
  for (let i = 1; i <= m; i++) pts.push(`${w - rnd(`${seed}r${i}`) * amp},${(h * i) / m}`);
  for (let i = n - 1; i >= 0; i--) pts.push(`${(w * i) / n},${h - rnd(`${seed}b${i}`) * amp}`);
  for (let i = m - 1; i > 0; i--) pts.push(`${rnd(`${seed}l${i}`) * amp},${(h * i) / m}`);
  return pts.join(" ");
};

const Scrap: React.FC<{ x: number; y: number; w: number; h: number; fill: string; seed: string; rot?: number; children?: React.ReactNode; opacity?: number }> = ({ x, y, w, h, fill, seed, rot = 0, children, opacity = 1 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`, filter: shadow, opacity }}>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <polygon points={torn(w, h, seed)} fill={fill} />
    </svg>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
  </div>
);

const Tape: React.FC<{ x: number; y: number; w?: number; rot?: number }> = ({ x, y, w = 110, rot = -8 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - 14, width: w, height: 28, transform: `rotate(${rot}deg)`, background: "rgba(235,215,160,0.75)", boxShadow: "0 1px 2px rgba(0,0,0,0.1)" }} />
);

// the paper: grain, a few torn scraps and printed dots
const PaperBg: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper }}>
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={4} /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0.22 0" /></filter>
      <rect width={1920} height={1080} filter="url(#grain)" />
      <polygon points={torn(700, 260, "bg1", 14)} fill="#E4D6BB" transform="translate(-60 40) rotate(-4)" />
      <polygon points={torn(560, 300, "bg2", 14)} fill="#E7DAC1" transform="translate(1420 700) rotate(6)" />
      {Array.from({ length: 140 }, (_, i) => <circle key={i} cx={1560 + (i % 14) * 22} cy={60 + Math.floor(i / 14) * 22} r={5} fill="rgba(217,87,62,0.18)" />)}
    </svg>
  </AbsoluteFill>
);

// a cut-paper person; `arm` raises the right forearm (0 down … 1 up to the face)
const Person: React.FC<{ x: number; y: number; s?: number; frame: number; arm?: number; id: string; color?: string; look?: number }> = ({ x, y, s = 1, frame, arm = 0, id, color = C.tomato, look = 0 }) => {
  const dx = jit(frame, id, 4), dy = jit(frame, id + "y", 3);
  return (
    <div style={{ position: "absolute", left: x + dx, top: y + dy, transform: `scale(${s})`, transformOrigin: "50% 100%", filter: shadow }}>
      <svg width={260} height={520} viewBox="-130 -500 260 520" style={{ overflow: "visible", position: "absolute", left: -130, top: -500 }}>
        <g stroke={C.cream} strokeWidth={6} strokeLinejoin="round">
          <rect x={-46} y={-170} width={36} height={170} rx={10} fill={C.ink} transform="rotate(3 -28 -170)" />
          <rect x={10} y={-170} width={36} height={170} rx={10} fill={C.ink} transform="rotate(-3 28 -170)" />
          <path d="M-82 -330 Q-90 -170 -70 -160 L70 -160 Q90 -170 82 -330 Q0 -360 -82 -330 Z" fill={color} />
          <rect x={-104} y={-320} width={30} height={140} rx={14} fill={color} transform="rotate(8 -89 -320)" />
          <g transform={`rotate(${-150 * arm} 89 -320)`}><rect x={74} y={-320} width={30} height={140} rx={14} fill={color} /></g>
          <circle cx={0} cy={-400} r={62} fill={C.kraft} />
          <circle cx={-18 + look * 14} cy={-405} r={7} fill={C.ink} stroke="none" />
          <circle cx={18 + look * 14} cy={-405} r={7} fill={C.ink} stroke="none" />
        </g>
      </svg>
    </div>
  );
};

// one magazine-clipping character tile
const Clip: React.FC<{ ch: string; i: number; seed: string; size: number; k?: number }> = ({ ch, i, seed, size, k = 1 }) => {
  const bg = TILE[Math.floor(rnd(`${seed}${i}c`) * TILE.length)];
  const dark = bg === C.ink || bg === C.tomato || bg === C.olive || bg === C.brown;
  return (
    <span style={{ display: "inline-block", margin: "0 3px", padding: `${size * 0.08}px ${size * 0.12}px`, background: bg, color: dark ? C.cream : C.ink, fontFamily: FONTS[Math.floor(rnd(`${seed}${i}f`) * FONTS.length)], fontWeight: 900, fontSize: size, lineHeight: 1.1, transform: `rotate(${(rnd(`${seed}${i}r`) - 0.5) * 12}deg) translateY(${(rnd(`${seed}${i}y`) - 0.5) * 10}px) scale(${k})`, boxShadow: "3px 4px 0 rgba(60,40,20,0.3)", clipPath: `polygon(${rnd(seed + i + "a") * 6}% 0, 100% ${rnd(seed + i + "b") * 8}%, ${100 - rnd(seed + i + "c") * 6}% 100%, 0 ${100 - rnd(seed + i + "d") * 8}%)` }}>{ch}</span>
  );
};

// the caption: a cream torn strip; keywords slap on as clipping stickers
const Caption: React.FC<{ line: Line; frame: number; li: number }> = ({ line, frame, li }) => {
  const shown = typed(line, frame);
  let keyIdx = 0;
  const rows: React.ReactNode[][] = [[]];
  line.segs.forEach((seg, si) => {
    const hit = seg.key ? line.hits[keyIdx++] : 0;
    let at = seg.from;
    for (const ch of seg.text) {
      if (ch === "\n") { rows.push([]); continue; }
      const idx = at++;
      if (idx >= shown) continue;
      if (seg.key) {
        if (frame < hit) { rows[rows.length - 1].push(<span key={`${si}${idx}`} style={{ display: "inline-block", width: 62, opacity: 0.25 }}>{ch}</span>); continue; }
        const t = frame - hit - (idx - seg.from) * 1;
        const k = t < 0 ? 0 : t < 5 ? 1.9 - 0.9 * (t / 5) : 1 + 0.06 * Math.exp(-(t - 5) / 3) * Math.cos(t);
        rows[rows.length - 1].push(k > 0 ? <Clip key={`${si}${idx}`} ch={ch} i={idx} seed={`L${li}`} size={60} k={k} /> : <span key={`${si}${idx}`} style={{ display: "inline-block", width: 62 }} />);
      } else rows[rows.length - 1].push(<span key={`${si}${idx}`}>{ch}</span>);
    }
  });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center" }}>
      <div style={{ position: "relative", padding: "22px 60px", transform: `rotate(${li % 2 ? 1 : -1}deg)` }}>
        <svg width="100%" height="100%" viewBox="0 0 1000 200" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, filter: shadow }}>
          <polygon points={torn(1000, 200, `cap${li}`, 10)} fill={C.cream} />
        </svg>
        <div style={{ position: "relative", fontFamily: '"Noto Serif SC"', fontWeight: 900, fontSize: 50, color: C.ink, textAlign: "center", lineHeight: 1.45, letterSpacing: 2 }}>
          {rows.map((r, i) => <div key={i}>{r}</div>)}
        </div>
        <Tape x={30} y={6} w={90} rot={-28} />
      </div>
    </div>
  );
};

// the big ransom-note word in the scene
const Ransom: React.FC<{ text: string; x: number; y: number; size: number; frame: number; at: number; seed: string }> = ({ text, x, y, size, frame, at, seed }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", whiteSpace: "nowrap" }}>
    {[...text].map((ch, i) => {
      const t = frame - at - i * 2;
      const k = t < 0 ? 0 : t < 5 ? 1.7 - 0.7 * (t / 5) : 1;
      return k > 0 ? <Clip key={i} ch={ch} i={i} seed={seed} size={size} k={k} /> : <span key={i} style={{ display: "inline-block", width: size * 1.2 }} />;
    })}
  </div>
);

const Phone: React.FC<{ x: number; y: number; frame: number; s?: number }> = ({ x, y, frame, s = 1 }) => (
  <div style={{ position: "absolute", left: x - 60 * s, top: y - 110 * s, width: 120 * s, height: 220 * s, background: C.ink, borderRadius: 20 * s, border: `6px solid ${C.cream}`, filter: shadow, overflow: "hidden" }}>
    {Array.from({ length: 6 }, (_, i) => {
      const yy = ((i * 60 - step(frame) * 6) % 360 + 360) % 360 - 40;
      return <div key={i} style={{ position: "absolute", left: 12 * s, top: yy * s, width: 96 * s - 24, height: 40 * s, borderRadius: 6, background: [C.mustard, C.rose, C.tomato, C.kraft][i % 4] }} />;
    })}
  </div>
);

const Clock: React.FC<{ x: number; y: number; r: number; frame: number; speed?: number }> = ({ x, y, r, frame, speed = 1 }) => {
  const a = step(frame) * 6 * speed;
  return (
    <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, filter: shadow }}>
      <svg width={2 * r} height={2 * r} viewBox={`${-r} ${-r} ${2 * r} ${2 * r}`}>
        <circle r={r - 4} fill={C.cream} stroke={C.ink} strokeWidth={8} />
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={Math.sin((i * Math.PI) / 6) * r * 0.78} cy={-Math.cos((i * Math.PI) / 6) * r * 0.78} r={5} fill={C.tomato} />)}
        <line x1={0} y1={0} x2={Math.sin((a / 12) * (Math.PI / 180)) * r * 0.45} y2={-Math.cos((a / 12) * (Math.PI / 180)) * r * 0.45} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
        <line x1={0} y1={0} x2={Math.sin(a * (Math.PI / 180)) * r * 0.7} y2={-Math.cos(a * (Math.PI / 180)) * r * 0.7} stroke={C.tomato} strokeWidth={8} strokeLinecap="round" />
      </svg>
    </div>
  );
};

const DayTile: React.FC<{ x: number; y: number; n: number; k: number; w?: number }> = ({ x, y, n, k, w = 70 }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 0.9, background: C.cream, transform: `scale(${k < 1 ? 1.5 - 0.5 * k : 1}) rotate(${(rnd(`d${n}`) - 0.5) * 10}deg)`, boxShadow: "3px 4px 0 rgba(60,40,20,0.3)", fontFamily: '"Noto Serif SC"', fontWeight: 900, fontSize: w * 0.38, color: C.ink, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 4, boxSizing: "border-box" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: w * 0.22, background: C.tomato }} />
      {n}
    </div>
  );

const Gear: React.FC<{ x: number; y: number; r: number; frame: number; dir?: number; fill?: string }> = ({ x, y, r, frame, dir = 1, fill = C.mustard }) => (
  <svg width={2.6 * r} height={2.6 * r} style={{ position: "absolute", left: x - 1.3 * r, top: y - 1.3 * r, filter: shadow }} viewBox={`${-1.3 * r} ${-1.3 * r} ${2.6 * r} ${2.6 * r}`}>
    <g transform={`rotate(${step(frame) * 4 * dir})`}>
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-r * 0.16} y={-r * 1.25} width={r * 0.32} height={r * 0.4} fill={fill} transform={`rotate(${i * 36})`} />)}
      <circle r={r} fill={fill} />
      <circle r={r * 0.35} fill={C.paper} />
    </g>
  </svg>
);

// one vignette per line
const Scene: React.FC<{ li: number; frame: number; line: Line }> = ({ li, frame, line }) => {
  const [h0, h1] = line.hits;
  if (li === 0)
    return (
      <>
        <Scrap x={960} y={380} w={900} h={560} fill="#E2CFAE" seed="v0" rot={-2} />
        <Person x={760} y={660} frame={frame} arm={0.62} id="p0" look={0.6} />
        <Phone x={880} y={330} frame={frame} />
        <Clock x={1300} y={300} r={130} frame={frame} speed={6} />
        <Tape x={1300} y={160} />
      </>
    );
  if (li === 1)
    return (
      <>
        <Clock x={560} y={380} r={200} frame={frame} speed={12} />
        <Ransom text="3" x={1180} y={360} size={300} frame={frame} at={h0} seed="three" />
        <Ransom text="小时" x={1460} y={460} size={120} frame={frame} at={h0 + 4} seed="hrs" />
      </>
    );
  if (li === 2)
    return (
      <>
        {Array.from({ length: 45 }, (_, i) => <DayTile key={i} x={420 + (i % 9) * 92} y={110 + Math.floor(i / 9) * 92} n={i + 1} k={ramp(frame, line.start + 4 + i * 1.6, 3)} />)}
        <Ransom text="45" x={1460} y={300} size={170} frame={frame} at={h0} seed="45" />
        <Ransom text="天" x={1520} y={500} size={110} frame={frame} at={h0 + 4} seed="day" />
      </>
    );
  if (li === 3) {
    const belt = (step(frame) * 4) % 92;
    return (
      <>
        <Person x={330} y={660} s={0.9} frame={frame} id="p3" arm={0.3} look={1} />
        <div style={{ position: "absolute", left: 420, top: 560, width: 900, height: 26, background: C.brown, filter: shadow }} />
        {Array.from({ length: 10 }, (_, i) => {
          const x = 440 + i * 92 + belt;
          return x < 1240 ? <DayTile key={i} x={x} y={490} n={45 - i} k={1} w={64} /> : null;
        })}
        <Scrap x={1420} y={460} w={380} h={380} fill={C.ink} seed="mach" rot={2}>
          <div style={{ width: 160, height: 110, background: C.paper, borderRadius: "0 0 80px 80px", marginTop: 120 }} />
        </Scrap>
        <Gear x={1330} y={300} r={60} frame={frame} />
        <Gear x={1500} y={290} r={44} frame={frame} dir={-1} fill={C.tomato} />
        {h1 !== undefined && <Ransom text="算法" x={1420} y={150} size={96} frame={frame} at={h1} seed="algo" />}
        {h0 !== undefined && <Ransom text="一个半月" x={740} y={330} size={84} frame={frame} at={h0} seed="month" />}
      </>
    );
  }
  if (li === 4) {
    const go = ramp(frame, h1 ?? line.start + 60, 30);
    return (
      <>
        <Scrap x={420} y={330} w={340} h={220} fill={C.cream} seed="eye" rot={-4}>
          <svg width={240} height={140} viewBox="-120 -70 240 140">
            <path d="M-110 0 Q0 -90 110 0 Q0 90 -110 0 Z" fill={C.paper} stroke={C.ink} strokeWidth={8} />
            <circle r={40} fill={C.brown} />
            <circle r={18} fill={C.ink} />
          </svg>
        </Scrap>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <path d="M560 330 C 820 180, 1000 560, 1380 380" stroke={C.tomato} strokeWidth={10} strokeDasharray="26 18" fill="none" pathLength={1} strokeDashoffset={0} opacity={ramp(frame, h0 ?? line.start, 10)} />
          <polygon points="1380,380 1340,350 1350,400" fill={C.tomato} opacity={ramp(frame, h0 ?? line.start, 10)} />
        </svg>
        <Scrap x={1520} y={370} w={300} h={300} fill={C.mustard} seed="sun" opacity={go}>
          <div style={{ fontFamily: '"Noto Serif SC"', fontWeight: 900, fontSize: 70, color: C.ink }}>人生</div>
        </Scrap>
        <Person x={760 + 520 * go} y={700} s={0.7} frame={frame} id="p4" look={1} />
      </>
    );
  }
  const pull = ramp(frame, h0 ?? line.start + 10, 10);
  const tall = ramp(frame, h1 ?? line.start + 80, 12);
  return (
    <>
      <Scrap x={960} y={360} w={520} h={520} fill={C.mustard} seed="sun6" opacity={tall} rot={4} />
      <Person x={960} y={690} s={1 + 0.1 * tall} frame={frame} id="p6" arm={0.5 * (1 - tall)} look={0} />
      <Phone x={1120 + 500 * pull} y={360 - 120 * pull} frame={frame} s={0.8} />
      {h1 !== undefined && <Ransom text="夺回人生" x={960} y={150} size={96} frame={frame} at={h1} seed="win" />}
    </>
  );
};

const EndCard: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const k = ramp(frame, at, 8);
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <PaperBg />
      <Scrap x={960} y={470} w={1100} h={520} fill={C.kraft} seed="card" rot={-1.5}>
        <div style={{ textAlign: "center" }}>
          <div style={{ marginBottom: 40 }}>{[..."背光观察室"].map((ch, i) => <Clip key={i} ch={ch} i={i} seed="endcard" size={110} k={ramp(frame, at + 4 + i * 3, 4) > 0 ? (frame - at - 4 - i * 3 < 5 ? 1.6 - 0.6 * ramp(frame, at + 4 + i * 3, 5) : 1) : 0} />)}</div>
          <div style={{ display: "inline-block", padding: "12px 40px", background: "rgba(235,215,160,0.9)", transform: "rotate(-2deg)", fontFamily: '"Noto Serif SC"', fontWeight: 900, fontSize: 52, color: C.ink, letterSpacing: 8, opacity: ramp(frame, at + 24, 6) }}>观察人性 · 理解自己</div>
        </div>
      </Scrap>
      <Tape x={470} y={230} w={140} rot={-30} />
      <Tape x={1450} y={710} w={140} rot={-24} />
    </AbsoluteFill>
  );
};

export const PaperSample: React.FC = () => {
  const frame = useCurrentFrame();
  const tl = paperTL;
  const li = Math.max(0, lineAt(tl, frame));
  const line = tl.lines[li];
  const next = tl.lines[li + 1]?.start ?? tl.endAt;
  // a paper swap at each cut: the new scene slides in with a little turn
  const inK = li === 0 ? ramp(frame, 0, 10) : ramp(frame, line.start, 6);
  return (
    <AbsoluteFill>
      <Audio src={staticFile("music/sample-paper.wav")} />
      <PaperBg />
      {frame < tl.endAt && (
        <AbsoluteFill style={{ transform: `translateX(${(1 - inK) * 120}px) rotate(${(1 - inK) * 2}deg)`, opacity: Math.min(1, inK * 1.5) * (frame < next ? 1 : 0) }}>
          <Scene li={li} frame={frame} line={line} />
        </AbsoluteFill>
      )}
      {frame < tl.endAt && frame >= line.start && <Caption line={line} frame={frame} li={li} />}
      {frame >= tl.endAt && <EndCard frame={frame} at={tl.endAt} />}
    </AbsoluteFill>
  );
};
