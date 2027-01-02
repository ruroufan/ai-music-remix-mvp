import React from "react";
import { useCurrentFrame, interpolate, random } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { FLOOR, Floor, GhostWord, Spotlight, Stick, stickPose } from "../../desire/contract";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const pulse = (frame: number, at: number, tau = 5) => (frame >= at ? Math.exp(-(frame - at) / tau) : 0);
void random; void stickPose; void FLOOR; void GhostWord; void pulse; void Spotlight; void ramp; void Stick; void Floor; void interpolate;
import { EndCard } from "../../../channels/backlit/EndCard";
import { useRamp } from "../timing";
import { GOLD, LightPath, Page, WARM, pathAt } from "../calendar";

const X = 760, FL = 840;
const TO = { x: 1860, y: 600 };
const DAYS = ["15", "16", "17", "18", "19", "20", "21"];
const SUBS = ["周三", "周四", "周五", "周六", "周日", "周一", "周二"];

// His own road. A row of calendar pages hangs behind him — on 重复很多遍 they
// all flash back to the same grey 14; on 新的一天 they flip, one by one, to
// different days, warm. He walks off along the path of light. Then the
// channel card.
export const EndingScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, , c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const same = hits[0] ?? cues[1] + BEAT;
  const card = useRamp(c3, 12);
  const go = interpolate(frame, [BEAT, c3 + 30], [0, 1], clamp);
  const p = pathAt(X, FL, go, TO);
  const s = 1.2 - 0.85 * go;
  const grey = ramp(frame, same, 3) * (1 - ramp(frame, c2 + BEAT / 2, 3));
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["同一天"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 1200, y: 520 }} hits={[same, c2 + BEAT / 2]}>
        <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.9 * card }}>
          <Floor y={FL} />
          {DAYS.map((d, i) => {
            const flip = ramp(frame, c2 + BEAT / 2 + i * 4, 6);
            const isNew = frame >= c2 + BEAT / 2 + i * 4 + 3;
            return <Page key={d} x={330 + i * 210} y={230 + Math.sin(i * 0.9) * 20} w={130} day={isNew ? d : "14"} sub={isNew ? SUBS[i] : "周二"} k={ramp(frame, i * 3, 8)} red={!isNew && frame >= same ? Math.max(0.6, grey) : 0} glow={isNew ? 0.6 : 0} flip={flip > 0 && flip < 1 ? Math.sin(flip * Math.PI) : 0} />;
          })}
          <Spotlight x={X} k={0.7} warm={1} width={520} floor={FL} />
          <LightPath x={X} floor={FL} to={TO} />
          <div style={{ position: "absolute", left: TO.x - 320, top: TO.y - 320, width: 640, height: 640, borderRadius: "50%", background: `radial-gradient(rgba(${WARM},0.35), rgba(${WARM},0) 65%)` }} />
          <Stick x={p.x} floor={p.y} s={s} stride={frame * 0.25} run={0.3} look={0.15} ink="255, 230, 196" rgb={GOLD} glow={0.7} />
        </div>
      </Cam>
      <Bokeh frame={frame} rgb={GOLD} opacity={0.3 * (1 - card)} />
      {card > 0 && <EndCard opacity={card} signoffAt={c3 + BEAT} tagline="观察人性 · 理解自己" />}
      {Array.from({ length: 10 }, (_, i) => <Sfx key={i} name="step" at={BEAT + i * 2 * BEAT} volume={0.12} />)}
      <Sfx name="glitch" at={same} volume={0.35} />
      {DAYS.map((_, i) => <Sfx key={i} name="shutter" at={c2 + BEAT / 2 + i * 4} volume={0.12} />)}
      <Sfx name="boom" at={c3} volume={0.3} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} hide={[3]} />
    </ObsFrame>
  );
};
