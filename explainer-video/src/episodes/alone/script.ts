// 《独处》— 背光观察室 · 观察 No.61
//
// One entry per scene, one entry per subtitle line (see timeline.ts for how
// lines are timed onto the beat grid). 【】 highlights; 【【】】 marks the
// phrase in a line most likely to land with the viewer (components/Kinetic.tsx).
// The copy is the user's, word for word; only line breaks are added.
import type { SceneSpec } from "../../types.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const script: SceneSpec[] = [
  {
    id: "hook",
    lines: [
      { text: "你有多久，", seconds: 2.5 },
      { text: "没有一个人\n【【安安静静地待过了】】？", seconds: 4 },
    ],
  },
  { id: "title", lines: [{ text: "独处", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "吃饭要刷视频，", seconds: 2.5 },
      { text: "走路要戴耳机，", seconds: 2.5 },
      { text: "睡前还要聊几句。", seconds: 2.5 },
      { text: "只要安静下来，\n你就忍不住【摸手机】。", seconds: 4 },
      { text: "不是你多忙，", seconds: 2.5 },
      { text: "是你怕面对\n【【只剩下自己的那一刻】】。", seconds: 4 },
    ],
  },
  {
    id: "concept",
    lines: [
      { text: "独处【【不是孤独】】。", seconds: 2.5 },
      { text: "孤独是没人陪，", seconds: 2.5 },
      { text: "独处是主动把时间\n【【还给自己】】。", seconds: 3.5 },
      { text: "被人群冲散的注意力、\n情绪和想法，", seconds: 4 },
      { text: "要在安静里，\n【一点点找回来】。", seconds: 3.5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "总需要热闹的人，\n快乐全靠【别人供给】。", seconds: 4 },
      { text: "别人一走，\n心里【【立刻就空了】】。", seconds: 3.5 },
      { text: "能一个人待得住的人，", seconds: 3 },
      { text: "不怕冷场，\n不怕落单，", seconds: 3 },
      { text: "也不用讨好谁\n来【【证明自己存在】】。", seconds: 3.5 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "独处【不用去远方】。", seconds: 2.5 },
      { text: "一顿饭不看手机，", seconds: 2.5 },
      { text: "一段路不戴耳机，", seconds: 2.5 },
      { text: "一个晚上【只和自己待着】。", seconds: 3 },
      { text: "小到可笑，\n但那是【【给自己充电】】。", seconds: 3.5 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "能一个人待得住，\n才不怕没人陪。", seconds: 4 },
      { text: "独处【【不是孤独】】，", seconds: 2.5 },
      { text: "是把自己，\n【找回来】。", seconds: 3 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
