import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick, stickPose } from "../../desire/contract";
import { EMBER, Fireball, GOLD, Lantern, Note, SHADOW, Wheel } from "../fire";
import { SAME } from "./HookScene";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FL = 820, S = 1.1, X = 780;
const SH = { x: 1080, s: 1.5 };
const HEAD = FL - 309 * S;
const WORDS = [
  { text: SAME, x: 1500, y: 260, rot: 6 },
  { text: "你不行", x: 1560, y: 430, rot: -8 },
  { text: "随便你", x: 1440, y: 600, rot: 4 },
];

// Behind him, bigger, his emotion's shadow — and it has the wheel. Other
// people's words drift in (别人说什么); one of them comes to rest at his
// chest, and a timer runs on it: 住多久. Three beats — and it floats off.
// Then on 方向盘 he takes the wheel out of the shadow's hands: it lights
// gold, the shadow fades, and the fire over his head becomes a small lamp.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, , c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const dwell = hits[0] ?? cues[2] + BEAT;
  const take = hits[1] ?? cues[4] + BEAT;
  const grab = ramp(frame, take - 8, 12);
  const shadowK = 1 - ramp(frame, take, 24);
  // the shadow's wheel, swinging; then in his hands
  const shPose = stickPose({ x: SH.x, floor: FL, s: SH.s, handL: { x: -30, y: 40 }, handR: { x: 30, y: 40 } });
  const shWheel = { x: shPose.shoulder.x, y: shPose.shoulder.y + 40 * SH.s };
  const myHands = { x: 64, y: 34 };
  const me = stickPose({ x: X, floor: FL, s: S });
  const myWheel = { x: X + myHands.x * S, y: me.shoulder.y + myHands.y * S };
  const wx = shWheel.x + (myWheel.x - shWheel.x) * grab, wy = shWheel.y + (myWheel.y - shWheel.y) * grab;
  const swing = frame < take ? 40 * Math.sin(frame / (frame >= c3 ? 3 : 7)) : 0;
  // the words
  const drift = (i: number) => ramp(frame, c0 + i * 8, 14);
  const off = ramp(frame, c1, 14);
  const toChest = ramp(frame, c1, 20);
  const leave = ramp(frame, dwell + 3 * BEAT, 14);
  const chest = { x: X + 120, y: HEAD + 150 };
  const secs = frame >= dwell ? Math.min(3, Math.floor((frame - dwell) / BEAT) + 1) : 0;
  const lamp = ramp(frame, take + 4, 16);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 900, y: 440 }} hits={[c1, ...hits]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.9} warm={0.3 + 0.7 * lamp} width={560} floor={FL} />
        {/* the shadow */}
        <div style={{ position: "absolute", inset: 0, opacity: 0.55 * shadowK, filter: "blur(1.5px)" }}>
          <Stick x={SH.x} floor={FL} s={SH.s} handL={{ x: -30, y: 40 }} handR={{ x: 30, y: 40 }} look={-0.2} ink="70, 20, 24" rgb={SHADOW} glow={0.9} />
        </div>
        <Wheel x={wx} y={wy} r={52} rot={swing} rgb={grab > 0.5 ? GOLD : "190, 90, 90"} glow={grab} />
        {WORDS.map((w, i) => {
          if (i === 0) {
            const x = w.x + (chest.x - w.x) * toChest, y = w.y + (chest.y - w.y) * toChest;
            return <Note key={i} x={x + 500 * leave} y={y - 200 * leave} text={w.text} k={drift(0) * (1 - leave)} rot={w.rot * (1 - toChest)} s={1 - 0.3 * toChest} />;
          }
          return <Note key={i} x={w.x + 300 * off} y={w.y} text={w.text} k={drift(i) * (1 - off)} rot={w.rot} s={0.9} />;
        })}
        {secs > 0 && leave < 1 && <div style={{ position: "absolute", left: chest.x + 140, top: chest.y - 30, fontFamily: fonts.mono, fontSize: 48, color: `rgb(${EMBER})`, opacity: 1 - leave, textShadow: `0 0 20px rgba(${EMBER},0.7)` }}>{secs}s</div>}
        <Fireball x={X} y={HEAD - 100} r={50 * (1 - lamp)} frame={frame} seed="tu" />
        <Lantern x={X} y={HEAD - 150} s={1.3} frame={frame} k={lamp} />
        <Stick x={X} floor={FL} s={S} handL={grab > 0.3 ? { x: myHands.x - 14, y: myHands.y } : undefined} handR={grab > 0.3 ? { x: myHands.x + 14, y: myHands.y } : undefined} look={0.1} gaze={grab > 0.3 ? 0.6 : -0.3} smile={0.6 * lamp} ink="240, 232, 222" rgb={grab > 0.5 ? GOLD : EMBER} glow={0.35 + 0.4 * grab} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={grab > 0.5 ? GOLD : EMBER} opacity={0.14} />
      {WORDS.map((_, i) => <Sfx key={i} name="whoosh" at={c0 + i * 8} volume={0.15} />)}
      {[0, 1, 2].map((i) => <Sfx key={`t${i}`} name="step" at={dwell + i * BEAT} volume={0.2} />)}
      <Sfx name="stamp" at={take} volume={0.4} />
      <Sfx name="glint" at={take + 6} volume={0.4} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
