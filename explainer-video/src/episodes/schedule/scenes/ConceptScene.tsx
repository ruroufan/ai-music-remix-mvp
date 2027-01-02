import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick } from "../../desire/contract";
import { Calendar, DIM, GOLD, PAPER, type Cell } from "../calendar";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { HALF_BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
export const DAY = { x: 420, y: 150, cw: 180, ch: 130, cols: 6, rows: 4 };

// A day planner of twenty-four squares. Sleep greys in the first seven;
// 工作 stamps itself into ten more on the half-beats, then 别人 takes the
// next six. The last square — the twenty-fourth — is all that's left, and
// in it, tiny, him. On 剩多少，算多少 his square flickers and dims.
export const ConceptScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2, c3, c4, c5] = cues;
  const hits = keyHits(lines, cues, duration);
  const cells: Cell[] = Array.from({ length: 24 }, (_, i) => {
    if (i < 7) return { text: "睡觉", k: ramp(frame, c1 + i * 3, 5), rgb: DIM };
    if (i < 17) return { text: "工作", k: ramp(frame, c2 + (i - 7) * (HALF_BEAT / 2), 4), rgb: PAPER };
    if (i < 23) return { text: "别人", k: ramp(frame, c3 + (i - 17) * (HALF_BEAT / 2), 4), rgb: "200, 225, 255" };
    const lit = ramp(frame, hits[2] ?? c4, 6);
    const dim = frame >= c5 ? 0.35 + 0.25 * Math.abs(Math.sin(frame / 3)) * Math.exp(-(frame - c5) / 30) : 1;
    return { k: lit, rgb: GOLD, glow: lit * dim, me: lit * dim };
  });
  const flash = hits[0] !== undefined && frame >= hits[0] ? Math.exp(-(frame - hits[0]) / 8) : 0;
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 420 }} hits={[c2, c3, ...hits]}>
        <Floor y={800} opacity={0.6} />
        <Spotlight x={1640} k={0.6} width={420} floor={800} />
        <div style={{ position: "absolute", inset: 0, filter: flash > 0 ? `drop-shadow(0 0 ${40 * flash}px rgba(${GOLD},0.8))` : undefined }}>
          <Calendar {...DAY} cells={cells} frame={frame} fontSize={34} hours opacity={ramp(frame, 0, 10)} />
        </div>
        <Stick x={1680} floor={800} s={0.9} look={0.3} gaze={-1} ink="232, 236, 242" glow={0.3} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={GOLD} opacity={0.12} />
      {Array.from({ length: 10 }, (_, i) => <Sfx key={`w${i}`} name="stamp" at={c2 + i * (HALF_BEAT / 2)} volume={0.12} />)}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={`o${i}`} name="stamp" at={c3 + i * (HALF_BEAT / 2)} volume={0.12} />)}
      {hits[2] !== undefined && <Sfx name="glint" at={hits[2]} volume={0.4} />}
      <Sfx name="glitch" at={c5} volume={0.2} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
