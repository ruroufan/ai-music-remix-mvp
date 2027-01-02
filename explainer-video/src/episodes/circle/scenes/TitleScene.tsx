import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { useEpisode } from "../../../EpisodeContext";
import { Bokeh, Cam } from "../../glass/immersive";
import { Floor, Spotlight } from "../../desire/contract";
import { GOLD } from "../ring";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 圈 子 under the spotlight — on the beat it slams, and a ring of five dots
// draws itself round the title, one per beat; the sixth, in the middle, last.
export const TitleScene: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { brand } = useEpisode();
  const hit = 2 * BEAT;
  const t = frame - hit;
  const slam = t >= 0 ? Math.exp(-t / 5) : 0;
  const inK = interpolate(frame, [0, hit], [0, 1], clamp);
  const ring = interpolate(frame, [hit, hit + 4 * BEAT], [0, 1], clamp);
  return (
    <ObsFrame duration={duration}>
      <Cam frame={frame} duration={duration} push={[1.06, 1]} hits={[hit]}>
        <Floor opacity={0.6} />
        <Spotlight k={0.4 + 0.6 * inK} width={900} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <ellipse cx={960} cy={430} rx={420} ry={210} fill="none" stroke={`rgba(${GOLD},0.6)`} strokeWidth={3} strokeDasharray={2000} strokeDashoffset={2000 * (1 - ring)} />
          {[0, 1, 2, 3, 4].map((i) => {
            const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
            const on = frame >= hit + i * 0.8 * BEAT;
            return on ? <circle key={i} cx={960 + 420 * Math.cos(a)} cy={430 + 210 * Math.sin(a)} r={16} fill="rgb(150,156,166)" /> : null;
          })}
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", fontFamily: fonts.mono, fontSize: 28, letterSpacing: 14, color: `rgb(${GOLD})`, opacity: inK }}>{brand.series} · {brand.topicLatin}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontSize: 260, fontWeight: 900, lineHeight: 1, letterSpacing: 60, paddingLeft: 60, color: "rgb(255,240,214)", opacity: Math.min(1, inK * 1.5), transform: `scale(${t < 0 ? 1.25 - 0.25 * inK : 1 + 0.12 * slam})`, textShadow: `0 0 ${40 + 80 * slam}px rgba(${GOLD},0.7)` }}>{brand.topic}</div>
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.25} />
      <Sfx name="rise" at={0} volume={0.25} />
      <Sfx name="boom" at={hit} volume={0.6} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} name="step" at={hit + Math.round(i * 0.8 * BEAT)} volume={0.2} />
      ))}
    </ObsFrame>
  );
};
