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
import { DIM, GOLD, Notebook, Page, WARM } from "../calendar";

const X = 520, FL = 840, S = 1.2;
const NX = 1260, NY = 470;

// Ten minutes. On 不等于年数 ten calendar pages fan out beside him — ten
// years; on 不等于学会 they slide together into one single page: the same
// year, ten times. On 十分钟 (behind: 十分钟) the pages give way to a glowing
// notebook opening, and its three lines light one by one with the copy —
// 写下来 · 看清楚 · 只改一个动作. On 不是从零开始 a gold step rises under
// his feet and lifts him up a level.
export const ConceptScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const same = hits[0] ?? cues[1] + BEAT;
  const ten = hits[1] ?? cues[2] + 2 * BEAT;
  const slams = [BEAT, ten].filter((h) => frame >= h);
  const t = slams.length ? frame - slams[slams.length - 1] : -1;
  const fan = ramp(frame, cues[0], 16);
  const merge = ramp(frame, same, 8);
  const pagesOut = ramp(frame, ten - 6, 8);
  const book = ramp(frame, ten, 10);
  const rows = ["写下来", "看清楚", "只改一个动作"].map((text, i) => ({ text, k: ramp(frame, cues[3 + i] + BEAT / 2, 8) }));
  const step = ramp(frame, cues[6] + BEAT, 10);
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="十分钟" t={t} size={320} y={430} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["学会", ""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 480 }} hits={[same, ten, ...rows.map((_, i) => cues[3 + i] + BEAT / 2), cues[6] + BEAT]}>
        <Floor y={FL} />
        {/* ten years of pages, then one */}
        {pagesOut < 1 && Array.from({ length: 10 }, (_, i) => {
          const spread = (i - 4.5) * 92 * fan * (1 - merge);
          return <Page key={i} x={NX + spread} y={NY + Math.abs(i - 4.5) * 6 * (1 - merge)} w={130} day={merge > 0.5 ? "1" : `${i + 1}`} sub="年" k={fan * (1 - pagesOut)} rot={(i - 4.5) * 3 * (1 - merge)} red={merge > 0.5 ? 1 : 0} />;
        })}
        <div style={{ position: "absolute", left: NX - 420, top: NY - 330, width: 840, height: 660, borderRadius: "50%", background: `radial-gradient(rgba(${GOLD},${0.25 * book}), rgba(${GOLD},0) 65%)` }} />
        <Notebook x={NX} y={NY} w={700} k={book} s={0.85 + 0.15 * book} glow={0.6 + pulse(frame, ten, 8)} lines={rows} />
        {/* the step */}
        <div style={{ position: "absolute", left: X - 110, top: FL - 46 * step, width: 220, height: 46 * step, background: `linear-gradient(rgba(${GOLD},0.95), rgba(${WARM},0.5))`, borderRadius: "6px 6px 0 0", boxShadow: `0 0 30px rgba(${GOLD},${0.6 * step})` }} />
        <Spotlight x={X} k={0.8} warm={0.3 + 0.5 * book} width={460} floor={FL} />
        <Stick x={X} floor={FL - 46 * step} s={S} look={0.25} gaze={0.8} ink={book > 0.5 ? "255, 236, 210" : "232, 236, 242"} rgb={book > 0.5 ? GOLD : DIM} glow={0.35 + 0.3 * book} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.15} />
      <Sfx name="whoosh" at={cues[0]} volume={0.25} />
      <Sfx name="stamp" at={same} volume={0.45} />
      <Sfx name="boom" at={ten} volume={0.45} />
      {rows.map((_, i) => <Sfx key={i} name="glint" at={cues[3 + i] + BEAT / 2} volume={0.3} />)}
      <Sfx name="rise" at={cues[6]} volume={0.25} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
