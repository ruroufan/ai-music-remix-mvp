import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { useEpisode } from "../../../EpisodeContext";
import { Bokeh, Cam } from "../../glass/immersive";
import { Floor, Spotlight } from "../../desire/contract";
import { WARM } from "../road";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 方 向 slams on the beat; above it a compass needle spins wildly, then
// swings, overshoots, and settles — pointing one way.
export const TitleScene: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { brand } = useEpisode();
  const hit = 2 * BEAT;
  const t = frame - hit;
  const slam = t >= 0 ? Math.exp(-t / 5) : 0;
  const inK = interpolate(frame, [0, hit], [0, 1], clamp);
  const needle = t < 0 ? frame * 41 : 40 + 140 * Math.exp(-t / 9) * Math.cos(t / 3.2);
  return (
    <ObsFrame duration={duration}>
      <Cam frame={frame} duration={duration} push={[1.06, 1]} hits={[hit]}>
        <Floor opacity={0.6} />
        <Spotlight k={0.4 + 0.6 * inK} width={900} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: inK }}>
          <g transform="translate(960 230)">
            <circle r={90} fill="rgba(12,14,18,0.9)" stroke={`rgba(${WARM},0.8)`} strokeWidth={4} />
            {["N", "E", "S", "W"].map((d, i) => (
              <text key={d} x={Math.sin((i * Math.PI) / 2) * 68} y={-Math.cos((i * Math.PI) / 2) * 68 + 9} textAnchor="middle" fontFamily="monospace" fontSize={24} fill={`rgba(${WARM},0.8)`}>{d}</text>
            ))}
            <g transform={`rotate(${needle})`}>
              <path d="M0 -62 L12 0 L0 62 L-12 0 Z" fill="rgba(200,206,220,0.5)" />
              <path d="M0 -62 L12 0 L-12 0 Z" fill={`rgb(${WARM})`} style={{ filter: `drop-shadow(0 0 10px rgba(${WARM},0.9))` }} />
            </g>
            <circle r={8} fill="#111" stroke={`rgb(${WARM})`} strokeWidth={3} />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 350, textAlign: "center", fontFamily: fonts.mono, fontSize: 28, letterSpacing: 14, color: `rgb(${WARM})`, opacity: inK }}>{brand.series} · {brand.topicLatin}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontSize: 260, fontWeight: 900, lineHeight: 1, letterSpacing: 60, paddingLeft: 60, color: "rgb(255,240,214)", opacity: Math.min(1, inK * 1.5), transform: `scale(${t < 0 ? 1.25 - 0.25 * inK : 1 + 0.12 * slam})`, textShadow: `0 0 ${40 + 80 * slam}px rgba(${WARM},0.7)` }}>{brand.topic}</div>
      </Cam>
      <Bokeh frame={frame} n={6} rgb={WARM} opacity={0.25} />
      <Sfx name="rise" at={0} volume={0.25} />
      <Sfx name="boom" at={hit} volume={0.6} />
      <Sfx name="glint" at={hit + 3 * BEAT} volume={0.25} />
    </ObsFrame>
  );
};
