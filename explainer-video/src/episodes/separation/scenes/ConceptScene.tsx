import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, GhostWord, Spotlight, Stick } from "../../desire/contract";
import { Book, COLD, Desk, DIM, GOLD, NAMES } from "../homework";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
export const FL = 820;
export const HIS = 500, MINE = 1440;
const TOP = FL - 150;
const ME = 1210;

// Two desks: 他的课题 on the left (someone stands there, dim), 你的课题 on
// the right, with his own book on it. On 替别人做课题 the other desk's books
// fly over and pile up on his; he hunches over them, scribbling. Then he
// turns and pushes the pile back across — 还回去 — and his desk keeps just
// the one book.
export const ConceptScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const pile = hits[1] ?? cues[4] + BEAT;
  const push = cues[6] + 2 * BEAT;
  const back = interpolate(frame, [push, push + 16], [0, 1], { ...clamp, easing: (u) => u * u * (3 - 2 * u) });
  const desks = ramp(frame, c0, 10);
  const pushing = frame >= push - 8 && frame < push + 24;
  const hunch = frame >= pile && frame < push - 8 ? 1 : 0;
  const scrib = hunch ? 10 * Math.sin(frame * 1.3) : 0;
  const books = NAMES.slice(0, 5);
  return (
    <ObsFrame duration={duration}>
      <GhostWord text="还回去" t={frame >= push ? frame - push : -1} size={340} y={330} />
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[undefined, ""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: 960, y: 480 }} hits={[c1, c2, pile, push, ...hits]}>
        <Floor y={FL} />
        <Spotlight x={HIS} k={0.5 * desks} width={480} floor={FL} />
        <Spotlight x={MINE - 120} k={0.9 * desks} warm={0.6} width={620} floor={FL} />
        <Desk x={HIS} floor={FL} label="他的课题" k={desks} rgb={DIM} glow={ramp(frame, c1, 8) * (1 - ramp(frame, c2, 8))} />
        <Desk x={MINE} floor={FL} label="你的课题" k={desks} rgb={GOLD} glow={ramp(frame, c2, 8)} />
        <div style={{ position: "absolute", inset: 0, opacity: 0.45 * desks }}>
          <Stick x={HIS - 230} floor={FL} s={1.05} look={0.1} gaze={1} ink="170, 176, 190" rgb={COLD} glow={0.2} />
        </div>
        {/* his own book */}
        <Book x={MINE + 90} y={TOP - 17} name="我" rgb={GOLD} opacity={desks} glow={ramp(frame, c2, 8)} w={120} />
        {/* the others' books: on his desk, then pushed back */}
        {books.map((b, i) => {
          const at = pile + i * 4;
          const fly = interpolate(frame, [at, at + 12], [0, 1], { ...clamp, easing: (u) => 1 - (1 - u) * (1 - u) });
          const sx = HIS, sy = TOP - 17 - i * 32;
          const mx = MINE - 60, my = TOP - 17 - i * 32;
          const x0 = sx + (mx - sx) * fly, y0 = sy + (my - sy) * fly - 160 * Math.sin(Math.PI * fly);
          const x = x0 + (sx - x0) * back, y = y0 + (sy - y0) * back - 120 * Math.sin(Math.PI * back);
          return <Book key={i} x={x} y={y} name={b} rot={(i % 2 ? 4 : -3) + 20 * Math.sin(Math.PI * (fly < 1 ? fly : back))} opacity={desks} />;
        })}
        <Stick x={ME} floor={FL} s={1.15} sit={0.2 * hunch} look={hunch ? -0.7 : 0.1} gaze={pushing ? -1 : 0.6} handL={pushing ? { x: -110, y: 30 } : hunch ? { x: 70, y: 60 + scrib * 0.3 } : undefined} handR={pushing ? { x: -90, y: 50 } : hunch ? { x: 100 + scrib, y: 64 } : undefined} ink="236, 232, 226" rgb={GOLD} glow={0.35 + 0.3 * back} smile={0.5 * back} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb={GOLD} opacity={0.12} />
      <Sfx name="stamp" at={c1} volume={0.25} />
      <Sfx name="glint" at={c2} volume={0.3} />
      {books.map((_, i) => <Sfx key={i} name="whoosh" at={pile + i * 4} volume={0.12} />)}
      <Sfx name="whoosh" at={push} volume={0.4} />
      <Sfx name="boom" at={push + 14} volume={0.4} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
