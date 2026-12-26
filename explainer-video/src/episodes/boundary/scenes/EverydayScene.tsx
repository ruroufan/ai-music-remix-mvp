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
import { ASK, Ask, DIM, Desk, Hand, Week } from "../ring";

const X = 860, FL = 840, S = 1.2;

// The asks come in on the beat — a colleague's arm from the left (帮个忙吧),
// a friend's from the right (就这一次), then the weekend invites — and every
// time he nods. Each yes sinks his shoulders a little and shoves his own small
// desk further off, till it's a speck in the corner. Up top, the week fills
// in red; on 排满了你的周末 the whole weekend slams shut.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const tired = hits[0] ?? cues[2] + BEAT;
  const full = hits[1] ?? cues[4] + BEAT;
  const nods = [cues[0] + 2 * BEAT, cues[1] + 2 * BEAT, cues[2] + BEAT, cues[4] + 2 * BEAT];
  const yes = nods.filter((n) => frame >= n).length;
  const nod = nods.reduce((a, n) => a + pulse(frame, n, 6), 0);
  const sit = 0.06 * yes + 0.1 * ramp(frame, tired, 10);
  const look = -0.2 - 0.08 * yes - 0.6 * nod;
  const shove = ramp(frame, cues[0] + 2 * BEAT, 10) * 0.3 + ramp(frame, cues[1] + 2 * BEAT, 10) * 0.3 + ramp(frame, cues[3], 18) * 0.4;
  const asks = [
    { text: "同事：帮个忙吧", x: 430, y: 330, at: cues[0] + BEAT, arm: { x0: -40, y0: 420, x1: X - 130, y1: 560 } },
    { text: "朋友：就这一次", x: 1380, y: 330, at: cues[1] + BEAT, arm: { x0: 1960, y0: 420, x1: X + 130, y1: 560 } },
    { text: "周六 · 帮搬家", x: 470, y: 560, at: cues[4] + BEAT / 2, arm: { x0: -40, y0: 760, x1: X - 120, y1: 680 } },
    { text: "周日 · 聚个餐", x: 1350, y: 560, at: cues[4] + BEAT, arm: { x0: 1960, y0: 760, x1: X + 120, y1: 680 } },
  ];
  // the week: other people's errands fill it in red, box by box
  const fills = [1, 2, 3, 8, 9, 0, 4, 10, 11, 7];
  const weekend = [5, 6, 12, 13];
  const cells = Array.from({ length: 14 }, (_, i) => {
    const j = fills.indexOf(i);
    if (j >= 0) return { k: ramp(frame, asks[Math.min(1, Math.floor(j / 5))].at + (j % 5) * 6, 5) };
    if (weekend.includes(i)) return { k: ramp(frame, full + weekend.indexOf(i) * 2, 4), text: "别人" };
    return { k: 0 };
  });
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["累了", "周末"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 500 }} hits={[...asks.map((a) => a.at), ...hits]}>
        <Floor y={FL} />
        <Week x={960} y={140} cells={cells} cw={78} ch={46} hot={weekend} />
        <Spotlight x={X} k={0.85} width={520} floor={FL} />
        {/* his own little desk, shoved further off with every yes */}
        <Desk x={X + 330 + 820 * shove} floor={FL - 10 * shove} s={1 - 0.62 * shove} lamp={1 - 0.7 * shove} k={1 - 0.3 * shove} />
        {shove > 0.6 && <div style={{ position: "absolute", left: X + 330 + 820 * shove - 70, top: FL - 150, width: 140, textAlign: "center", fontSize: 26, fontWeight: 900, color: `rgba(${DIM},${(shove - 0.6) * 2.5})` }}>自己的事</div>}
        {asks.map((a, i) => <Hand key={i} {...a.arm} k={ramp(frame, a.at - 6, 10) * (0.9 + 0.1 * Math.sin(frame / 9 + i))} w={12} />)}
        <Stick x={X} floor={FL + 3 * nod} s={S} sit={sit} look={look} ink="232, 236, 242" rgb={ASK} glow={0.35} />
        {asks.map((a) => <Ask key={a.text} text={a.text} x={a.x} y={a.y} k={ramp(frame, a.at, 6)} s={0.9 + 0.15 * pulse(frame, a.at, 4)} />)}
        {nods.map((n, i) => frame >= n && frame < n + 24 && <Ask key={i} text="好" x={X + 70} y={FL - 380 * S + 20} k={1 - ramp(frame, n + 14, 10)} s={0.9} rgb="236, 240, 246" dark />)}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={ASK} opacity={0.12} />
      {asks.map((a) => <Sfx key={a.at} name="glint" at={a.at} volume={0.25} />)}
      {nods.map((n) => <Sfx key={n} name="step" at={n} volume={0.25} />)}
      <Sfx name="boom" at={tired} volume={0.4} />
      <Sfx name="stamp" at={full} volume={0.5} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
