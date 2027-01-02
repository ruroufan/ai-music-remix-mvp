import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts } from "../../../channels/backlit/look";
import { useEpisode } from "../../../EpisodeContext";
import { Bokeh, Cam } from "../../glass/immersive";
import { Floor } from "../../desire/contract";
import { Beacon, Beams, RED, Wash, flashAt } from "../beacon";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 痛 苦, slammed on the beat, under the beacon — each time a beam comes
// round, the title flushes red.
export const TitleScene: React.FC<SceneProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const { brand } = useEpisode();
  const hit = 2 * BEAT;
  const t = frame - hit;
  const slam = t >= 0 ? Math.exp(-t / 5) : 0;
  const inK = interpolate(frame, [0, hit], [0, 1], clamp);
  const f = flashAt(frame, 1.4);
  return (
    <ObsFrame duration={duration}>
      <Wash frame={frame} k={inK} spin={1.4} y={230} />
      <Cam frame={frame} duration={duration} push={[1.06, 1]} hits={[hit]}>
        <Floor opacity={0.6} />
        <Beams x={960} y={250} frame={frame} spin={1.4} k={inK} />
        <Beacon x={960} y={250} frame={frame} spin={1.4} k={inK} s={1.3} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: fonts.mono, fontSize: 28, letterSpacing: 14, color: `rgb(${RED})`, opacity: inK }}>{brand.series} · {brand.topicLatin}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontSize: 260, fontWeight: 900, lineHeight: 1, letterSpacing: 60, paddingLeft: 60, color: `rgb(255, ${Math.round(236 - 150 * f)}, ${Math.round(224 - 160 * f)})`, opacity: Math.min(1, inK * 1.5), transform: `scale(${t < 0 ? 1.25 - 0.25 * inK : 1 + 0.12 * slam})`, textShadow: `0 0 ${40 + 80 * slam + 40 * f}px rgba(${RED},0.75)` }}>{brand.topic}</div>
      </Cam>
      <Bokeh frame={frame} n={6} rgb={RED} opacity={0.2} />
      <Sfx name="rise" at={0} volume={0.25} />
      <Sfx name="boom" at={hit} volume={0.6} />
      <Sfx name="glitch" at={hit + 2 * BEAT} volume={0.2} />
    </ObsFrame>
  );
};
