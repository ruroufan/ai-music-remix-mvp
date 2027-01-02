import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { EndCard } from "../../../channels/backlit/EndCard";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Stick } from "../../desire/contract";
import { GOLD, Phone, WARM } from "../screen";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FL = 820;

// Morning. A wide warm light opens on the right; he walks into it, getting
// smaller, the stride easy. Behind him, left on the floor, the phone's screen
// dims and goes out. On 夺回注意力，就是夺回人生 the light flares. Then the
// channel card.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, , c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const flare = hits[0] !== undefined && frame >= hits[0] ? Math.exp(-(frame - hits[0]) / 10) : 0;
  const card = useRamp(c2, 12);
  const go = interpolate(frame, [0, c2 + 20], [0, 1], clamp);
  const x = 760 + 820 * go;
  const s = 1.2 - 0.55 * go;
  const floor = FL - 120 * go;
  const dim = interpolate(frame, [10, c2 - 10], [0, 1], clamp);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["夺回"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 1200, y: 500 }} hits={[...hits]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.9 * card }}>
          {/* the morning light */}
          <div style={{ position: "absolute", left: 1200, top: 120, width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(rgba(${WARM},${0.55 + 0.35 * flare}), rgba(${WARM},0) 65%)` }} />
          <div style={{ position: "absolute", left: 1580, top: 440, width: 160, height: 260, borderRadius: "80px 80px 0 0", background: `linear-gradient(rgba(255,236,190,${0.9}), rgba(255,200,130,0.6))`, boxShadow: `0 0 ${120 + 120 * flare}px rgba(255,210,140,0.9)` }} />
          <Floor y={FL} />
          <Phone x={420} y={FL - 12} w={60} rot={90} glow={1} dark={dim} scroll={frame * 2 * (1 - dim)} />
          <Stick x={x} floor={floor} s={s} stride={frame * 0.22} run={0.3} look={0.2} smile={0.6} ink="255, 230, 196" rgb={GOLD} glow={0.7} />
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.3 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c2 + BEAT} tagline="观察人性 · 理解自己" />}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} name="step" at={i * 15} volume={0.12} />)}
      {hits.map((h) => <Sfx key={h} name="glint" at={h} volume={0.5} />)}
      <Sfx name="boom" at={c2} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[2]} />
    </ObsFrame>
  );
};
