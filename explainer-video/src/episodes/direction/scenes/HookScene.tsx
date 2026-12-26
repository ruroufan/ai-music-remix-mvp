import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { FocusBox } from "../../../channels/backlit/parts";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, GhostWord, Spotlight, Stick } from "../../desire/contract";
import { BASE, Beacon, Roads, SpeedLines, Treadmill, WARM, onRoad } from "../road";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });

// Black. He runs flat out on a treadmill — speed lines streaming past, the
// belt a blur — going nowhere; behind him 忙 slams in again and again, on
// every other beat. Then, far off, a road to a light, and someone small on
// it, walking slowly: 很远.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1] = cues;
  const hits = keyHits(lines, cues, duration);
  const far = ramp(frame, c1, 12);
  const pump = Math.sin(frame / 2.4);
  const walker = onRoad(0.7 + 0.08 * interpolate(frame, [c1, duration], [0, 1], clamp));
  const busy = frame >= BEAT ? (frame - BEAT) % (2 * BEAT) : -1;
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="忙" t={busy} size={520} y={420} rgb="255, 120, 100" opacity={1 - 0.6 * far} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.08]} focus={{ x: 1000, y: 520 }} hits={[BEAT, ...hits]}>
        <Floor />
        <Spotlight x={BASE.x} k={0.5} width={760} />
        <SpeedLines frame={frame} k={1 - 0.5 * far} />
        {far > 0 && (
          <div style={{ opacity: far }}>
            <Roads straight={0.6} loop={0} warm={0.4} />
            <Beacon k={0.6} frame={frame} r={110} />
            <Stick x={walker.x} floor={walker.floor} s={walker.s} stride={frame / 7} run={0.3} ink="255, 220, 160" rgb={WARM} glow={0.8} />
          </div>
        )}
        <Treadmill x={BASE.x} floor={BASE.y} s={1.2} frame={frame} speed={1} />
        <Stick x={BASE.x - 20} floor={BASE.y - 10} s={1.25} stride={frame / 2.2} run={1} look={-0.1} handL={{ x: -20 - 30 * pump, y: 70 }} handR={{ x: 20 + 30 * pump, y: 70 }} ink="232, 236, 242" glow={0.4} />
        <FocusBox x={walker.x} y={walker.floor - 90 * walker.s} w={120} h={160} progress={hits[1] !== undefined ? ramp(frame, hits[1], 8) : 0} label="很远" color={`rgb(${WARM})`} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={WARM} opacity={0.12} />
      <Sfx name="whoosh" at={0} volume={0.3} />
      {Array.from({ length: Math.floor(duration / (2 * BEAT)) }, (_, i) => <Sfx key={i} name="stamp" at={BEAT + i * 2 * BEAT} volume={0.16} />)}
      <Sfx name="glint" at={c1} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
