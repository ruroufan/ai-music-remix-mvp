import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts, palette } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Alarm, Desk, FLOOR, GOLD, PHONE } from "../vote";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const TOP = 660; // the desk top
const X = 860; // where he sits

// He sits at a desk. 1 · 06:30 — the clock on the desk rings; his hand comes
// down on it. 2 · the book open in front of him; the phone lights up, he picks
// it up, and its light behind him throws his shadow long across the floor —
// the clock on the wall runs on to 02:14 — and the book closes by itself.
// 3 · the long shadow is lit: 旧的自己 — it's the shadow that's doing the new
// things.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const ring = frame >= c0 + 4 && frame < c0 + 2 * BEAT + 4;
  const slapT = frame - (c0 + 2 * BEAT + 4);
  const slap = slapT > -6 && slapT < 10 ? (slapT < 0 ? 1 + slapT / 6 : 1 - slapT / 10) : 0;
  const lit = frame >= c1 + BEAT ? 1 : 0;
  const pick = ramp(frame, c1 + BEAT + 4, 10);
  const book = 1 - ramp(frame, c1 + 5 * BEAT, 8);
  const night = interpolate(frame, [c1 + BEAT, c2], [0, 1], clamp);
  const mins = Math.round(22 * 60 + 30 + night * (3 * 60 + 44)) % (24 * 60);
  const clock = frame < c1 ? "06:30" : `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
  const handR = pick > 0 ? { x: 26 + (10 - 26) * pick, y: 128 + (40 - 128) * pick } : { x: 26 + 74 * slap, y: 128 - 40 * slap };
  const pose = { x: X, s: 1.35, sit: 1, look: lit ? -0.5 : -0.1, handR, handL: { x: -40, y: 110 } };
  const p = stickPose(pose);
  const ph = p.arms[1].hand;
  const old = hits[0] !== undefined ? ramp(frame, hits[0], 8) : 0;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 600 }} hits={[c0 + 2 * BEAT + 4, c1 + BEAT, ...hits]}>
        <Floor />
        <Spotlight x={X} k={lit ? 0.35 : 0.7} width={520} />
        <div style={{ position: "absolute", left: 120, top: 130, fontFamily: fonts.mono, color: palette.dim }}>
          <div style={{ fontSize: 22, letterSpacing: 8 }}>{frame < c1 ? "早上" : "深夜"}</div>
          <div style={{ fontSize: 64, letterSpacing: 4, color: palette.ink }}>{clock}</div>
        </div>
        {/* the shadow, thrown by the phone's light behind him, long across the floor to the right */}
        {lit > 0 && (
          <div style={{ position: "absolute", inset: 0, transformOrigin: `${X}px ${FLOOR}px`, transform: `translateX(${120 + 60 * night}px) scale(${1.2 + 0.2 * night}, ${1.5 + 0.4 * night})`, opacity: 0.6 + 0.4 * old, filter: "blur(3px)" }}>
            <Stick {...pose} ink={old > 0 ? "150, 110, 64" : "44, 50, 64"} glow={old * 0.35} rgb={GOLD} stool />
          </div>
        )}
        {old > 0 && <div style={{ position: "absolute", left: 1180, top: 200, fontSize: 48, fontWeight: 900, letterSpacing: 8, color: `rgb(${GOLD})`, opacity: old }}>旧的自己</div>}
        <Stick {...pose} stool glow={0.5} rgb={lit ? PHONE : "196, 214, 240"} />
        <Desk x={X + 160} top={TOP} book={book} lit={0} />
        {frame < c1 + 6 && <Alarm x={X + 220} y={TOP - 44} size={60} frame={frame} ring={ring ? 1 : 0} off={slapT >= 0 ? 1 : 0} />}
        {frame >= c1 && (
          <div style={{ position: "absolute", left: X + 300 + (ph.x - X - 300) * pick - 22, top: TOP - 40 + (ph.y - TOP + 40) * pick - 36, width: 44, height: 72, borderRadius: 8, border: "3px solid rgba(232,238,242,0.8)", background: lit ? `rgba(${PHONE},0.9)` : "#0a0c10", boxShadow: lit ? `0 0 60px rgba(${PHONE},0.9)` : undefined }} />
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={lit ? PHONE : GOLD} opacity={0.18} />
      <Sfx name="glitch" at={c0 + 4} volume={0.25} />
      <Sfx name="stamp" at={c0 + 2 * BEAT + 4} volume={0.45} />
      <Sfx name="glint" at={c1 + BEAT} volume={0.35} />
      <Sfx name="whoosh" at={c1 + 5 * BEAT} volume={0.3} />
      <Sfx name="shutter" at={c1 + 5 * BEAT + 6} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
