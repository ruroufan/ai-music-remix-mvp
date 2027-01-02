import React from "react";
import { useCurrentFrame, interpolate, random } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, GhostWord, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const pulse = (frame: number, at: number, tau = 5) => (frame >= at ? Math.exp(-(frame - at) / tau) : 0);
void random; void stickPose; void FLOOR; void GhostWord; void pulse; void Spotlight; void ramp; void Stick; void Floor; void interpolate;
import { Bubble } from "../../attention/screen";
import { Sprout } from "../../enfp/field";
import { Page } from "../../review/calendar";
import { DIM, GOLD, Roots, Soil, WARM, WaterCan } from "../growth";

const X = 820, FL = 720, S = 1.1;
const THINGS = ["健身", "读书", "做账号", "存钱"];

// A crowd round him and his seedling, cheering and chattering — 健身 读书
// 做账号 存钱 on cards over their heads. Under the ground, unseen, the roots
// spread; on 长根 they flash gold. 没人看的时候: the crowd drifts off, and
// he is alone in the spotlight, doing the same thing over and over — tip the
// watering can, straighten, tip it again — while a calendar page flips on the
// wall, day after day. 走得很远: a shockwave, and the count is in the hundreds.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, , c3, c4, c5] = cues;
  const hits = keyHits(lines, cues, duration);
  const h1 = hits[0] ?? c3, h2 = hits[1] ?? duration - 2 * BEAT;
  const leave = ramp(frame, c3, 24);
  const root = pulse(frame, h1, 16);
  const pour = frame >= c3 ? (Math.sin(((frame - c3) / (2 * BEAT)) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5) : 0;
  const days = frame >= c4 ? Math.floor((frame - c4) / 3) + 1 : 0;
  const day = Math.floor(days * (1 + 4 * ramp(frame, h2, 20)) + 300 * ramp(frame, h2, 20));
  const flip = frame >= c4 ? ((frame - c4) % 3) / 3 : 0;
  const crowd = [-420, -300, -180, 200, 330, 460];
  void c5;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["长根", "很远"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 520 }} hits={hits}>
        <Soil y={FL} depth={150} k={ramp(frame, c1, 10)} />
        <Floor y={FL} />
        <Spotlight x={X + 60} k={0.55 + 0.25 * leave} warm={0.3 * leave} width={420} floor={FL} />
        <Roots x={X + 130} y={FL} g={interpolate(frame, [c1, duration], [0.3, 1], clamp)} depth={130} glow={root} />
        <Sprout x={X + 130} y={FL} g={1} size={1.6 + 0.4 * leave} />
        {leave < 1 && crowd.map((d, i) => (
          <React.Fragment key={i}>
            <Stick x={X + d + Math.sign(d) * 900 * leave} floor={FL} s={0.95} stride={leave > 0 ? frame * 0.3 : 0} look={leave > 0 ? Math.sign(d) * 0.5 : -Math.sign(d) * 0.4} handR={leave === 0 && i % 2 ? { x: 30, y: -80 + 10 * Math.sin(frame / 4 + i) } : undefined} ink="200, 204, 214" rgb={WARM} glow={0.25} opacity={1 - leave} />
            {i < 4 && <div style={{ position: "absolute", left: X + d - 70, top: FL - 380 - (i % 2) * 40, width: 140, textAlign: "center", fontSize: 34, fontWeight: 900, color: `rgba(${GOLD},${0.9 * ramp(frame, c0 + i * 4, 5) * (1 - leave)})` }}>{THINGS[i]}</div>}
          </React.Fragment>
        ))}
        {leave < 1 && <Bubble x={1500} y={240} text="好厉害！" k={ramp(frame, c0 + 20, 5) * (1 - leave)} s={0.9} />}
        {(() => {
          const hand = { x: 50 + 10 * pour, y: 50 - 20 * pour };
          const p = stickPose({ x: X, floor: FL, s: S, look: 0.3, handR: hand });
          return (
            <>
              <Stick x={X} floor={FL} s={S} look={0.3} gaze={0.4} handR={hand} ink="236, 232, 222" rgb={GOLD} glow={0.4 + 0.2 * leave} />
              <WaterCan x={p.arms[1].hand.x + 20} y={p.arms[1].hand.y} pour={pour} frame={frame} s={0.7} />
            </>
          );
        })()}
        {days > 0 && (
          <>
            <Page x={1500} y={330} w={170} day={`${day}`} sub="第 · 天" k={ramp(frame, c4, 6)} glow={0.4 + pulse(frame, h2, 12)} flip={flip < 0.5 ? Math.sin(flip * 2 * Math.PI) * 0.5 : 0} />
          </>
        )}
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.2 * (1 - leave) + 0.08} />
      <Sfx name="whoosh" at={c3} volume={0.25} />
      {days > 0 && Array.from({ length: 6 }, (_, i) => <Sfx key={i} name="shutter" at={c4 + i * BEAT} volume={0.08} />)}
      {hits.map((h) => <Sfx key={h} name="boom" at={h} volume={0.4} />)}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
void DIM;
