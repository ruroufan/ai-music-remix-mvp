import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Box, DIM, FaceGlow, GOLD, Phone, SCREEN, Tentacle, Toggle, WARM, Window } from "../screen";
import { HOLD, phoneAt } from "../hold";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const X = 960, FL = 820, S = 1.2;
const SX = 130, SY = 420, SW = 200; // the big screen, half off the left edge
const BX = 1600; // the box
const ROWS = ["消息", "通知", "推送", "我"];

// The 土 way out, one beat at a time. On 关掉通知 a big switch flips off and
// the first tentacle goes slack. On 另一个房间 the phone arcs out of his hands
// into a box, the lid shuts, the second lets go. On 不看屏幕 a window comes
// up with dawn in it and the one on his eyes falls away. On 有效 the screen
// goes dark and the spotlight turns warm. Then he straightens, looks up at the
// light — and on 排回第一位 a list reorders itself: 我 to the top.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const works = hits[0] ?? cues[4] + BEAT;
  const first = hits[1] ?? cues[6] + BEAT;
  const off = ramp(frame, cues[1] + BEAT, 6);
  const toss = ramp(frame, cues[2] + 4, 18);
  const lid = ramp(frame, cues[2] + 24, 8);
  const dawn = ramp(frame, cues[3], 50);
  const dark = ramp(frame, works, 10);
  const warm = ramp(frame, works, 30);
  const tall = ramp(frame, cues[5], 40);
  const holding = toss === 0;
  const hl = holding ? HOLD.l : { x: -30, y: 90 }, hr = holding ? HOLD.r : { x: 40 + 40 * (1 - toss), y: 90 - 80 * (1 - toss) };
  const sit = 0.18 * (1 - tall);
  const look = -0.7 + 1.0 * Math.max(dawn * 0.6, tall);
  const pose = stickPose({ x: X, floor: FL, s: S, sit, handL: hl, handR: hr, look });
  const ph = phoneAt(X, FL, S, sit);
  const px = ph.x + (BX - ph.x) * toss, py = ph.y + (FL - 90 - ph.y) * toss - 260 * Math.sin(Math.PI * toss);
  const EDGE = SX + SW / 2;
  const slip = (at: number) => ramp(frame, at, 20);
  const hit1 = frame >= first ? Math.exp(-(frame - first) / 6) : 0;
  const reorder = ramp(frame, first, 12);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[undefined, "第一位"]} />
      <Cam frame={frame} duration={duration} push={[1.04, 1]} focus={{ x: 960, y: 480 }} hits={[cues[1] + BEAT, cues[2] + 24, ...hits]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.9} warm={warm} width={600} floor={FL} />
        <Window x={1400} y={330} dawn={dawn} k={ramp(frame, cues[3] - 4, 10)} />
        <Phone x={SX} y={SY} w={SW} glow={1.2} scroll={frame * 6 * (1 - dark)} dark={dark} />
        <Toggle x={720} y={230} off={off} k={ramp(frame, cues[1], 6) * (1 - ramp(frame, cues[3], 10))} />
        <Box x={BX} floor={FL} lid={lid} k={ramp(frame, cues[2], 8)} />
        <Tentacle a={{ x: EDGE, y: SY + 40 }} b={pose.arms[0].hand} k={1} slack={slip(cues[1] + BEAT)} frame={frame} seed="wl" />
        <Tentacle a={{ x: EDGE, y: SY + 110 }} b={pose.arms[1].hand} k={1} slack={slip(cues[2] + 4)} frame={frame} seed="wr" />
        <Tentacle a={{ x: EDGE, y: SY - 120 }} b={{ x: pose.head.x - 10, y: pose.head.y }} k={1} slack={slip(cues[3])} frame={frame} seed="eye" width={20} />
        {/* the list: 我 back to first */}
        <div style={{ position: "absolute", left: 470, top: 360, width: 260, opacity: ramp(frame, cues[5], 10), padding: "18px 24px", borderRadius: 16, background: "rgba(16,18,24,0.85)", border: `2px solid rgba(${DIM},0.6)` }}>
          {ROWS.map((r, i) => {
            const me = r === "我";
            const slot = me ? 3 - 3 * reorder : i + reorder;
            return (
              <div key={r} style={{ position: "absolute", left: 24, right: 24, top: 18 + slot * 58, height: 50, display: "flex", alignItems: "center", gap: 16, fontSize: 34, fontWeight: 900, color: me ? `rgb(${GOLD})` : `rgba(${DIM},0.9)`, textShadow: me ? `0 0 ${12 + 30 * hit1}px rgba(${GOLD},0.9)` : undefined, transform: me ? `scale(${1 + 0.25 * hit1})` : undefined, transformOrigin: "0 50%" }}>
                <span style={{ fontSize: 26, opacity: 0.8 }}>{Math.round(slot) + 1}.</span>{r}
              </div>
            );
          })}
          <div style={{ height: 4 * 58 }} />
        </div>
        <FaceGlow x={pose.head.x + 10} y={pose.head.y + 20} k={holding ? 0.8 : 0} />
        <FaceGlow x={pose.head.x + 20} y={pose.head.y} r={220} k={warm} rgb={WARM} />
        <Stick x={X} floor={FL} s={S} sit={sit} look={look} gaze={0.5 * dawn} handL={hl} handR={hr} smile={tall * 0.6} ink={warm > 0.5 ? "255, 230, 196" : "232, 236, 242"} rgb={warm > 0.5 ? GOLD : SCREEN} glow={0.4 + 0.3 * warm} />
        {lid < 1 && <Phone x={px} y={py} w={40} rot={-12 + 300 * toss} scroll={frame * 3} />}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={warm > 0.5 ? GOLD : SCREEN} opacity={0.15 + 0.1 * warm} />
      <Sfx name="shutter" at={cues[1] + BEAT} volume={0.4} />
      <Sfx name="whoosh" at={cues[2] + 4} volume={0.35} />
      <Sfx name="stamp" at={cues[2] + 24} volume={0.35} />
      <Sfx name="rise" at={cues[3]} volume={0.25} />
      <Sfx name="boom" at={works} volume={0.45} />
      <Sfx name="glint" at={first} volume={0.5} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
