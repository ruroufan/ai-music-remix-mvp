import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { useEpisode } from "../../../EpisodeContext";
import { Bokeh, Cam } from "../../glass/immersive";
import { Floor } from "../../desire/contract";
import { GOLD, RED, WARM } from "../cards";
import { Card } from "../cards";
import { Spotlight, Stick } from "../../desire/contract";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 三 件 就 够 slams on the beat; under it, in a small circle of light, three
// small cards pop up over his head one by one; a thin red rule under the word.
export const TitleScene: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { brand } = useEpisode();
  const hit = 2 * BEAT;
  const t = frame - hit;
  const slam = t >= 0 ? Math.exp(-t / 5) : 0;
  const inK = interpolate(frame, [0, hit], [0, 1], clamp);
  return (
    <ObsFrame duration={duration}>
      <Cam frame={frame} duration={duration} push={[1.06, 1]} hits={[hit]}>
        <Floor opacity={0.6} />
        <Spotlight x={960} k={inK * (0.6 + 0.3 * slam)} width={360} warm={0.5} floor={860} />
        {[0, 1, 2].map((i) => <Card key={i} x={840 + i * 120} y={548} s={0.55} text={["身体", "赚钱", "家人"][i]} k={ramp3(frame, hit + i * 4)} glow={0.8} rot={(i - 1) * 6} />)}
        <Stick x={960} floor={860} s={0.8} look={-0.3} ink="255, 230, 196" rgb={WARM} glow={0.4 * inK} opacity={inK} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: fonts.mono, fontSize: 28, letterSpacing: 14, color: `rgb(${GOLD})`, opacity: inK }}>{brand.series} · {brand.topicLatin}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 220, textAlign: "center", fontSize: 230, fontWeight: 900, lineHeight: 1, letterSpacing: 60, paddingLeft: 60, color: "rgb(255,242,222)", opacity: Math.min(1, inK * 1.5), transform: `scale(${t < 0 ? 1.25 - 0.25 * inK : 1 + 0.12 * slam})`, textShadow: `0 0 ${40 + 80 * slam}px rgba(${WARM},0.7)` }}>{brand.topic}</div>
        <div style={{ position: "absolute", left: 960 - 180 * Math.min(1, Math.max(0, t) / 6), top: 478, width: 360 * Math.min(1, Math.max(0, t) / 6), height: 6, background: `rgb(${RED})`, boxShadow: `0 0 20px rgba(${RED},0.8)` }} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={WARM} opacity={0.25} />
      <Sfx name="rise" at={0} volume={0.25} />
      <Sfx name="boom" at={hit} volume={0.6} />
      <Sfx name="glint" at={hit + 2} volume={0.3} />
    </ObsFrame>
  );
};

const ramp3 = (frame: number, at: number) => interpolate(frame, [at, at + 6], [0, 1], clamp);
