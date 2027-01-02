import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Blast, EMBER, FIRE, Fireball, Tag, PAPER } from "../fire";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FL = 820, S = 1.15;
const X0 = 900;
const HEAD = FL - 309 * S;
const INCOMING = [
  { label: "领导", from: { x: -100, y: 120 } },
  { label: "伴侣", from: { x: 2020, y: 200 } },
  { label: "加塞", from: { x: -100, y: 560 } },
];
const OLD = ["上次", "去年", "那一回", "你总是"];

// Three fires, one after another, slam into him: the boss's word, the
// partner's tone, the car cutting in. After the first, it keeps replaying
// (ghosts of it hitting him again and again); after the second, old
// grudges pop up around him; after the third he lunges off after it. Then
// 事都不大 — the three fires shrink to sparks circling him; and on 先替你做
// 了决定 his own fire swells and pulls his arms by strings, a puppeteer.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3, c4] = cues;
  const hits = keyHits(lines, cues, duration);
  const puppet = hits[0] ?? c4 + BEAT;
  const lands = [c0 + BEAT, c1 + BEAT, c2 + BEAT];
  const n = lands.filter((l) => frame >= l).length;
  const lunge = ramp(frame, lands[2], 20) * (1 - ramp(frame, c3, 14));
  const moving = (frame > lands[2] && frame < lands[2] + 20) || (frame > c3 && frame < c3 + 14);
  const x = X0 + 260 * lunge;
  const recoil = lands.reduce((a, l) => a + (frame >= l ? 30 * Math.exp(-(frame - l) / 6) : 0), 0);
  const big = ramp(frame, puppet, 10);
  const r = 34 + 12 * n + 50 * big;
  const fy = HEAD - 60 - r * 0.9;
  const jerk = big > 0 ? Math.sin(frame / 3.5) : 0;
  const handL = big > 0 ? { x: -60, y: -20 + 50 * jerk } : lunge > 0.5 ? { x: 70, y: 10 } : undefined;
  const handR = big > 0 ? { x: 60, y: -20 - 50 * jerk } : lunge > 0.5 ? { x: 90, y: -10 } : undefined;
  const pose = stickPose({ x: x - recoil, floor: FL, s: S, handL, handR });
  const small = ramp(frame, c3, 10);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["做了决定"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 480 }} hits={[...lands, ...hits]}>
        <Floor y={FL} />
        <Spotlight x={x} k={0.9} warm={0.3 + 0.7 * big} width={560} floor={FL} />
        {/* the three incoming fires */}
        {INCOMING.map((f, i) => {
          const at = cues[i];
          const u = interpolate(frame, [at + 4, lands[i]], [0, 1], { ...clamp, easing: (t) => t * t });
          if (frame < at + 4 || frame >= lands[i]) return null;
          const fx = f.from.x + (x - f.from.x) * u, fyy = f.from.y + (HEAD - f.from.y) * u;
          return (
            <React.Fragment key={f.label}>
              <Fireball x={fx} y={fyy} r={44} frame={frame} seed={`in${i}`} smoke={0.5} />
              <Tag x={fx} y={fyy - 90} text={f.label} k={1} rgb={PAPER} size={34} />
            </React.Fragment>
          );
        })}
        {lands.map((l, i) => <Blast key={l} x={x} y={HEAD} frame={frame} at={l} power={0.8} seed={`b${i}`} />)}
        {/* 回放: the boss's fire hits him again and again, a ghost */}
        {frame >= lands[0] + 6 && frame < c1 + 4 &&
          (() => {
            const u = ((frame - lands[0] - 6) % 22) / 22;
            return <div style={{ position: "absolute", inset: 0, opacity: 0.35 * (1 - u) }}><Fireball x={x - 300 + 300 * u} y={HEAD - 160 + 160 * u} r={36} frame={frame} seed="ghost" smoke={0} /></div>;
          })()}
        {/* 翻旧账: old grudges pop up */}
        {frame >= lands[1] + 4 && frame < c2 + 4 && OLD.map((o, i) => <Tag key={o} x={x + [-300, 280, -240, 320][i]} y={[300, 260, 520, 500][i]} text={o} k={ramp(frame, lands[1] + 4 + i * 6, 5)} rgb={FIRE} size={32} />)}
        {/* 事都不大: the three fires, tiny, circling him */}
        {small > 0 && frame < puppet + 20 &&
          INCOMING.map((f, i) => {
            const a = frame / 14 + (i * Math.PI * 2) / 3;
            return (
              <React.Fragment key={`s${i}`}>
                <Fireball x={x + Math.cos(a) * 260} y={HEAD + 40 + Math.sin(a) * 70} r={12} frame={frame} k={small * (1 - big)} seed={`s${i}`} smoke={0} />
                <div style={{ position: "absolute", left: x + Math.cos(a) * 260, top: HEAD + 40 + Math.sin(a) * 70 - 44, transform: "translateX(-50%)", fontSize: 24, fontWeight: 800, color: `rgba(${PAPER},${0.8 * small * (1 - big)})` }}>{f.label}</div>
              </React.Fragment>
            );
          })}
        {/* the strings */}
        {big > 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            {[pose.arms[0].hand, pose.arms[1].hand, pose.head].map((p, i) => <line key={i} x1={x - recoil + (i - 1) * 50} y1={fy + r * 0.6} x2={p.x} y2={p.y} stroke={`rgba(${EMBER},${0.8 * big})`} strokeWidth={2.5} />)}
          </svg>
        )}
        <Fireball x={x - recoil} y={fy} r={r} frame={frame} seed="me" smoke={1 + big} />
        <Stick x={x - recoil} floor={FL} s={S} stride={moving ? frame / 2.5 : 0} run={moving ? 0.8 : 0} look={big > 0 ? -0.3 : 0} handL={handL} handR={handR} ink="240, 226, 214" rgb={EMBER} glow={0.35 + 0.4 * big} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={EMBER} opacity={0.15} />
      {cues.slice(0, 3).map((c) => <Sfx key={c} name="whoosh" at={c + 4} volume={0.25} />)}
      {lands.map((l) => <Sfx key={l} name="boom" at={l} volume={0.4} />)}
      <Sfx name="glint" at={c3} volume={0.2} />
      <Sfx name="rise" at={c4} volume={0.25} />
      <Sfx name="stamp" at={puppet} volume={0.4} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
