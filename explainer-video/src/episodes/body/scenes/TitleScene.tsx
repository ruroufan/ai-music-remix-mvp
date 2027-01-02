import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { useEpisode } from "../../../EpisodeContext";
import { Bokeh, Cam } from "../../glass/immersive";
import { Floor, Stick } from "../../desire/contract";
import { BodyGlow, Coin, GOLD, RED, WARM } from "../coin";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 身 体 slams on the beat; below it a small figure whose chest coin and
// body glow light up with it; a thin red rule under the word.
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
        <BodyGlow x={960} y={820 - 230 * 0.8} k={inK * (0.8 + slam)} s={0.8} />
        <Stick x={960} floor={820} s={0.8} look={0.2} ink="255, 230, 196" rgb={WARM} glow={0.5 * inK} opacity={inK} />
        <Coin x={960} y={820 - 0.8 * 150 + 0.8 * 128 * 0.0 - 0.8 * 128 * 0.7} r={26 * (1 + 0.3 * slam)} k={inK} glow={1 + slam} seed="title" />
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: fonts.mono, fontSize: 28, letterSpacing: 14, color: `rgb(${GOLD})`, opacity: inK }}>{brand.series} · {brand.topicLatin}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 220, textAlign: "center", fontSize: 220, fontWeight: 900, lineHeight: 1, letterSpacing: 50, paddingLeft: 50, color: "rgb(255,242,222)", opacity: Math.min(1, inK * 1.5), transform: `scale(${t < 0 ? 1.25 - 0.25 * inK : 1 + 0.12 * slam})`, textShadow: `0 0 ${40 + 80 * slam}px rgba(${WARM},0.7)` }}>{brand.topic}</div>
        <div style={{ position: "absolute", left: 960 - 220 * Math.min(1, Math.max(0, t) / 6), top: 470, width: 440 * Math.min(1, Math.max(0, t) / 6), height: 6, background: `rgb(${RED})`, boxShadow: `0 0 20px rgba(${RED},0.8)` }} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={WARM} opacity={0.25} />
      <Sfx name="rise" at={0} volume={0.25} />
      <Sfx name="boom" at={hit} volume={0.6} />
      <Sfx name="stamp" at={hit + 2} volume={0.25} />
    </ObsFrame>
  );
};
