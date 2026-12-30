import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { useEpisode } from "../../../EpisodeContext";
import { Bokeh, Cam } from "../../glass/immersive";
import { Floor } from "../../desire/contract";
import { GOLD, Page, RED, WARM } from "../calendar";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 复 盘 slams on the beat; under it one calendar page, 14, tears away on the
// hit to show the next — 15, glowing; a thin red rule under the word.
export const TitleScene: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { brand } = useEpisode();
  const hit = 2 * BEAT;
  const t = frame - hit;
  const slam = t >= 0 ? Math.exp(-t / 5) : 0;
  const inK = interpolate(frame, [0, hit], [0, 1], clamp);
  const tear = interpolate(frame, [hit, hit + 10], [0, 1], clamp);
  return (
    <ObsFrame duration={duration}>
      <Cam frame={frame} duration={duration} push={[1.06, 1]} hits={[hit]}>
        <Floor opacity={0.6} />
        <Page x={960} y={700} w={170} day="15" sub="周三" k={inK} glow={tear} />
        <div style={{ position: "absolute", inset: 0, transform: `translate(${tear * 260}px, ${tear * 420}px) rotate(${tear * 40}deg)`, transformOrigin: "960px 600px", opacity: 1 - tear }}>
          <Page x={960} y={700} w={170} day="14" sub="周二" k={inK} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: fonts.mono, fontSize: 28, letterSpacing: 14, color: `rgb(${GOLD})`, opacity: inK }}>{brand.series} · {brand.topicLatin}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 220, textAlign: "center", fontSize: 230, fontWeight: 900, lineHeight: 1, letterSpacing: 60, paddingLeft: 60, color: "rgb(255,242,222)", opacity: Math.min(1, inK * 1.5), transform: `scale(${t < 0 ? 1.25 - 0.25 * inK : 1 + 0.12 * slam})`, textShadow: `0 0 ${40 + 80 * slam}px rgba(${WARM},0.7)` }}>{brand.topic}</div>
        <div style={{ position: "absolute", left: 960 - 180 * Math.min(1, Math.max(0, t) / 6), top: 478, width: 360 * Math.min(1, Math.max(0, t) / 6), height: 6, background: `rgb(${RED})`, boxShadow: `0 0 20px rgba(${RED},0.8)` }} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={WARM} opacity={0.25} />
      <Sfx name="rise" at={0} volume={0.25} />
      <Sfx name="boom" at={hit} volume={0.6} />
      <Sfx name="shutter" at={hit + 2} volume={0.3} />
    </ObsFrame>
  );
};
