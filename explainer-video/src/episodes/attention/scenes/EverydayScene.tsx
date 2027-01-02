import React from "react";
import { useCurrentFrame, interpolate, random } from "remotion";
import { ObsFrame } from "../../../channels/backlit/ObsFrame";
import { Bokeh, Cam } from "../../glass/immersive";
import { ImpactBack, ImpactFront, keyHits } from "../../mbti/impact";
import { Floor, Spotlight, Stick } from "../../desire/contract";
import { Alarm, Bubble, Chip, FaceGlow, Moon, Phone, Readout, SCREEN } from "../screen";
import { HOLD, phoneAt } from "../hold";
import { Subtitles } from "../../../components/Subtitles";
import { Sfx } from "../../../components/Sfx";
import { BEAT, type SceneProps } from "../timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const ramp = (frame: number, at: number, len = 8) => interpolate(frame, [at, at + len], [0, 1], { ...clamp, easing: ease });
const X = 760, FL = 820, S = 1.2;
const VX = 1360, VY = 360; // where the morning / the message / the night appear
const LABELS = ["5分", "10分", "3分", "半小时", "15分", "1小时", "8分", "20分", "2分", "40分"];

// He's held by the phone's light the whole time. On the beat the day goes by
// over his shoulder: the alarm (morning), a message bubble — and on 半小时没了
// a big 半小时 chip tears off him — then the moon, and on 凌晨一点 the clock
// reads 01:00. All the while small gold chips of time peel off him and float
// away; on 交了出去 they burst off him by the dozen.
export const EverydayScene: React.FC<SceneProps> = ({ lines, cues, duration }) => {
  const frame = useCurrentFrame();
  const hits = keyHits(lines, cues, duration);
  const [h0, h1, h2] = [hits[0] ?? cues[1] + BEAT, hits[1] ?? cues[2] + BEAT, hits[2] ?? cues[4] + BEAT];
  const ph = phoneAt(X, FL, S);
  const show = (a: number, b: number) => ramp(frame, a, 6) * (1 - ramp(frame, b - 4, 6));
  const fade = 1 - 0.35 * ramp(frame, h2, 40); // he goes a little paler
  // the steady trickle: one chip every 9 frames, more after the burst
  const trickle = Array.from({ length: Math.floor(duration / 9) }, (_, i) => i * 9).filter((at) => frame >= at && frame < at + 70);
  return (
    <ObsFrame duration={duration}>
      <ImpactBack lines={lines} cues={cues} duration={duration} ghost={["半小时", "凌晨一点"]} />
      <Cam frame={frame} duration={duration} push={[1, 1.06]} focus={{ x: 960, y: 480 }} hits={[...cues.slice(0, 3).map((c) => c + 2), ...hits]} whips={[cues[1], cues[2]]}>
        <Floor y={FL} />
        <Spotlight x={X} k={0.9} warm={0} width={560} floor={FL} />
        {/* morning */}
        <Alarm x={VX} y={VY} ring={Math.max(0, frame - cues[0])} k={show(cues[0], cues[1])} />
        {/* a message */}
        <Bubble x={VX} y={VY - 40} text="1 条新消息" k={show(cues[1], cues[2])} s={frame >= cues[1] ? 1 + 0.2 * Math.exp(-(frame - cues[1]) / 4) : 1} />
        <Readout x={VX} y={VY + 130} title="抬头" value="+30 分钟" k={show(h0, cues[2])} s={frame >= h0 ? 1 + 0.25 * Math.exp(-(frame - h0) / 4) : 1} rgb="255, 204, 120" />
        {/* night */}
        <Moon x={VX + 140} y={VY - 120} k={show(cues[2], cues[3] + BEAT)} />
        <Readout x={VX} y={VY + 60} title="再刷五分钟" value={frame >= h1 ? "01:00" : "23:00"} k={show(cues[2] + BEAT, cues[3] + BEAT)} s={frame >= h1 ? 1 + 0.3 * Math.exp(-(frame - h1) / 4) : 1} />
        <FaceGlow x={ph.head.x + 10} y={ph.head.y + 20} k={0.9} />
        <div style={{ position: "absolute", inset: 0, opacity: fade }}>
          <Stick x={X} floor={FL} s={S} look={-0.85} handL={HOLD.l} handR={HOLD.r} ink="232, 236, 242" rgb={SCREEN} glow={0.4} />
        </div>
        <Phone x={ph.x} y={ph.y} w={40} rot={-12} scroll={frame * 3} />
        {/* the trickle of chips */}
        {trickle.map((at) => {
          const u = (frame - at) / 70;
          const i = at / 9;
          const sx = X + (random(`tx${i}`) - 0.5) * 70, sy = FL - 150 * S + (random(`ty${i}`) - 0.5) * 200;
          return <Chip key={at} x={sx - 260 * u * (random(`d${i}`) > 0.5 ? 1 : -0.6)} y={sy - 360 * u} label={LABELS[i % LABELS.length]} k={(1 - u) * 0.85} s={0.65} rot={(random(`r${i}`) - 0.5) * 60 * u} />;
        })}
        {/* 半小时 tears off on h0 */}
        {frame >= h0 && frame < h0 + 50 && <Chip x={X + 40 + 300 * ramp(frame, h0, 50)} y={FL - 220 - 260 * ramp(frame, h0, 50)} label="半小时" s={1.5 - 0.5 * ramp(frame, h0, 50)} k={1 - ramp(frame, h0 + 30, 20)} rot={-10} />}
        {/* the burst on 交了出去 */}
        {frame >= h2 &&
          Array.from({ length: 26 }, (_, i) => {
            const u = ramp(frame, h2 + (i % 5), 50);
            const a = random(`ba${i}`) * Math.PI * 2;
            const r = 200 + random(`br${i}`) * 520;
            return <Chip key={i} x={X + Math.cos(a) * r * u} y={FL - 180 + Math.sin(a) * r * 0.6 * u - 120 * u} label={LABELS[i % LABELS.length]} k={1 - ramp(frame, h2 + 40, 30)} s={0.8} rot={(random(`brr${i}`) - 0.5) * 90 * u} />;
          })}
      </Cam>
      <Bokeh frame={frame} n={5} rgb={SCREEN} opacity={0.12} />
      <Sfx name="glint" at={cues[0]} volume={0.35} />
      <Sfx name="whoosh" at={cues[1]} volume={0.3} />
      <Sfx name="whoosh" at={cues[2]} volume={0.3} />
      {hits.map((h) => <Sfx key={h} name="stamp" at={h} volume={0.4} />)}
      <Sfx name="shatter" at={h2} volume={0.35} />
      <ImpactFront lines={lines} cues={cues} duration={duration} />
      <Subtitles lines={lines} cues={cues} duration={duration} />
    </ObsFrame>
  );
};
