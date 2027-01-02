import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick } from "../../desire/contract";
import { EMBER, Fireball, ICE, PauseButton, Tag } from "../fire";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FL = 820, S = 1.15, X = 760;
const HEAD = FL - 309 * S;
const BTN = { x: 880, y: 590 };

// The fire is still there (稳定的人不是没有情绪). He reaches out and presses
// a big pause button: the fire stops dead in mid-air, glassy, and a count
// runs 3 · 2 · 1 on the beats — behind it, 停三秒. Then he ties a tag on
// it: 被冒犯. Saying its name, the fire drops to half its size and warms
// back to an ember.
export const ConceptScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, , c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const press = hits[0] ?? c1 + BEAT;
  const named = hits[1] ?? cues[4] + BEAT;
  const half = hits[2] ?? cues[6] + BEAT;
  const reach = ramp(frame, press - 10, 10);
  const pushed = frame >= press ? Math.exp(-(frame - press) / 6) : 0;
  const freeze = ramp(frame, press, 6) * (1 - ramp(frame, half, 12));
  const r = 80 - 26 * ramp(frame, half, 14);
  const fy = HEAD - 60 - 80 * 0.9;
  const fx = X + 20;
  const count = frame >= press ? Math.floor((frame - press) / BEAT) : -1;
  const tagK = ramp(frame, c3 + BEAT, 8);
  const handR = reach > 0 && frame < c3 ? { x: 104 * reach + 20 * (1 - reach), y: 64 * reach + 120 * (1 - reach) } : frame >= c3 && frame < named + 2 * BEAT ? { x: 70, y: -110 } : undefined;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 900, y: 440 }} hits={[press, ...hits]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.9} warm={0.8 * (1 - freeze)} width={600} floor={FL} />
        {/* pedestal + button */}
        <div style={{ position: "absolute", left: BTN.x - 14, top: BTN.y + 40, width: 28, height: FL - BTN.y - 40, background: "rgba(120,130,150,0.5)" }} />
        <PauseButton x={BTN.x} y={BTN.y} r={52} press={pushed} glow={freeze} />
        {freeze > 0 && <div style={{ position: "absolute", inset: 0, background: `rgba(${ICE},${0.05 * freeze})` }} />}
        <Fireball x={fx} y={fy} r={r} frame={frame} freeze={freeze} seed="c" smoke={1 - 0.6 * freeze} />
        {count >= 0 && count < 3 && (
          <div style={{ position: "absolute", left: fx + 170, top: fy - 70, fontFamily: fonts.mono, fontSize: 120, fontWeight: 700, color: `rgb(${ICE})`, opacity: 1 - ((frame - press) % BEAT) / BEAT / 1.4, textShadow: `0 0 30px rgba(${ICE},0.8)` }}>{3 - count}</div>
        )}
        {tagK > 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <line x1={fx + r * 0.7} y1={fy + r * 0.5} x2={fx + 230} y2={fy + 140} stroke={`rgba(236,230,214,${0.7 * tagK})`} strokeWidth={2} />
          </svg>
        )}
        <Tag x={fx + 260} y={fy + 160} text={frame >= named ? "被冒犯" : "　？　"} k={tagK} rgb={frame >= named ? EMBER : "236, 230, 214"} size={46} />
        <Stick x={X} floor={FL} s={S} handR={handR} look={0.3} gaze={0.6} ink="236, 232, 226" rgb={freeze > 0.5 ? ICE : EMBER} glow={0.4} smile={ramp(frame, half, 14) * 0.5} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={freeze > 0.5 ? ICE : EMBER} opacity={0.14} />
      <Sfx name="shutter" at={press} volume={0.45} />
      {[1, 2].map((i) => <Sfx key={i} name="step" at={press + i * BEAT} volume={0.2} />)}
      <Sfx name="stamp" at={named} volume={0.35} />
      <Sfx name="glint" at={half} volume={0.4} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
