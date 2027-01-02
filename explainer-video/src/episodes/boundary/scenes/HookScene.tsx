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
import { ASK, Ask, Hand, Week } from "../ring";

const X = 960, FL = 840, S = 1.2;
// the arms reaching in at him from the dark: from (x0, y0) to a point by him
const ARMS = [
  { x0: -40, y0: 260, x1: X - 120, y1: 520 },
  { x0: -40, y0: 720, x1: X - 110, y1: 660 },
  { x0: 1960, y0: 300, x1: X + 120, y1: 500 },
  { x0: 1960, y0: 760, x1: X + 110, y1: 650 },
  { x0: 300, y0: -40, x1: X - 60, y1: 400 },
  { x0: 1640, y0: -40, x1: X + 60, y1: 410 },
];
const ASKS = [
  { text: "在吗？", x: 520, y: 380 },
  { text: "帮个忙", x: 1420, y: 330 },
  { text: "就这一次", x: 470, y: 600 },
  { text: "周末有空吗", x: 1450, y: 590 },
];

// Black. Under the spotlight he stands while arms reach in at him from every
// side of the dark and chat bubbles crowd round him; up top a week grid fills
// box by box in red — other people's. Behind: 边界感. On 想拒绝却答应了
// everything lunges in a step closer.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const lunge = hits.reduce((a, h) => a + ramp(frame, h, 6), 0);
  const kick = hits.reduce((a, h) => a + pulse(frame, h, 5), 0);
  const cells = Array.from({ length: 14 }, (_, i) => ({ k: ramp(frame, 6 + i * (BEAT / 2), 5) }));
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="边界感" t={t} size={300} y={430} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.08]} focus={{ x: 960, y: 520 }} hits={[BEAT, ...hits]}>
        <Floor y={FL} />
        <Week x={960} y={150} cells={cells} cw={70} ch={44} s={1} k={ramp(frame, 0, 10)} />
        <Spotlight x={X} k={ramp(frame, 0, 6) * 0.85} width={480} floor={FL} />
        {ARMS.map((a, i) => <Hand key={i} {...a} k={Math.min(1, ramp(frame, i * (BEAT / 2), 16) * (0.78 + 0.18 * lunge)) + 0.03 * kick} w={13} />)}
        <Stick x={X} floor={FL + 4 * kick} s={S} sit={0.08 * lunge} look={-0.15 - 0.2 * lunge} gaze={0.4 * Math.sin(frame / 14)} ink="232, 236, 242" rgb={ASK} glow={0.35} />
        {ASKS.map((b, i) => {
          const at = BEAT + i * BEAT;
          const k = ramp(frame, at, 6);
          const pull = 0.12 * lunge;
          return <Ask key={b.text} text={b.text} x={b.x + (X - b.x) * pull} y={b.y + (480 - b.y) * pull} k={k} s={(0.6 + 0.4 * k) * (1 + 0.15 * pulse(frame, at, 4))} />;
        })}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={ASK} opacity={0.15} />
      <Sfx name="boom" at={BEAT} volume={0.35} />
      {ASKS.map((_, i) => <Sfx key={i} name="glint" at={BEAT + i * BEAT} volume={0.18} />)}
      {hits.map((h) => <Sfx key={h} name="stamp" at={h} volume={0.45} />)}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
