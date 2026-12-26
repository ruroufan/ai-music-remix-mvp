import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Halo } from "../../../channels/backlit/parts";
import { fonts, palette } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { BallotBox, FLOOR, GOLD, Slip } from "../vote";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FACTS = ["JAMES CLEAR", "詹姆斯·克利尔", "《原子习惯》作者", "“EVERY ACTION IS A VOTE …”"];
const VOTES = ["早起", "读书", "运动", "早起", "读书", "运动"];
const BOX = { x: 1160, y: FLOOR - 300 };

// James Clear: short hair, clean-shaven, a crew-neck
const Portrait: React.FC = () => (
  <svg width={300} height={360} viewBox="0 0 250 300" style={{ position: "absolute", left: 470, top: 200, overflow: "visible" }}>
    <rect x={0} y={0} width={250} height={300} rx={12} fill="rgba(14,20,28,0.9)" stroke={`rgba(${palette.halo},0.55)`} strokeWidth={2} />
    <g fill="#030405" stroke={`rgba(${palette.halo},0.85)`} strokeWidth={1.8}>
      <path d="M30 300 Q40 230 100 220 Q125 236 150 220 Q210 230 220 300 Z" />
      <path d="M86 90 Q88 48 125 46 Q162 48 164 90 L164 132 Q160 170 125 174 Q90 170 86 132 Z" />
      <path d="M84 92 Q84 40 125 38 Q166 40 166 92 Q150 62 125 64 Q100 62 84 92 Z" fill="rgba(232,238,242,0.55)" />
    </g>
  </svg>
);

// 0 · the dossier: James Clear, the author of Atomic Habits.
// 1 · two cards in a row: ① 行为 → ② 身份 — on the key they swap: 身份 first.
// 2 · a ballot box; he drops his votes in on the beats — 早起 · 读书 · 运动 —
//     and the box fills: 投给 · 想成为的那种人.
export const ClearScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const file = useRamp(0, 10);
  const swap = hits[0] !== undefined ? ramp(frame, hits[0], 10) : 0;
  const dropAt = VOTES.map((_, i) => c2 + Math.round((1 + i * 1.5) * BEAT));
  // which vote is in his hand right now, and how far it has fallen
  const cur = dropAt.findIndex((at) => frame < at + 12);
  const k = cur < 0 ? VOTES.length : cur;
  const tIn = k < VOTES.length ? frame - dropAt[k] : 99;
  const arm = tIn < 0 ? Math.min(1, (tIn + 18) / 10) : Math.max(0, 1 - tIn / 6);
  const pose = { x: 820, s: 1.35, look: 0.1, handR: { x: 26 + 150 * Math.max(0, arm), y: 128 - 150 * Math.max(0, arm) } };
  const hand = stickPose(pose).arms[1].hand;
  const votes = dropAt.filter((at) => frame >= at + 6).length;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} hits={[c1, ...hits, ...dropAt.map((a) => a + 6)]}>
        {frame < c1 + 10 && (
          <div style={{ position: "absolute", inset: 0, opacity: file * (1 - ramp(frame, c1, 10)) }}>
            <Halo x={620} y={380} r={360} intensity={0.5} />
            <Portrait />
            {FACTS.map((f, i) => {
              const p = interpolate(frame, [(i + 1) * BEAT * 0.75, (i + 1) * BEAT * 0.75 + 8], [0, 1], clamp);
              const name = i === 1;
              return (
                <div key={f} style={{ position: "absolute", left: 860, top: [230, 276, 380, 440][i], opacity: p, transform: `translateX(${(1 - p) * 30}px)`, fontFamily: name ? undefined : fonts.mono, fontSize: name ? 72 : i === 3 ? 19 : 22, fontWeight: name ? 900 : 400, letterSpacing: name ? 8 : 4, color: i === 3 ? `rgb(${palette.halo})` : name ? palette.ink : palette.dim, padding: i === 3 ? "8px 16px" : 0, border: i === 3 ? `1px solid rgba(${palette.halo},0.6)` : undefined, whiteSpace: "nowrap" }}>
                  {f}
                </div>
              );
            })}
          </div>
        )}
        {frame >= c1 && frame < c2 + 10 && (
          <div style={{ position: "absolute", inset: 0, opacity: ramp(frame, c1, 10) * (1 - ramp(frame, c2, 10)) }}>
            <Spotlight k={0.6} width={1000} />
            {["行为", "身份"].map((w, i) => {
              const slot = i === 0 ? swap : 1 - swap; // 0 = first place, 1 = second
              const x = 640 + 640 * slot;
              const lift = Math.sin(swap * Math.PI) * (i ? -120 : 120);
              const first = slot < 0.5;
              return (
                <div key={w} style={{ position: "absolute", left: x - 180, top: 300 + lift, width: 360, height: 240, borderRadius: 16, border: `3px solid ${first && swap > 0.5 ? `rgb(${GOLD})` : "rgba(232,238,242,0.4)"}`, background: "rgba(14,18,24,0.9)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: first && swap > 0.5 ? `0 0 60px rgba(${GOLD},0.5)` : undefined }}>
                  <div style={{ fontFamily: fonts.mono, fontSize: 30, color: palette.dim }}>{first ? "先" : "再"}</div>
                  <div style={{ fontSize: 96, fontWeight: 900, color: first && swap > 0.5 ? `rgb(${GOLD})` : palette.ink }}>{w}</div>
                </div>
              );
            })}
            <div style={{ position: "absolute", left: 900, top: 390, fontSize: 70, color: palette.dim }}>→</div>
          </div>
        )}
        {frame >= c2 && (
          <div style={{ position: "absolute", inset: 0, opacity: ramp(frame, c2, 10) }}>
            <Floor />
            <Spotlight x={1000} k={0.8} width={760} warm={votes / VOTES.length} />
            <div style={{ position: "absolute", left: BOX.x - 220, width: 440, top: BOX.y - 90, textAlign: "center", fontSize: 30, fontWeight: 800, color: `rgb(${GOLD})`, opacity: ramp(frame, c2 + 4 * BEAT, 10) }}>投给 · 想成为的那种人</div>
            <BallotBox x={BOX.x} y={BOX.y} votes={votes} glow={0.4 + 0.1 * votes} />
            <Stick {...pose} glow={0.5 + 0.06 * votes} rgb={GOLD} />
            {k < VOTES.length && tIn < 12 && (() => {
              const fall = Math.max(0, tIn);
              const fx = hand.x + (BOX.x - hand.x) * Math.min(1, fall / 6);
              const fy = hand.y + (BOX.y - 10 - hand.y) * Math.min(1, fall / 6);
              return <Slip x={fx} y={fy} text={VOTES[k]} rot={-10 + fall * 3} s={0.8} opacity={1 - Math.max(0, fall - 6) / 6} />;
            })()}
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.2} />
      <Sfx name="whoosh" at={0} volume={0.3} />
      {FACTS.map((_, i) => (
        <Sfx key={i} name="shutter" at={Math.round((i + 1) * BEAT * 0.75)} volume={0.14} />
      ))}
      <Sfx name="whoosh" at={c1} volume={0.3} />
      {hits[0] !== undefined && <Sfx name="whoosh" at={hits[0]} volume={0.4} />}
      {dropAt.map((at) => (
        <Sfx key={at} name="step" at={at + 6} volume={0.35} />
      ))}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
