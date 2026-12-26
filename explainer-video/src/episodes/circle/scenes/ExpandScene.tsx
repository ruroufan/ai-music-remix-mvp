import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Halo } from "../../../channels/backlit/parts";
import { fonts } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, Spotlight, Stick } from "../../desire/contract";
import { Bubble, CX, Cloud, GOLD, GREY, Ring, greyToGold } from "../ring";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const GRUMBLES = [{ t: "烦死了", x: 260, y: 470 }, { t: "没意思", x: 560, y: 420 }, { t: "凭什么", x: 380, y: 300 }];

// 0 · the ring, everyone nodding on the beat — him too, in time.
// 1-3 · split screen: on the left a grey cloud raining on grumbling
//     figures; on the right, figures running in the light. He stands in
//     the middle and sways, on the beats, from one side to the other — the
//     left pulls harder on line 1, the right on line 2; on line 3 he's
//     between them, half grey, half gold, and both sides point at him: 环境.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const split = ramp(frame, c1, 8);
  // sway: every two beats to the other side; biased by line
  const beatN = Math.floor((frame - c1) / (2 * BEAT));
  const phase = ((frame - c1) % (2 * BEAT)) / (2 * BEAT);
  const side = beatN % 2 === 0 ? -1 : 1;
  const bias = frame < c2 ? -0.5 : frame < c3 ? 0.5 : 0;
  const sway = frame < c1 ? 0 : (frame >= c3 ? 0.25 : 1) * side * ease(Math.min(1, phase * 3)) * 70 + bias * 120;
  const tint = frame < c2 ? 0.15 : frame < c3 ? 0.85 : 0.5;
  const env = ramp(frame, c3 + BEAT, 10);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: CX, y: 480 }} whips={[c1]} hits={[...hits]}>
        {split < 1 && (
          <div style={{ position: "absolute", inset: 0, opacity: 1 - split }}>
            <Floor />
            <Spotlight k={0.8} width={1100} />
            <Ring frame={frame} bob={1} middle={{ ink: greyToGold(0.3), rgb: GOLD, glow: 0.3 }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: fonts.mono, fontSize: 34, letterSpacing: 20, color: `rgb(${GREY})`, opacity: ramp(frame, c0 + 2 * BEAT, 8) }}>同 步 · SYNC</div>
          </div>
        )}
        {split > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: split }}>
            {/* left: grey */}
            <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: 1080, background: "linear-gradient(180deg, rgba(40,44,52,0.6), rgba(10,12,16,0.2))" }} />
            <Cloud x={420} y={200} frame={frame} s={1.3} opacity={frame < c2 ? 1 : 0.6} />
            {[240, 420, 600].map((x, i) => <Stick key={x} x={x} s={0.9} look={-0.7} ink="110, 116, 128" glow={0.1} handL={{ x: -10, y: 60 }} handR={{ x: 10, y: 60 }} />)}
            {GRUMBLES.map((g, i) => <Bubble key={g.t} x={g.x} y={g.y} text={g.t} size={28} k={ramp(frame, c1 + 4 + i * 8, 6) * (frame < c2 ? 1 : 0.4)} />)}
            {/* right: bright */}
            <div style={{ position: "absolute", left: 960, top: 0, width: 960, height: 1080, background: `linear-gradient(180deg, rgba(${GOLD},0.16), rgba(${GOLD},0.03))` }} />
            <Halo x={1500} y={300} r={420} intensity={0.6} rgb={GOLD} />
            {[1320, 1520, 1720].map((x, i) => <Stick key={x} x={x + ((frame * 2 + i * 60) % 120) - 60} s={0.9} stride={frame / 4 + i} run={1} handL={{ x: -50, y: 80 }} handR={{ x: 50, y: 80 }} ink="255, 214, 150" rgb={GOLD} glow={0.7} smile={0.6} />)}
            <div style={{ position: "absolute", left: 960, top: 0, width: 3, height: FLOOR, background: "rgba(232,238,242,0.2)" }} />
            {/* him, in the middle */}
            <Stick x={CX + sway} s={1.3} look={tint > 0.5 ? 0.2 : -0.4} smile={tint > 0.5 ? 0.5 : 0} ink={greyToGold(tint)} rgb={tint > 0.5 ? GOLD : GREY} glow={0.5} />
            {env > 0 && (
              <>
                <div style={{ position: "absolute", left: CX - 470, top: 520, fontSize: 70, color: `rgba(${GREY},${env})` }}>→</div>
                <div style={{ position: "absolute", left: CX + 390, top: 520, fontSize: 70, color: `rgba(${GOLD},${env})` }}>←</div>
                <div style={{ position: "absolute", left: 0, right: 0, top: 130, textAlign: "center", fontSize: 44, fontWeight: 900, letterSpacing: 24, color: "rgb(240,244,248)", opacity: env }}>环 境</div>
              </>
            )}
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.18} />
      {Array.from({ length: Math.ceil((c1 - c0) / BEAT) }, (_, i) => (
        <Sfx key={i} name="step" at={c0 + i * BEAT} volume={0.12} />
      ))}
      <Sfx name="whoosh" at={c1 - 3} volume={0.45} />
      {Array.from({ length: Math.ceil((c3 - c1) / (2 * BEAT)) }, (_, i) => (
        <Sfx key={`s${i}`} name="whoosh" at={c1 + i * 2 * BEAT} volume={0.18} />
      ))}
      <Sfx name="glint" at={c3 + BEAT} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
