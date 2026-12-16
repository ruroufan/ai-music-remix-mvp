import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { FocusBox, Halo } from "../../../channels/backlit/parts";
import { fonts, palette } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Brain, AMBER, RED } from "../beacon";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { useRamp, BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const FACTS = ["ANDREW HUBERMAN", "安德鲁·休伯曼", "神经科学家 · 斯坦福大学", "NEUROSCIENCE · PAIN AS A SIGNAL"];

// Andrew Huberman: short dark hair, a full beard, a black T-shirt
const Portrait: React.FC = () => (
  <svg width={300} height={360} viewBox="0 0 250 300" style={{ position: "absolute", left: 470, top: 200, overflow: "visible" }}>
    <rect x={0} y={0} width={250} height={300} rx={12} fill="rgba(14,20,28,0.9)" stroke={`rgba(${palette.halo},0.55)`} strokeWidth={2} />
    <g fill="#030405" stroke={`rgba(${palette.halo},0.85)`} strokeWidth={1.8}>
      <path d="M26 300 Q34 224 125 214 Q216 224 224 300 Z" />
      <path d="M100 210 Q125 232 150 210" fill="none" />
      <path d="M88 88 Q90 46 125 44 Q160 46 162 88 L162 130 Q158 168 125 172 Q92 168 88 130 Z" />
      <path d="M86 92 Q84 40 126 38 Q166 40 164 90 Q150 64 125 62 Q100 64 86 92 Z" fill="rgba(232,238,242,0.5)" />
      <path d="M88 120 Q92 182 125 186 Q158 182 162 120 Q150 150 125 150 Q100 150 88 120 Z" fill="rgba(232,238,242,0.42)" />
    </g>
  </svg>
);

// 0 · the dossier: Andrew Huberman.
// 1 · the brain, cut away; from its core the alarm wiring lights, line by
//     line, out through the head and down the spine — 警报系统. Behind:
//     信号, huge.
// 2 · 它不是敌人: a tag 敌人, struck through.
// 3 · a box closes on the core: 这里 — and on 看一眼 it snaps tight.
export const HubermanScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [, c1, c2, c3] = cues;
  const hits = keyHits(lines, cues, duration);
  const file = useRamp(0, 10);
  const brainK = ramp(frame, c1 - 6, 10);
  const lit = interpolate(frame, [c1, (hits[0] ?? c1 + 2 * BEAT)], [0, 1], clamp);
  const label = hits[0] !== undefined ? ramp(frame, hits[0], 6) : 0;
  const enemy = ramp(frame, c2, 8) * (1 - ramp(frame, c3, 8));
  const strike = ramp(frame, c2 + BEAT, 6);
  const look = hits[1] !== undefined ? ramp(frame, hits[1], 6) : 0;
  const here = ramp(frame, c3 + 4, 10);
  const BX = 960, BY = 400;
  const core = { x: BX + 10 * 1.3, y: BY + 20 * 1.3 };
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["信号", ""]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: BX, y: BY }} hits={[c1, ...hits]}>
        {frame < c1 + 10 && (
          <div style={{ position: "absolute", inset: 0, opacity: file * (1 - ramp(frame, c1 - 6, 10)) }}>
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
        {brainK > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: brainK }}>
            <Halo x={core.x} y={core.y} r={420} intensity={0.15 + 0.35 * lit} rgb={RED} />
            <Brain x={BX} y={BY} s={1.3} lit={lit} frame={frame} />
            <div style={{ position: "absolute", left: BX + 330, top: BY - 120, opacity: label, transform: `scale(${1 + 0.3 * Math.exp(-(frame - (hits[0] ?? 0)) / 6)})`, transformOrigin: "left center", padding: "10px 24px", border: `3px solid rgb(${RED})`, borderRadius: 10, background: "rgba(10,12,16,0.85)", fontSize: 46, fontWeight: 900, letterSpacing: 10, color: `rgb(${RED})`, boxShadow: `0 0 30px rgba(${RED},0.5)`, whiteSpace: "nowrap" }}>
              警报系统
              <div style={{ fontFamily: fonts.mono, fontSize: 18, letterSpacing: 4, fontWeight: 400, marginTop: 4 }}>ALARM SYSTEM</div>
            </div>
            {enemy > 0 && (
              <div style={{ position: "absolute", left: BX - 560, top: BY - 120, opacity: enemy, fontSize: 70, fontWeight: 900, letterSpacing: 12, color: "rgb(150,156,166)" }}>
                敌人
                <div style={{ position: "absolute", left: -6, top: 12, height: 7, width: 190 * strike, background: `rgb(${AMBER})`, boxShadow: `0 0 18px rgba(${AMBER},0.8)`, transform: "rotate(22deg)", transformOrigin: "left center" }} />
              </div>
            )}
            <FocusBox x={core.x} y={core.y} w={260 - 110 * look} h={220 - 90 * look} progress={here} label={look > 0.5 ? "看一眼" : "这里"} color={`rgb(${AMBER})`} />
          </div>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={RED} opacity={0.15} />
      <Sfx name="whoosh" at={0} volume={0.3} />
      {FACTS.map((_, i) => <Sfx key={i} name="shutter" at={Math.round((i + 1) * BEAT * 0.75)} volume={0.14} />)}
      <Sfx name="rise" at={c1} volume={0.25} />
      {hits[0] !== undefined && <Sfx name="stamp" at={hits[0]} volume={0.5} />}
      <Sfx name="stamp" at={c2 + BEAT} volume={0.3} />
      {hits[1] !== undefined && <Sfx name="glint" at={hits[1]} volume={0.45} />}
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
