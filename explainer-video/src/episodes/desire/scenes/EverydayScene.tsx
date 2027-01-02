import React from "react";
import { useCurrentFrame, interpolate, random } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Halo } from "../../../channels/backlit/parts";
import { fonts, palette } from "../../../channels/backlit/look";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { COLD, Chain, Cuff, Floor, Icon, PAPER, STAMP, Spotlight, Stick, stickPose } from "../contract";
import { KNEES } from "./HookScene";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const SCREEN = "120, 170, 255";
// what comes out of the phone, in the order of the line: 升职 · 买房 · 环游世界
const THINGS = [
  { kind: "money" as const, tag: "升职", to: { x: 560, y: 300 }, wrist: 0 },
  { kind: "house" as const, tag: "买房", to: { x: 960, y: 190 }, wrist: 1 },
  { kind: "plane" as const, tag: "环游世界", to: { x: 1360, y: 300 }, wrist: 1 },
];

// Late at night, on the stool, the phone's cold light on him. Out of the
// screen float a banknote, a house, a plane — someone's promotion, someone's
// flat, someone's trip — and one by one each turns into a chain and winds
// round his wrists. He switches the phone off; a knot tightens in his chest.
// 今天 · 无事发生 — and yet the scoreboard reads: 别人 3 · 你 0.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const [c0, c1, c2] = cues;
  const hits = keyHits(lines, cues, duration);
  const off = c1 + BEAT;
  const down = ramp(frame, off + 4, 12);
  const lose = hits[0] ?? c2 + 6 * BEAT;
  const look = -0.4 - 0.6 * ramp(frame, lose, 10);
  const phoneHand = { handL: { x: -16, y: 64 }, handR: { x: 16, y: 64 } };
  const mixH = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: a.x + (b.x - a.x) * down, y: a.y + (b.y - a.y) * down });
  const pose = { x: 960, s: 1.5, sit: 1, look, handL: mixH(phoneHand.handL, KNEES.handL), handR: mixH(phoneHand.handR, KNEES.handR) };
  const p = stickPose(pose);
  const wrists = p.arms.map((a) => a.hand);
  const phone = { x: (wrists[0].x + wrists[1].x) / 2, y: (wrists[0].y + wrists[1].y) / 2 - 18 };
  const lit = frame < off ? 1 : 0;
  const knot = ramp(frame, c1 + 2 * BEAT, 2 * BEAT);
  const spot = 0.55 - 0.25 * ramp(frame, lose, 10);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 560 }} hits={[off, ...hits]}>
        <Floor />
        <Spotlight k={spot} />
        <div style={{ position: "absolute", left: 120, top: 130, fontFamily: fonts.mono, color: palette.dim }}>
          <div style={{ fontSize: 22, letterSpacing: 8 }}>深夜</div>
          <div style={{ fontSize: 64, letterSpacing: 4, color: palette.ink }}>02:47</div>
        </div>
        {lit > 0 && <Halo x={phone.x} y={phone.y - 60} r={300} intensity={0.7} rgb={SCREEN} />}
        {THINGS.map((th, i) => {
          const born = c0 + (1.5 + i) * BEAT;
          const fly = ramp(frame, born, 14);
          const chainAt = c0 + (6 + i) * BEAT;
          const turn = ramp(frame, chainAt, 6);
          if (frame < born) return null;
          const x = phone.x + (th.to.x - phone.x) * fly, y = phone.y + (th.to.y - phone.y) * fly + Math.sin(frame / 12 + i) * 6 * fly;
          const w = wrists[th.wrist];
          const grow = ramp(frame, chainAt, 10);
          return (
            <React.Fragment key={th.kind}>
              {turn > 0 && <Chain a={{ x: th.to.x, y: th.to.y }} b={w} c={{ x: (th.to.x + w.x) / 2, y: Math.max(th.to.y, w.y) + 60 }} p={grow} seed={`e${i}`} />}
              <Icon kind={th.kind} x={x} y={y} size={50 + 50 * fly} opacity={1 - turn * 0.75} />
              <div style={{ position: "absolute", left: x - 100, width: 200, top: y + 50, textAlign: "center", fontSize: 26, fontWeight: 800, color: `rgb(${PAPER})`, opacity: fly * (1 - turn) }}>{th.tag}</div>
              {grow > 0.95 && <Cuff at={w} />}
            </React.Fragment>
          );
        })}
        <Stick {...pose} stool glow={0.45} rgb={lit ? SCREEN : COLD} />
        <div style={{ position: "absolute", left: phone.x - 34, top: phone.y - 52, width: 68, height: 104, borderRadius: 12, border: "4px solid rgba(232,238,242,0.8)", background: lit ? `linear-gradient(180deg, rgba(${SCREEN},0.95), rgba(${SCREEN},0.5))` : "#0a0c10", boxShadow: lit ? `0 0 40px rgba(${SCREEN},0.8)` : undefined }}>
          {lit > 0 && [0, 1, 2, 3].map((k) => <div key={k} style={{ position: "absolute", left: 8, right: 8, top: 10 + ((k * 24 + frame * 3) % 96), height: 14, borderRadius: 3, background: "rgba(255,255,255,0.55)" }} />)}
        </div>
        {knot > 0 && (
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <path d={Array.from({ length: 26 }, (_, i) => `${i ? "L" : "M"}${960 + (random(`kx${i}`) - 0.5) * 70 * knot} ${p.shoulder.y + 52 + (random(`ky${i}`) - 0.5) * 50 * knot}`).join(" ")} fill="none" stroke={`rgba(${STAMP},0.85)`} strokeWidth={3} strokeLinejoin="round" strokeDasharray={1600} strokeDashoffset={1600 * (1 - knot)} />
          </svg>
        )}
        {frame >= c2 && (
          <>
            <div style={{ position: "absolute", left: 1380, top: 140, width: 300, padding: "16px 0", textAlign: "center", border: "2px solid rgba(232,238,242,0.3)", borderRadius: 8, opacity: ramp(frame, c2 + 4, 10) }}>
              <div style={{ fontFamily: fonts.mono, fontSize: 20, letterSpacing: 6, color: palette.dim }}>今天</div>
              <div style={{ fontSize: 40, fontWeight: 900, color: palette.ink, marginTop: 6 }}>无事发生</div>
            </div>
            <div style={{ position: "absolute", left: 1380, top: 330, width: 300, fontFamily: fonts.mono, fontSize: 40, opacity: ramp(frame, lose - 2, 6) }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: palette.dim }}><span>别人</span><span>3</span></div>
              <div style={{ display: "flex", justifyContent: "space-between", color: `rgb(${STAMP})`, fontWeight: 900 }}><span>你</span><span>0</span></div>
            </div>
          </>
        )}
      </Cam>
      <Bokeh frame={frame} n={6} rgb={lit ? SCREEN : PAPER} opacity={0.2} />
      {THINGS.map((_, i) => (
        <React.Fragment key={i}>
          <Sfx name="glint" at={c0 + Math.round((1.5 + i) * BEAT)} volume={0.25} />
          <Sfx name="stamp" at={c0 + (6 + i) * BEAT} volume={0.3} />
        </React.Fragment>
      ))}
      <Sfx name="shutter" at={off} volume={0.6} />
      <Sfx name="rise" at={c1 + 2 * BEAT} volume={0.2} />
      <Sfx name="shutter" at={c2 + 4} volume={0.25} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
