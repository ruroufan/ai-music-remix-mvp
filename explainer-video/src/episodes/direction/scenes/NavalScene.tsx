import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Halo } from "../../../channels/backlit/parts";
import { fonts, palette } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick } from "../../desire/contract";
import { BASE, Beacon, DIM, Roads, SpeedLines, VP, WARM, loopPoint, onRoad } from "../road";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FACTS = ["NAVAL RAVIKANT", "纳瓦尔", "硅谷投资人 · 天使投资人", "“JUDGMENT IS THE MOST VALUABLE …”"];

const Portrait: React.FC = () => (
  <svg width={300} height={360} viewBox="0 0 250 300" style={{ position: "absolute", left: 470, top: 200, overflow: "visible" }}>
    <rect x={0} y={0} width={250} height={300} rx={12} fill="rgba(14,20,28,0.9)" stroke={`rgba(${palette.halo},0.55)`} strokeWidth={2} />
    <g fill="#030405" stroke={`rgba(${palette.halo},0.85)`} strokeWidth={1.8}>
      <path d="M30 300 Q40 228 100 218 L124 250 L148 218 Q208 228 220 300 Z" />
      <path d="M84 86 Q86 44 125 42 Q164 44 166 86 L166 128 Q162 168 125 172 Q88 168 84 128 Z" />
      <path d="M86 120 Q92 168 125 174 Q158 168 164 120 Q150 150 125 152 Q100 150 86 120 Z" fill="rgba(232,238,242,0.4)" />
      <path d="M100 52 Q125 40 150 52" fill="none" stroke="rgba(232,238,242,0.4)" />
    </g>
  </svg>
);

// 0 · the dossier: Naval — then the camera pulls back: he stands where two
//     roads begin. One runs straight to a light on the horizon; the other
//     curls off and round on itself. On 方向, the straight one lights up.
// 1 · behind it all: 判断力.
// 2 · he walks the straight road — slowly; still, the light gets nearer.
// 3 · a grey copy of him sprints the loop, round and round, speed lines
//     and all — each lap no nearer.
export const NavalScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, , c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const file = useRamp(0, 10);
  const pull = ramp(frame, c0 + 5 * BEAT, 14);
  const lit = hits[0] !== undefined ? ramp(frame, hits[0], 8) : 0;
  const walk = interpolate(frame, [c2, duration], [0, 0.3], clamp);
  const me = onRoad(walk);
  const walking = frame >= c2;
  const sprint = frame >= c3;
  const lap = sprint ? ((frame - c3) / 34) % 1 : 0;
  const lp = loopPoint(lap);
  const lps = 0.75 + 0.5 * ((lp.y - 560) / 300);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={[undefined, "判断力"]} />
      <Cam frame={frame} duration={duration} push={[1.12, 1]} focus={{ x: 1000, y: 600 }} hits={[c0 + 5 * BEAT, ...hits]}>
        {frame < c0 + 6 * BEAT && (
          <div style={{ position: "absolute", inset: 0, opacity: file * (1 - pull) }}>
            <Halo x={620} y={380} r={360} intensity={0.5} />
            <Portrait />
            {FACTS.map((f, i) => {
              const p = interpolate(frame, [(i + 1) * BEAT * 0.75, (i + 1) * BEAT * 0.75 + 8], [0, 1], clamp);
              const name = i === 1;
              return (
                <div key={f} style={{ position: "absolute", left: 860, top: [230, 276, 380, 440][i], opacity: p, transform: `translateX(${(1 - p) * 30}px)`, fontFamily: name ? undefined : fonts.mono, fontSize: name ? 72 : i === 3 ? 19 : 22, fontWeight: name ? 900 : 400, letterSpacing: name ? 8 : 4, color: i === 3 ? `rgb(${palette.halo})` : name ? palette.ink : palette.dim, padding: i === 3 ? "8px 16px" : 0, border: i === 3 ? `1px solid rgba(${palette.halo},0.6)` : undefined, whiteSpace: "nowrap" }}>
                  {f}
                </div>
              );
            })}
          </div>
        )}
        {pull > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: pull }}>
            <Floor />
            <Beacon k={0.5 + 0.5 * lit} frame={frame} />
            <Roads straight={pull} loop={ramp(frame, c0 + 5 * BEAT + 6, 20)} warm={0.3 + 0.7 * lit} loopDim={sprint ? 0 : 0.3} />
            {lit > 0 && (
              <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
                <path d={`M${BASE.x + 40} ${BASE.y - 40} L${VP.x - 80} ${VP.y + 40}`} stroke={`rgba(${WARM},${lit})`} strokeWidth={6} strokeDasharray="1600" strokeDashoffset={1600 * (1 - lit)} />
                <path d={`M${VP.x - 110} ${VP.y + 32} L${VP.x - 70} ${VP.y + 36} L${VP.x - 92} ${VP.y + 72}`} fill="none" stroke={`rgba(${WARM},${lit})`} strokeWidth={6} strokeLinejoin="round" />
              </svg>
            )}
            <Spotlight x={me.x} k={0.35} warm={0.4} width={500} floor={me.floor} />
            <Stick x={me.x} floor={me.floor} s={me.s} stride={walking ? frame / 7 : 0} run={walking ? 0.3 : 0} look={0.1} ink="255, 226, 176" rgb={WARM} glow={0.6} />
            {sprint && (
              <>
                <SpeedLines frame={frame} k={0.5} y0={520} y1={820} />
                <Stick x={lp.x} floor={lp.y} s={lps} stride={frame / 2} run={1} ink={DIM} rgb={DIM} glow={0.2} opacity={0.85} />
                <div style={{ position: "absolute", left: 300, top: 470, fontFamily: fonts.mono, fontSize: 30, letterSpacing: 4, color: `rgb(${DIM})` }}>LAP ×{1 + Math.floor((frame - c3) / 34)}</div>
              </>
            )}
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={WARM} opacity={0.15} />
      <Sfx name="whoosh" at={0} volume={0.3} />
      {FACTS.map((_, i) => <Sfx key={i} name="shutter" at={Math.round((i + 1) * BEAT * 0.75)} volume={0.14} />)}
      <Sfx name="whoosh" at={c0 + 5 * BEAT} volume={0.3} />
      {hits[0] !== undefined && <Sfx name="glint" at={hits[0]} volume={0.45} />}
      {hits[1] !== undefined && <Sfx name="stamp" at={hits[1]} volume={0.5} />}
      {Array.from({ length: 6 }, (_, i) => <Sfx key={i} name="step" at={c2 + i * 14} volume={0.1} />)}
      {hits[2] !== undefined && <Sfx name="boom" at={hits[2]} volume={0.45} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
