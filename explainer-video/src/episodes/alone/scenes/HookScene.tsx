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
import { Bubble, FaceGlow, Phone } from "../../attention/screen";
import { Chair } from "../../body/coin";
import { DIM, Phones, SCREENC } from "../quiet";

const X = 960, FL = 840, S = 1.2, SIT = 1;

// Black. He sits alone on a chair under the spotlight — and round him, in
// turn, a phone lights up, a pair of earphones, chat bubbles; each one throws
// its cold light on his face. Behind: 独处. On 安安静静地待过了 they all blink
// on at once — and then go out, and it is very quiet.
export const HookScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const hit = hits[0] ?? cues[1] + BEAT;
  const slams = [BEAT, ...hits].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const out = ramp(frame, hit + BEAT, 14);
  const blink = pulse(frame, hit, 8);
  const turn = (i: number) => {
    const at = BEAT / 2 + i * (BEAT * 0.75);
    return Math.max(ramp(frame, at, 4) * (1 - ramp(frame, at + BEAT, 8)) * 0.85, blink) * (1 - out);
  };
  const k = [0, 1, 2, 3, 4].map(turn);
  const face = Math.max(...k);
  const head = stickPose({ x: X, floor: FL, s: S, sit: SIT, look: -0.2 }).head;
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="独处" t={t} size={340} y={430} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 480 }} hits={[BEAT, hit]}>
        <Floor y={FL} />
        <Spotlight x={X} k={ramp(frame, 0, 8) * 0.75} width={440} floor={FL} />
        <Chair x={X - 10} floor={FL} seat={stickPose({ x: X, floor: FL, s: S, sit: SIT }).hip.y + 14} />
        <FaceGlow x={head.x + 10} y={head.y + 20} k={face} />
        <Stick x={X} floor={FL} s={S} sit={SIT} look={-0.2 + 0.3 * out} gaze={0.3 * Math.sin(frame / 30)} ink="226, 230, 238" rgb={face > 0.3 ? SCREENC : DIM} glow={0.3} />
        <Phone x={620} y={480} w={70} rot={-10} scroll={frame * 3} opacity={k[0]} glow={k[0]} />
        <Phones x={1320} y={440} r={60} k={k[1]} />
        {k[2] > 0 && <Bubble x={560} y={270} text="在吗？" k={k[2]} />}
        {k[3] > 0 && <Bubble x={1380} y={250} text="哈哈哈哈" k={k[3]} />}
        {k[4] > 0 && <Bubble x={1440} y={640} text="睡了吗" k={k[4]} />}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={SCREENC} opacity={0.1 * (1 - out)} />
      {k.map((_, i) => <Sfx key={i} name="glint" at={BEAT / 2 + i * (BEAT * 0.75)} volume={0.15} />)}
      <Sfx name="boom" at={BEAT} volume={0.25} />
      <Sfx name="stamp" at={hit} volume={0.35} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
