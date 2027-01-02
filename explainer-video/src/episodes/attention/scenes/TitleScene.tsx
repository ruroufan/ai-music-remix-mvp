import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { useEpisode } from "../../../EpisodeContext";
import { Bokeh, Cam } from "../../glass/immersive";
import { Floor, Spotlight } from "../../desire/contract";
import { Chip, GOLD, Phone, SCREEN } from "../screen";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LABELS = ["5分", "10分", "半小时", "1小时", "5分", "20分", "10分", "半小时"];

// 注 意 力 slams on the beat; under it a phone lies glowing on the floor and
// small gold chips of time stream down into its screen.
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
        <Spotlight k={0.4 + 0.6 * inK} width={900} warm={0.2} />
        {LABELS.map((l, i) => {
          const u = ((frame + i * 11) % 60) / 60;
          const x = 960 + Math.sin(i * 2.1) * 360 * (1 - u);
          const y = 520 + 230 * u;
          return <Chip key={i} x={x} y={y} label={l} k={inK * (1 - u) * 0.9} s={0.9 - 0.6 * u} rot={(1 - u) * (i % 2 ? 14 : -14)} />;
        })}
        <Phone x={960} y={790} w={90} rot={90} glow={1 + slam} scroll={frame * 4} opacity={inK} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 160, textAlign: "center", fontFamily: fonts.mono, fontSize: 28, letterSpacing: 14, color: `rgb(${GOLD})`, opacity: inK }}>{brand.series} · {brand.topicLatin}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", fontSize: 220, fontWeight: 900, lineHeight: 1, letterSpacing: 40, paddingLeft: 40, color: "rgb(236,244,255)", opacity: Math.min(1, inK * 1.5), transform: `scale(${t < 0 ? 1.25 - 0.25 * inK : 1 + 0.12 * slam})`, textShadow: `0 0 ${40 + 80 * slam}px rgba(${SCREEN},0.7)` }}>{brand.topic}</div>
      </Cam>
      <Bokeh frame={frame} n={6} rgb={SCREEN} opacity={0.25} />
      <Sfx name="rise" at={0} volume={0.25} />
      <Sfx name="boom" at={hit} volume={0.6} />
      <Sfx name="stamp" at={hit + 2} volume={0.25} />
    </ObsFrame>
  );
};
