import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { fonts, palette } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Cracks, Floor, STAMP, Spotlight, Stick } from "../../desire/contract";
import { Door, FLOOR, GOLD } from "../vote";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const W = 340, H = 500;
const LX = 560, RX = 1360;

// behind the left door: two shadows in a tug of war over a cigarette
const Tug: React.FC<{ frame: number }> = ({ frame }) => {
  const sway = Math.sin(frame / 5) * 18;
  return (
    <>
      <Stick x={W / 2 - 90 + sway} floor={H - 30} s={0.75} handR={{ x: 80, y: 40 }} handL={{ x: 60, y: 50 }} ink="40, 44, 54" glow={0.2} />
      <Stick x={W / 2 + 90 + sway} floor={H - 30} s={0.75} handL={{ x: -80, y: 40 }} handR={{ x: -60, y: 50 }} ink="40, 44, 54" glow={0.2} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={W / 2 - 40 + sway} y1={H - 210} x2={W / 2 + 40 + sway} y2={H - 210} stroke="rgba(200,190,170,0.8)" strokeWidth={4} />
        <rect x={W / 2 - 18 + sway} y={H - 216} width={36} height={12} fill="rgb(240,236,226)" />
        <rect x={W / 2 + 12 + sway} y={H - 216} width={8} height={12} fill={`rgb(${STAMP})`} />
      </svg>
    </>
  );
};
// behind the right door: one figure sitting still, quiet
const Calm: React.FC = () => <Stick x={W / 2} floor={H - 30} s={0.8} sit={1} handL={{ x: -38, y: 116 }} handR={{ x: 38, y: 116 }} look={0.1} smile={0.6} glow={0.5} rgb={GOLD} stool />;
// willpower: running in place, the meter draining
const Will: React.FC<{ frame: number; k: number }> = ({ frame, k }) => (
  <>
    <Stick x={W / 2} floor={H - 30} s={0.8} stride={frame / 7} run={0.35} look={-0.4} glow={0.2} />
    <div style={{ position: "absolute", left: 40, top: 40, fontFamily: fonts.mono, fontSize: 20, color: palette.dim }}>意志力</div>
    <div style={{ position: "absolute", left: 40, top: 70, width: 200, height: 18, border: "2px solid rgba(232,238,242,0.5)" }}>
      <div style={{ width: `${100 * (1 - 0.85 * k)}%`, height: "100%", background: k > 0.6 ? `rgb(${STAMP})` : "rgba(232,238,242,0.7)" }} />
    </div>
  </>
);
// the runner: out of the door, easy strides
const Runner: React.FC<{ frame: number }> = ({ frame }) => <Stick x={W / 2} floor={H - 30} s={0.8} stride={frame / 4} run={1} handL={{ x: -50, y: 80 }} handR={{ x: 50, y: 80 }} smile={0.6} glow={0.8} rgb={GOLD} ink="255, 214, 150" />;

// Two doors, cut on the beat between them.
// 0 · left, 我在戒烟: behind it two shadows in a tug of war.
// 1 · right, 我不抽烟: one figure sitting, quiet.
// 2 · left, 靠意志力: running in place, the meter draining — then right, 我
//     是跑者: easy strides out of the door.
// 3 · both: 行为 slams shut and cracks; 身份 stands open, lit.
export const ExpandScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const runnerAt = hits[1] ?? c2 + 6 * BEAT;
  const seg = frame < c1 ? 0 : frame < c2 ? 1 : frame < c3 ? 2 : 3;
  const leftOn = seg === 0 || (seg === 2 && frame < runnerAt);
  const rightOn = seg === 1 || (seg === 2 && frame >= runnerAt) || seg === 3;
  const labels = seg < 2 ? ["我在戒烟", "我不抽烟"] : seg === 2 ? ["靠意志力", "我是跑者"] : ["行为", "身份"];
  const lOpen = seg === 3 ? 1 - ramp(frame, c3 + BEAT, 4) : leftOn ? ramp(frame, seg === 0 ? c0 + 4 : c2, 10) : 0.15;
  const rOpen = rightOn ? ramp(frame, seg === 1 ? c1 : seg === 2 ? runnerAt : c3, 10) : 0.15;
  const slam = seg === 3 ? ramp(frame, c3 + BEAT + 4, 4) : 0;
  const whips = [c1, c2, runnerAt, c3];
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.05]} focus={{ x: leftOn ? LX : rightOn && seg < 3 ? RX : 960, y: 500 }} whips={whips} hits={[c3 + BEAT + 4, ...hits]}>
        <Floor />
        <Spotlight x={LX} k={leftOn ? 0.8 : 0.2} width={520} />
        <Spotlight x={RX} k={rightOn ? 0.9 : 0.2} width={520} warm={rightOn ? 1 : 0} />
        <Door x={LX} floor={FLOOR} w={W} h={H} label={labels[0]} open={lOpen} light={leftOn ? 0.35 : 0.1} rgb="150, 160, 180" dim={leftOn || seg === 3 ? 0 : 0.6}>
          {seg < 2 && <Tug frame={frame} />}
          {seg === 2 && <Will frame={frame} k={interpolate(frame, [c2, runnerAt], [0, 1], clamp)} />}
        </Door>
        <Door x={RX} floor={FLOOR} w={W} h={H} label={labels[1]} open={rOpen} light={rightOn ? 0.8 : 0.1} rgb={GOLD} dim={rightOn ? 0 : 0.6}>
          {seg < 2 && <Calm />}
          {seg >= 2 && <Runner frame={frame} />}
        </Door>
        {slam > 0 && <Cracks x={LX} y={FLOOR - H / 2} r={140} crack={slam} seed="door" />}
        {seg === 3 && <div style={{ position: "absolute", left: LX - 200, width: 400, top: FLOOR + 10, textAlign: "center", fontFamily: fonts.mono, fontSize: 24, letterSpacing: 6, color: `rgb(${STAMP})`, opacity: slam }}>会背叛你</div>}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={GOLD} opacity={0.2} />
      <Sfx name="whoosh" at={c0} volume={0.3} />
      {whips.map((w) => (
        <Sfx key={w} name="whoosh" at={w - 3} volume={0.45} />
      ))}
      <Sfx name="stamp" at={c3 + BEAT + 4} volume={0.6} />
      <Sfx name="shatter" at={c3 + BEAT + 4} volume={0.3} />
      {hits[2] !== undefined && <Sfx name="glint" at={hits[2]} volume={0.4} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
