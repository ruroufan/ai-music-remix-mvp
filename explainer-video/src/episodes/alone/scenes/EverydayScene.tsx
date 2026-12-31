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
import { BigClock } from "../../leverage/lever";
import { Bubble, FaceGlow, Phone } from "../../attention/screen";
import { HOLD, phoneAt } from "../../attention/hold";
import { Bowl, Chair } from "../../body/coin";
import { Bed, DIM, DinnerTable, Phones, SCREENC, StreetLamp } from "../quiet";

const FL = 840;

// The quiet, broken again and again. A dinner table — a bowl, and a video
// playing on his phone; a street under a lamp — he walks with earphones on;
// a bed — one more chat before sleep. Each comes in on its line, a clock on
// the wall ticking through the hours, the screen's cold light always on his
// face. 只要安静下来: everything goes still and dark… and his hand finds the
// phone. On 只剩下自己的那一刻 the screen goes black and there is only him.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3, , c5] = cues;
  const hits = keyHits(lines, cues, duration);
  const hit = hits[0] ?? c5 + BEAT;
  const v = (a: number, b: number) => ramp(frame, a, 6) * (1 - ramp(frame, b, 6));
  const eat = v(c0, c1), walk = v(c1, c2), bed = v(c2, c3);
  const quiet = ramp(frame, c3, 10);
  const grab = ramp(frame, c3 + 2 * BEAT, 8);
  const black = ramp(frame, hit, 4);
  const shake = pulse(frame, hit, 6) * 10;
  // the walk: across the street
  const wx = interpolate(frame, [c1, c2], [700, 1140], clamp);
  const solo = { x: 960, floor: FL, s: 1.15 };
  const ph = phoneAt(solo.x, FL, solo.s);
  const clockT = interpolate(frame, [0, c3], [0, 3], clamp) + interpolate(frame, [c3, duration], [0, 0.4], clamp);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["一个人"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 520 }} hits={[c0, c1, c2, hit]}>
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${Math.sin(frame) * shake}px)` }}>
          <Floor y={FL} />
          <BigClock x={960} y={200} r={70} t={clockT} opacity={0.8 * (1 - 0.6 * black)} />
          <Spotlight x={960} k={0.55 - 0.25 * quiet * (1 - grab)} width={420} floor={FL} />
          {/* 吃饭要刷视频 */}
          {eat > 0 && (
            <div style={{ position: "absolute", inset: 0, opacity: eat }}>
              <DinnerTable x={1180} floor={FL} />
              <Bowl x={1130} y={FL - 236} frame={frame} s={0.8} />
              <Phone x={1260} y={FL - 300} w={64} rot={-8} scroll={frame * 4} glow={1} />
              <Chair x={850} floor={FL} seat={stickPose({ x: 860, floor: FL, s: 1.1, sit: 1 }).hip.y + 14} />
              <FaceGlow x={900} y={FL - 330} k={0.8} />
              <Stick x={860} floor={FL} s={1.1} sit={1} look={0.5} handR={{ x: 70, y: 40 }} ink="226, 230, 238" rgb={SCREENC} glow={0.3} />
            </div>
          )}
          {/* 走路要戴耳机 */}
          {walk > 0 && (
            <div style={{ position: "absolute", inset: 0, opacity: walk }}>
              <StreetLamp x={560} floor={FL} />
              <StreetLamp x={1420} floor={FL} on={0.7} />
              <Stick x={wx} floor={FL} s={1.1} stride={frame * 0.25} look={0.2} handL={HOLD.l} handR={HOLD.r} ink="226, 230, 238" rgb={SCREENC} glow={0.3} />
              {(() => { const p = phoneAt(wx, FL, 1.1); return <><FaceGlow x={p.head.x} y={p.head.y + 20} k={0.8} /><Phone x={p.x} y={p.y} w={40} glow={1} scroll={frame * 4} /><Phones x={p.head.x} y={p.head.y - 6} r={26} /></>; })()}
            </div>
          )}
          {/* 睡前还要聊几句 */}
          {bed > 0 && (
            <div style={{ position: "absolute", inset: 0, opacity: bed }}>
              <Bed x={960} floor={FL} />
              <Stick x={900} floor={FL - 150} s={0.95} sit={1} look={0.3} handL={HOLD.l} handR={HOLD.r} ink="226, 230, 238" rgb={SCREENC} glow={0.3} />
              {(() => { const p = phoneAt(900, FL - 150, 0.95, 1); return <><FaceGlow x={p.head.x} y={p.head.y + 20} k={0.9} /><Phone x={p.x} y={p.y} w={36} glow={1} /></>; })()}
              <Bubble x={1220} y={420} text="还没睡？" k={ramp(frame, c2 + BEAT, 4)} />
              <Bubble x={1300} y={520} text="再聊五分钟" k={ramp(frame, c2 + 2 * BEAT, 4)} />
            </div>
          )}
          {/* quiet, then the hand finds the phone */}
          {quiet > 0 && (
            <div style={{ position: "absolute", inset: 0, opacity: quiet }}>
              <FaceGlow x={ph.head.x} y={ph.head.y + 20} k={grab * (1 - black)} />
              <Stick x={solo.x} floor={FL} s={solo.s} look={0.25 * grab} gaze={0.3 * (1 - grab) * Math.sin(frame / 12)} handL={grab > 0.5 ? HOLD.l : undefined} handR={grab > 0.5 ? HOLD.r : undefined} ink="226, 230, 238" rgb={grab > 0.5 && black < 1 ? SCREENC : DIM} glow={0.3} />
              {grab > 0 && <Phone x={ph.x} y={ph.y} w={42} glow={1 - black} dark={black} scroll={frame * 5} opacity={grab} />}
            </div>
          )}
        </div>
      </Cam>
      <Bokeh frame={frame} n={6} rgb={SCREENC} opacity={0.12 * (1 - black)} />
      {[c0, c1, c2].map((c) => <Sfx key={c} name="whoosh" at={c} volume={0.25} />)}
      <Sfx name="glint" at={c3 + 2 * BEAT} volume={0.3} />
      <Sfx name="boom" at={hit} volume={0.4} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
