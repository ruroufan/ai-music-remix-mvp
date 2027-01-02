import React from "react";
import { random } from "remotion";

// 《注意力》's picture: the dark theatre and stick figures of 《欲望》 /
// 《课题分离》 — a phone whose cold light holds him; the day leaving him in
// small glowing chips of time; a calendar that won't stop flipping; forty-
// five days of gold blocks fed into a screen; feeds that grow into tentacles
// round his wrists and eyes; and the土 way out: a switch, a box, a window.

export const SCREEN = "140, 196, 255"; // the phone's cold light
export const GOLD = "255, 204, 120";
export const DIM = "130, 136, 148";
export const WARM = "255, 178, 104";
export const RED = "235, 88, 80";

const FEED = ["255, 120, 150", "120, 200, 255", "255, 210, 120", "170, 140, 255", "120, 230, 190"];

// a phone, centred on (x, y); the screen scrolls a feed when `scroll` is set
export const Phone: React.FC<{ x: number; y: number; w?: number; rot?: number; glow?: number; scroll?: number; opacity?: number; dark?: number; children?: React.ReactNode }> = ({ x, y, w = 60, rot = 0, glow = 1, scroll = 0, opacity = 1, dark = 0, children }) => {
  const h = w * 1.9;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg)`, opacity, borderRadius: w * 0.16, background: "rgb(16,18,24)", border: `${Math.max(2, w * 0.04)}px solid rgba(70,76,90,0.9)`, boxShadow: glow * (1 - dark) > 0 ? `0 0 ${w * 0.9 * glow * (1 - dark)}px rgba(${SCREEN},${0.75 * glow * (1 - dark)})` : undefined, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: w * 0.05, borderRadius: w * 0.1, background: `rgba(${SCREEN},${0.85 * (1 - dark)})`, overflow: "hidden" }}>
        {scroll !== 0 && dark < 1 &&
          Array.from({ length: 7 }, (_, i) => {
            const rowH = h * 0.2;
            const yy = ((((i * rowH - scroll) % (rowH * 7)) + rowH * 7) % (rowH * 7)) - rowH;
            return <div key={i} style={{ position: "absolute", left: "8%", width: "84%", top: yy, height: rowH * 0.78, borderRadius: w * 0.05, background: `rgba(${FEED[i % FEED.length]},0.9)` }} />;
          })}
        {children}
      </div>
    </div>
  );
};

// the phone's light on his face: a soft cold pool
export const FaceGlow: React.FC<{ x: number; y: number; r?: number; k?: number; rgb?: string }> = ({ x, y, r = 160, k = 1, rgb = SCREEN }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: `radial-gradient(rgba(${rgb},${0.38 * k}), rgba(${rgb},0) 70%)` }} />
);

// a chip of time leaving him: a small glowing tile with a label
export const Chip: React.FC<{ x: number; y: number; label: string; k?: number; s?: number; rot?: number; rgb?: string }> = ({ x, y, label, k = 1, s = 1, rot = 0, rgb = GOLD }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: k, padding: "4px 12px", borderRadius: 8, background: `rgba(${rgb},0.9)`, color: "rgb(30,26,20)", fontSize: 26, fontWeight: 900, whiteSpace: "nowrap", boxShadow: `0 0 18px rgba(${rgb},0.8)` }}>{label}</div>
);

// a ringing alarm clock
export const Alarm: React.FC<{ x: number; y: number; ring: number; k?: number }> = ({ x, y, ring, k = 1 }) => {
  const shake = ring > 0 ? Math.sin(ring * 2.2) * 8 * Math.min(1, ring / 4) : 0;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: k }}>
      <g transform={`translate(${x} ${y}) rotate(${shake})`} stroke="rgba(230,232,240,0.9)" strokeWidth={6} fill="rgba(20,22,30,0.95)" strokeLinecap="round">
        <circle cx={-52} cy={-70} r={22} />
        <circle cx={52} cy={-70} r={22} />
        <circle r={78} />
        <line x1={0} y1={0} x2={0} y2={-48} />
        <line x1={0} y1={0} x2={34} y2={12} />
        <line x1={-46} y1={70} x2={-60} y2={96} />
        <line x1={46} y1={70} x2={60} y2={96} />
      </g>
      {ring > 0 &&
        [0, 1].map((i) => (
          <path key={i} d={`M ${x - 110 - i * 24} ${y - 90} q -18 30 0 60 M ${x + 110 + i * 24} ${y - 90} q 18 30 0 60`} stroke={`rgba(${GOLD},${0.8 - i * 0.3})`} strokeWidth={5} fill="none" strokeLinecap="round" opacity={(Math.sin(ring * 0.9 + i) + 1) / 2} />
        ))}
    </svg>
  );
};

// a chat bubble
export const Bubble: React.FC<{ x: number; y: number; text: string; k?: number; s?: number }> = ({ x, y, text, k = 1, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, opacity: k, padding: "14px 26px", borderRadius: 26, background: "rgba(120,200,140,0.95)", color: "rgb(20,30,24)", fontSize: 34, fontWeight: 900, whiteSpace: "nowrap", boxShadow: "0 0 24px rgba(120,200,140,0.6)" }}>
    {text}
    <div style={{ position: "absolute", left: 26, bottom: -14, width: 0, height: 0, borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: "18px solid rgba(120,200,140,0.95)" }} />
  </div>
);

// a crescent moon
export const Moon: React.FC<{ x: number; y: number; r?: number; k?: number }> = ({ x, y, r = 70, k = 1 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", boxShadow: `inset ${-r * 0.45}px ${-r * 0.1}px 0 0 rgb(240,226,190)`, filter: `drop-shadow(0 0 ${r * 0.4}px rgba(240,226,190,0.6))`, opacity: k, transform: "rotate(-20deg)" }} />
);

// a big readout: 屏幕使用时间 / 3 小时 12 分 etc.
export const Readout: React.FC<{ x: number; y: number; title: string; value: string; k?: number; s?: number; rgb?: string }> = ({ x, y, title, value, k = 1, s = 1, rgb = SCREEN }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, opacity: k, padding: "18px 34px", borderRadius: 18, background: "rgba(14,18,28,0.92)", border: `3px solid rgba(${rgb},0.9)`, boxShadow: `0 0 40px rgba(${rgb},0.5)`, textAlign: "center", whiteSpace: "nowrap" }}>
    <div style={{ fontSize: 28, color: `rgba(${rgb},0.95)`, letterSpacing: 6 }}>{title}</div>
    <div style={{ fontSize: 66, fontWeight: 900, color: "rgb(240,244,250)", letterSpacing: 4, marginTop: 4 }}>{value}</div>
  </div>
);

// a gold day-block (one day of attention)
export const DayBlock: React.FC<{ x: number; y: number; size?: number; k?: number; rot?: number; glow?: number }> = ({ x, y, size = 44, k = 1, rot = 0, glow = 0.6 }) =>
  k <= 0 ? null : (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `rotate(${rot}deg) scale(${Math.min(1, k * 1.3)})`, opacity: Math.min(1, k * 2), borderRadius: size * 0.14, background: `linear-gradient(135deg, rgba(255,230,170,0.98), rgba(${GOLD},0.9))`, boxShadow: `0 0 ${size * 0.6 * glow}px rgba(${GOLD},${0.9 * glow})` }} />
  );

// a tear-off desk calendar showing `day`; `flip` (0–1) is the page lifting off
export const Calendar: React.FC<{ x: number; y: number; day: number; flip: number; k?: number }> = ({ x, y, day, flip, k = 1 }) => (
  <div style={{ position: "absolute", left: x - 130, top: y - 150, width: 260, height: 300, opacity: k, perspective: 800 }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 14, background: "rgba(236,232,222,0.96)", boxShadow: "0 0 30px rgba(236,232,222,0.25)" }}>
      <div style={{ height: 64, borderRadius: "14px 14px 0 0", background: `rgb(${RED})`, color: "white", fontSize: 30, fontWeight: 900, textAlign: "center", lineHeight: "64px", letterSpacing: 6 }}>DAY</div>
      <div style={{ textAlign: "center", fontSize: 150, fontWeight: 900, color: "rgb(30,30,36)", lineHeight: "220px" }}>{day + 1}</div>
    </div>
    {flip > 0 && flip < 1 && (
      <div style={{ position: "absolute", left: 0, right: 0, top: 64, height: 236, borderRadius: "0 0 14px 14px", background: "rgba(236,232,222,0.96)", transformOrigin: "50% 0", transform: `rotateX(${flip * 170}deg)`, opacity: 1 - flip * 0.6, textAlign: "center", fontSize: 150, fontWeight: 900, color: "rgb(30,30,36)", lineHeight: "220px", backfaceVisibility: "hidden" }}>{day}</div>
    )}
  </div>
);

// a feed grown into a tentacle, from the screen `a` to `b`; `k` is how far it
// has reached (0–1), `slack` loosens and shrinks it at the end
export const Tentacle: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; k: number; frame: number; seed: string; width?: number; label?: string; labelK?: number; labelAt?: number; slack?: number; rgb?: string }> = ({ a, b, k, frame, seed, width = 16, label, labelK = 0, labelAt = 0.55, slack = 0, rgb = SCREEN }) => {
  if (k <= 0) return null;
  const n = 24;
  const ph = random(seed) * 6;
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * k * (1 - slack * 0.6);
    const wave = Math.sin(u * 9 + frame / 7 + ph) * (40 + 60 * slack) * Math.sin(Math.PI * Math.min(1, u)) ;
    const sag = slack * 160 * Math.sin(Math.PI * u);
    pts.push([a.x + dx * u + nx * wave, a.y + dy * u + ny * wave + sag]);
  }
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const tip = pts[pts.length - 1];
  const mid = pts[Math.floor(n * labelAt)];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 1 - slack * 0.8, filter: `drop-shadow(0 0 10px rgba(${rgb},0.7))` }}>
        <path d={d} stroke={`rgba(${rgb},0.55)`} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} stroke={`rgba(235,245,255,0.75)`} strokeWidth={width * 0.3} fill="none" strokeLinecap="round" strokeDasharray={`${width * 1.2} ${width * 1.6}`} strokeDashoffset={-frame * 4} />
        {k >= 1 && slack < 0.5 && <circle cx={tip[0]} cy={tip[1]} r={width * 0.9} fill="none" stroke={`rgba(${rgb},0.9)`} strokeWidth={5} />}
      </svg>
      {label && labelK > 0 && (
        <div style={{ position: "absolute", left: mid[0], top: mid[1] - 46, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * labelK})`, opacity: labelK * (1 - slack), padding: "4px 16px", borderRadius: 10, background: `rgba(${rgb},0.92)`, color: "rgb(14,20,32)", fontSize: 30, fontWeight: 900, whiteSpace: "nowrap", boxShadow: `0 0 18px rgba(${rgb},0.7)` }}>{label}</div>
      )}
    </>
  );
};

// a big on/off switch: 通知
export const Toggle: React.FC<{ x: number; y: number; off: number; k?: number; label?: string }> = ({ x, y, off, k = 1, label = "通知" }) => {
  const on = 1 - off;
  const rgb = on > 0.5 ? SCREEN : DIM;
  return (
    <div style={{ position: "absolute", left: x - 170, top: y - 60, width: 340, opacity: k, display: "flex", alignItems: "center", gap: 26 }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: "rgb(236,240,246)", letterSpacing: 6 }}>{label}</div>
      <div style={{ position: "relative", width: 180, height: 96, borderRadius: 48, background: `rgba(${rgb},${0.35 + 0.55 * on})`, boxShadow: on > 0.5 ? `0 0 30px rgba(${SCREEN},0.7)` : undefined, border: "3px solid rgba(220,226,236,0.6)" }}>
        <div style={{ position: "absolute", top: 8, left: 8 + 84 * on, width: 74, height: 74, borderRadius: 37, background: "rgb(240,244,250)" }} />
      </div>
    </div>
  );
};

// a lidded box on the floor (the other room)
export const Box: React.FC<{ x: number; floor: number; lid: number; k?: number; label?: string }> = ({ x, floor, lid, k = 1, label = "另一个房间" }) => (
  <div style={{ position: "absolute", left: x - 120, top: floor - 140, width: 240, height: 140, opacity: k }}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(rgb(92,72,54), rgb(66,50,38))", border: "3px solid rgba(180,150,110,0.7)", borderRadius: 6 }} />
    <div style={{ position: "absolute", left: -10, right: -10, top: -18, height: 22, background: "rgb(110,86,64)", border: "3px solid rgba(180,150,110,0.7)", borderRadius: 6, transformOrigin: "0% 100%", transform: `rotate(${-80 * (1 - lid)}deg)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center", fontSize: 26, color: "rgba(200,190,170,0.9)", letterSpacing: 4, whiteSpace: "nowrap" }}>{label}</div>
  </div>
);

// a window with dawn coming up behind it
export const Window: React.FC<{ x: number; y: number; w?: number; h?: number; dawn: number; k?: number }> = ({ x, y, w = 360, h = 300, dawn, k = 1 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: k, borderRadius: 8, border: "8px solid rgba(70,64,60,0.95)", overflow: "hidden", boxShadow: `0 0 ${120 * dawn}px rgba(${WARM},${0.6 * dawn})` }}>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(rgb(${Math.round(20 + 110 * dawn)},${Math.round(26 + 90 * dawn)},${Math.round(44 + 60 * dawn)}), rgb(${Math.round(30 + 225 * dawn)},${Math.round(30 + 160 * dawn)},${Math.round(50 + 60 * dawn)}))` }} />
    <div style={{ position: "absolute", left: w / 2 - 50, top: h - 60 * dawn - 10, width: 100, height: 100, borderRadius: "50%", background: "rgb(255,226,160)", boxShadow: "0 0 60px rgba(255,210,140,0.9)", opacity: dawn }} />
    <div style={{ position: "absolute", left: w / 2 - 4, top: 0, bottom: 0, width: 8, background: "rgba(70,64,60,0.95)" }} />
    <div style={{ position: "absolute", top: h / 2 - 4, left: 0, right: 0, height: 8, background: "rgba(70,64,60,0.95)" }} />
  </div>
);
