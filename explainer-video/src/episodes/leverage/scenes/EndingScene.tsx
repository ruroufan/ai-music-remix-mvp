import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { EndCard } from "../../../channels/backlit/EndCard";
import { Halo } from "../../../channels/backlit/parts";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, Spotlight, Stick } from "../../desire/contract";
import { GOLD, Lever, leverEnds } from "../lever";
import { SEESAW, TILT } from "./TurnScene";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// The lever still tipped up; he walks up the plank and stands on the high
// end, in a warm light, looking out into the distance. Then the channel
// card: 背光观察室 / 观察人性 · 理解自己.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, , c2] = cues;
  const e = leverEnds(SEESAW.x, FLOOR, SEESAW.len, TILT);
  // he walks from the low end, over the pivot, up to the high end — the
  // plank stays tipped (his end is still the heavy one in spirit)
  const u = interpolate(frame, [0, 4 * BEAT], [0.12, 0.88], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const x = e.left.x + (e.right.x - e.left.x) * u, floor = e.left.y + (e.right.y - e.left.y) * u + 4;
  const walking = frame < 4 * BEAT;
  const card = useRamp(c2, 12);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1.04, 1]} focus={{ x: 1100, y: 460 }} hits={[...keyHits(lines, cues, duration)]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.9 * card }}>
          <Floor />
          <Spotlight x={x} k={0.9} warm={1} width={700} />
          <Halo x={1700} y={260} r={420} intensity={0.35} rgb={GOLD} />
          <Lever x={SEESAW.x} floor={FLOOR} len={SEESAW.len} tilt={TILT} rgb={GOLD} glow={0.9} />
          <Stick x={x} floor={floor} s={1.2} stride={walking ? frame / 6 : 0} run={walking ? 0.3 : 0} look={walking ? 0 : 0.35} gaze={walking ? 0.5 : 1} smile={0.8} ink="255, 222, 168" rgb={GOLD} glow={0.9} handR={walking ? undefined : { x: 50, y: -60 }} />
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.35 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c2 + BEAT} tagline="观察人性 · 理解自己" />}
      {Array.from({ length: 4 }, (_, i) => <Sfx key={i} name="step" at={i * BEAT} volume={0.14} />)}
      <Sfx name="glint" at={4 * BEAT} volume={0.3} />
      <Sfx name="boom" at={c2} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[2]} />
    </ObsFrame>
  );
};
