import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick } from "../../desire/contract";
import { Calendar, GOLD, Hand, PAPER, RED, type Cell } from "../calendar";
import { WEEK } from "./HookScene";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, HALF_BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
export const WK = { x: 414, y: 180, cw: 156, ch: 110, cols: 7, rows: 4 };
const PHONE = "200, 225, 255";
const center = (i: number) => ({ x: WK.x + (i % WK.cols) * WK.cw + WK.cw / 2, y: WK.y + Math.floor(i / WK.cols) * WK.ch + WK.ch / 2 });

type Writer = { label: string; rgb: string; holding: "stamp" | "phone" | "cloud"; from: { x: number; y: number }; words: string[]; cells: number[] };
const W: Writer[] = [
  { label: "老板", rgb: RED, holding: "stamp", from: { x: -120, y: 120 }, words: ["加班", "会议", "周报", "加班", "汇报", "会议", "出差", "加班", "会议"], cells: [1, 4, 7, 10, 13, 16, 19, 22, 25] },
  { label: "手机", rgb: PHONE, holding: "phone", from: { x: 2040, y: 260 }, words: ["通知", "消息", "刷", "群聊", "通知", "刷", "消息", "通知", "刷"], cells: [2, 5, 8, 11, 14, 17, 20, 23, 26] },
  { label: "期待", rgb: PAPER, holding: "cloud", from: { x: 1300, y: -160 }, words: ["应该", "帮忙", "聚会", "应该", "人情", "应该", "帮忙", "应该", "应该"], cells: [3, 6, 9, 12, 15, 18, 21, 24, 27] },
];

// The week again, and in its first square, gold: 我. Then three hands
// reach in and scribble over it — the boss's stamp, the phone, other
// people's expectations — square after square. On 最后被排掉的 his 我 is
// shoved clean out of the frame and the boss stamps 加班 where it was. The
// spotlight goes cold; he stands small and alone under it.
export const TurnScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2, c3, c4, c5] = cues;
  const hits = keyHits(lines, cues, duration);
  const starts = [c2, c3, c4];
  const step = HALF_BEAT;
  const cells: Cell[] = [];
  W.forEach((w, h) => w.cells.forEach((c, j) => (cells[c] = { text: w.words[j], k: ramp(frame, starts[h] + j * step, 4), rgb: w.rgb, glow: 0.2 })));
  const out = interpolate(frame, [c5, c5 + 22], [0, 1], clamp);
  cells[0] = { text: "加班", k: ramp(frame, c5 + 16, 4), rgb: RED, glow: 0.4 };
  const cold = ramp(frame, c5, 20);
  const shake = frame >= c1 && frame < c5 ? 3 * Math.sin(frame * 1.9) : 0;
  const me = center(0);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.07]} focus={{ x: 960, y: 420 }} hits={[c2, c3, c4, c5, ...hits]}>
        <Floor />
        <Spotlight x={1640} k={0.9 - 0.3 * cold} warm={0.6 * (1 - cold)} width={420} />
        <Calendar {...WK} cells={cells} headers={WEEK} frame={frame} fontSize={30} />
        {W.map((w, h) => {
          const at = starts[h];
          const j = Math.max(0, Math.min(w.cells.length - 1, Math.floor((frame - at) / step)));
          // the boss's hand comes back for square 0
          const target = h === 0 && frame >= c5 ? me : center(w.cells[j]);
          const k = ramp(frame, at - 10, 10);
          return <Hand key={w.label} from={w.from} to={{ x: target.x + 30, y: target.y + 20 }} k={k * 0.92} rgb={w.rgb} label={w.label} holding={w.holding} frame={frame + h * 7} />;
        })}
        {/* his name, shoved out of the frame */}
        <div style={{ position: "absolute", left: me.x - 70 + shake - 1100 * out * out, top: me.y - 46 + 80 * out * out * out, width: 140, height: 92, borderRadius: 8, transform: `rotate(${-40 * out}deg)`, background: `rgba(${GOLD},0.3)`, border: `3px solid rgb(${GOLD})`, boxShadow: `0 0 24px rgba(${GOLD},0.7)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52, fontWeight: 900, color: `rgb(${GOLD})`, opacity: 1 - 0.3 * out }}>我</div>
        <Stick x={1640} floor={840} s={0.95} look={-0.4 - 0.3 * cold} ink="220, 226, 236" glow={0.3} />
      </Cam>
      <Bokeh frame={frame} n={5} rgb="150, 180, 230" opacity={0.15} />
      <Sfx name="whoosh" at={c1} volume={0.3} />
      {W.map((w, h) => w.cells.map((_, j) => <Sfx key={`${h}${j}`} name={h === 0 ? "stamp" : "step"} at={starts[h] + j * step} volume={0.12} />))}
      <Sfx name="whoosh" at={c5} volume={0.45} />
      {hits.map((h) => <Sfx key={h} name="boom" at={h} volume={0.45} />)}
      <Sfx name="shutter" at={c5 + BEAT} volume={0.2} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
