import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { useEpisode } from "../../../EpisodeContext";
import { Bokeh, Cam } from "../../glass/immersive";
import { Floor, Spotlight } from "../../desire/contract";
import { GOLD, greyToGold } from "../vote";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 身 份 under the spotlight, in grey outline — on the beat it slams, and
// from the bottom up it fills with gold. Under it an ID-card line: 我是 ____ 的人.
export const TitleScene: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { brand } = useEpisode();
  const hit = 2 * BEAT;
  const t = frame - hit;
  const slam = t >= 0 ? Math.exp(-t / 5) : 0;
  const inK = interpolate(frame, [0, hit], [0, 1], clamp);
  const fill = interpolate(frame, [hit, hit + 4 * BEAT], [0, 1], clamp);
  const rgb = greyToGold(fill);
  return (
    <ObsFrame duration={duration}>
      <Cam frame={frame} duration={duration} push={[1.06, 1]} hits={[hit]}>
        <Floor opacity={0.6} />
        <Spotlight k={0.4 + 0.6 * inK} width={900} warm={fill} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontFamily: fonts.mono, fontSize: 28, letterSpacing: 14, color: `rgb(${GOLD})`, opacity: inK }}>{brand.series} · {brand.topicLatin}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontSize: 260, fontWeight: 900, lineHeight: 1, letterSpacing: 60, paddingLeft: 60, color: "transparent", WebkitTextStroke: `4px rgb(${rgb})`, opacity: Math.min(1, inK * 1.5), transform: `scale(${t < 0 ? 1.25 - 0.25 * inK : 1 + 0.12 * slam})` }}>{brand.topic}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontSize: 260, fontWeight: 900, lineHeight: 1, letterSpacing: 60, paddingLeft: 60, color: `rgb(${rgb})`, clipPath: `inset(${100 - 100 * fill}% 0 0 0)`, textShadow: `0 0 ${40 * fill}px rgba(${GOLD},0.7)`, transform: `scale(${t < 0 ? 1.25 - 0.25 * inK : 1 + 0.12 * slam})` }}>{brand.topic}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontSize: 40, fontWeight: 700, letterSpacing: 6, color: "rgba(232,238,242,0.7)", opacity: interpolate(frame, [hit + 2 * BEAT, hit + 3 * BEAT], [0, 1], clamp) }}>
          我是 <span style={{ display: "inline-block", width: 220, borderBottom: `3px solid rgb(${rgb})` }} /> 的人
        </div>
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.25} />
      <Sfx name="rise" at={0} volume={0.25} />
      <Sfx name="boom" at={hit} volume={0.6} />
      <Sfx name="glint" at={hit + 2 * BEAT} volume={0.3} />
    </ObsFrame>
  );
};
