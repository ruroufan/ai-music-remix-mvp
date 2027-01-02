import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts, palette } from "../../../channels/backlit/look";
import { useEpisode } from "../../../EpisodeContext";
import { Bokeh, Cam } from "../../glass/immersive";
import { Floor, PAPER, Seal, Spotlight } from "../contract";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 欲 望 under the spotlight, lit like paper — on the beat it slams. Under it a
// signature line signs itself, and a red seal comes down: 已签.
export const TitleScene: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { brand } = useEpisode();
  const hit = 2 * BEAT;
  const t = frame - hit;
  const slam = t >= 0 ? Math.exp(-t / 5) : 0;
  const inK = interpolate(frame, [0, hit], [0, 1], clamp);
  const sign = interpolate(frame, [3 * BEAT, 5 * BEAT], [0, 1], clamp);
  return (
    <ObsFrame duration={duration}>
      <Cam frame={frame} duration={duration} push={[1.06, 1]} hits={[hit, 5 * BEAT + 4]}>
        <Floor opacity={0.6} />
        <Spotlight k={0.4 + 0.6 * inK} width={900} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontFamily: fonts.mono, fontSize: 28, letterSpacing: 14, color: `rgb(${PAPER})`, opacity: inK }}>{brand.series} · {brand.topicLatin}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontSize: 260, fontWeight: 900, lineHeight: 1, letterSpacing: 60, paddingLeft: 60, color: `rgb(255, 240, 214)`, opacity: Math.min(1, inK * 1.5), transform: `scale(${t < 0 ? 1.25 - 0.25 * inK : 1 + 0.12 * slam})`, textShadow: `0 0 ${40 + 80 * slam}px rgba(${PAPER},0.8)` }}>{brand.topic}</div>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <text x={640} y={700} fill={palette.dim} fontSize={30} fontWeight={700}>签字：</text>
          <line x1={740} y1={705} x2={1240} y2={705} stroke="rgba(232,238,242,0.35)" strokeWidth={2} />
          <path d="M760 690 q30 -50 50 0 t50 0 q20 -40 40 -6 t60 4 q40 -30 70 0 t80 -6 q30 10 60 -4" fill="none" stroke={`rgb(${PAPER})`} strokeWidth={4} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - sign)} />
        </svg>
        <Seal x={1240} y={640} t={frame - 5 * BEAT - 4} text="已签" size={150} />
      </Cam>
      <Bokeh frame={frame} n={6} rgb={PAPER} opacity={0.25} />
      <Sfx name="rise" at={0} volume={0.25} />
      <Sfx name="boom" at={hit} volume={0.6} />
      <Sfx name="whoosh" at={3 * BEAT} volume={0.2} />
      <Sfx name="stamp" at={5 * BEAT + 4} volume={0.55} />
    </ObsFrame>
  );
};
