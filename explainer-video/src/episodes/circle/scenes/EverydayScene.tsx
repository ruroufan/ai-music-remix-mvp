import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight } from "../../desire/contract";
import { Bubble, CX, GOLD, GREY, Ring, SEATS, greyToGold, middleHead, seatHead } from "../ring";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });

// Twice he tries to get up — and twice the hands either side come up, gently,
// onto his shoulders, and sit him back down: 卷什么，躺平吧 · 你能坚持几天？
// The third time he doesn't try. His head drops; a small bubble of his own:
// 算了.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const tries = [c0, c1].map((c) => {
    const up = ramp(frame, c + BEAT, 8);
    const down = ramp(frame, c + 3 * BEAT, 10);
    const hands = ramp(frame, c + 2 * BEAT, 8) * (1 - ramp(frame, c + 5 * BEAT, 10));
    return { rise: up * (1 - down), hands };
  });
  const rise = Math.max(...tries.map((t) => t.rise));
  const reach = Math.max(...tries.map((t) => t.hands));
  const k = interpolate(frame, [0, c2 + 2 * BEAT], [0.6, 0.15], clamp);
  const gaveUp = frame >= c2 ? ramp(frame, c2, 12) : 0;
  const look = -0.2 - 0.7 * gaveUp + 0.4 * rise;
  const mh = middleHead({ sit: 1 - 0.6 * rise, look });
  const said = hits[0] !== undefined ? ramp(frame, hits[0], 6) : 0;
  const [l, r] = [seatHead(4), seatHead(3)];
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.07]} focus={{ x: CX, y: 420 }} hits={[c0 + 3 * BEAT, c1 + 3 * BEAT, ...hits]}>
        <Floor />
        <Spotlight k={0.8} width={1100} />
        <Ring frame={frame} reach={reach} middle={{ sit: 1 - 0.6 * rise, look, ink: greyToGold(k + 0.4 * rise), rgb: GOLD, glow: 0.3 + 0.4 * k }} />
        <Bubble x={l.x + 40} y={l.y - 40} text="卷什么，躺平吧" k={ramp(frame, c0 + 2 * BEAT, 6) * (1 - ramp(frame, c1, 6))} />
        <Bubble x={r.x - 40} y={r.y - 40} text="你能坚持几天？" tail="right" k={ramp(frame, c1 + 2 * BEAT, 6) * (1 - ramp(frame, c2, 6))} />
        <Bubble x={SEATS[3].x - 10} y={r.y - 140} text="哈哈哈" tail="right" size={26} k={ramp(frame, c1 + 3 * BEAT, 6) * (1 - ramp(frame, c2, 6))} />
        <Bubble x={mh.x + 60} y={mh.y - 50} text="算了" rgb={GOLD} size={40} k={said} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GREY} opacity={0.15} />
      {[c0, c1].map((c) => (
        <React.Fragment key={c}>
          <Sfx name="rise" at={c + BEAT} volume={0.18} />
          <Sfx name="shutter" at={c + 2 * BEAT} volume={0.25} />
          <Sfx name="stamp" at={c + 3 * BEAT} volume={0.35} />
        </React.Fragment>
      ))}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
