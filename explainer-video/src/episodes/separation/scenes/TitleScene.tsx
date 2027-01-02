import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { useEpisode } from "../../../EpisodeContext";
import { Bokeh, Cam } from "../../glass/immersive";
import { Floor, Spotlight } from "../../desire/contract";
import { GOLD } from "../homework";
import { Book } from "../homework";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 课 题 分 离 slams on the beat; under it two books, 他的课题 and 你的课题, and a line drops between them.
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
        <Spotlight k={0.4 + 0.6 * inK} width={900} warm={1} />
        <Book x={480} y={720} w={260} h={56} name="他的课题" rgb="120, 130, 150" rot={-4 - 6 * slam} opacity={inK} />
        <Book x={1440} y={720} w={260} h={56} name="你的课题" rgb={GOLD} rot={4 + 6 * slam} opacity={inK} glow={slam} />
        <div style={{ position: "absolute", left: 958, top: 620, width: 4, height: 200 * Math.min(1, Math.max(0, t) / 6), background: `rgba(${GOLD},0.8)`, boxShadow: `0 0 20px rgba(${GOLD},0.8)` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center", fontFamily: fonts.mono, fontSize: 28, letterSpacing: 14, color: `rgb(${GOLD})`, opacity: inK }}>{brand.series} · {brand.topicLatin}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", fontSize: 220, fontWeight: 900, lineHeight: 1, letterSpacing: 30, paddingLeft: 30, color: "rgb(255,236,214)", opacity: Math.min(1, inK * 1.5), transform: `scale(${t < 0 ? 1.25 - 0.25 * inK : 1 + 0.12 * slam})`, textShadow: `0 0 ${40 + 80 * slam}px rgba(${GOLD},0.7)` }}>{brand.topic}</div>
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.25} />
      <Sfx name="rise" at={0} volume={0.25} />
      <Sfx name="boom" at={hit} volume={0.6} />
      <Sfx name="stamp" at={hit + 2} volume={0.25} />
    </ObsFrame>
  );
};
