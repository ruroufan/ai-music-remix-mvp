import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { EndCard } from "../../../channels/backlit/EndCard";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick } from "../../desire/contract";
import { Beacon, Clock, Roads, WARM, onRoad } from "../road";
import { TURN_END } from "./TurnScene";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// He keeps walking the straight road, the clock beside him, smaller and
// smaller, into the light on the horizon — which swells as he reaches it.
// Then the channel card: 背光观察室 / 观察人性 · 理解自己.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1] = cues;
  const p = interpolate(frame, [0, c1 + 2 * BEAT], [TURN_END, 0.97], clamp);
  const pos = onRoad(p);
  const light = interpolate(frame, [c1 - 2 * BEAT, c1 + 2 * BEAT], [0.9, 1.6], clamp);
  const card = useRamp(c1 + BEAT, 12);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 1150, y: 500 }} hits={[...keyHits(lines, cues, duration)]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.9 * card }}>
          <Floor />
          <Beacon k={Math.min(1, light)} frame={frame} r={160 * light} />
          <Roads straight={1} loop={1} warm={1} loopDim={1} />
          <Spotlight x={pos.x} k={0.6 * (1 - p)} warm={1} width={600 * (pos.s / 1.25)} floor={pos.floor} />
          <Stick {...pos} stride={frame / 7.5} run={0.3} look={0.1} ink="255, 216, 160" rgb={WARM} glow={0.9} opacity={1 - Math.max(0, (p - 0.85) / 0.12)} />
          <Clock x={pos.x + 110 * pos.s} y={pos.floor - 90 * pos.s + 6 * Math.sin(frame / 3.75)} r={40 * pos.s} frame={frame} opacity={1 - Math.max(0, (p - 0.8) / 0.15)} />
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={WARM} opacity={0.35 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c1 + 2 * BEAT} tagline="观察人性 · 理解自己" />}
      {Array.from({ length: Math.floor(c1 / BEAT) }, (_, i) => <Sfx key={i} name="step" at={i * BEAT} volume={0.1 * (1 - i / (c1 / BEAT))} />)}
      <Sfx name="rise" at={c1 - 2 * BEAT} volume={0.25} />
      <Sfx name="boom" at={c1 + BEAT} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[1]} />
    </ObsFrame>
  );
};
