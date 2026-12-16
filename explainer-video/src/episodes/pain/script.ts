// 《痛苦》— 背光观察室 · 观察 No.26
//
// One entry per scene, one entry per subtitle line (see timeline.ts for how
// lines are timed onto the 120 BPM grid). 【】 highlights; 【【】】 marks the
// phrase in a line most likely to land with the viewer (components/Kinetic.tsx).
// The copy is the user's, word for word; only line breaks are added.
import type { SceneSpec } from "../../types.ts";
import { channel } from "../../channels/backlit/channel.ts";

export const script: SceneSpec[] = [
  {
    id: "hook",
    lines: [
      { text: "如果【【痛苦】】不是来惩罚你的，", seconds: 4 },
      { text: "而是来【【提醒你】】的呢？", seconds: 4 },
    ],
  },
  { id: "title", lines: [{ text: "痛苦", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "失眠的夜里，\n你刷手机到【天亮】。", seconds: 4 },
      { text: "焦虑的时候，\n你吃东西【停不下来】。", seconds: 4 },
      { text: "你以为自己在【放松】，", seconds: 3 },
      { text: "其实你只是在【【逃避】】一个【信号】。", seconds: 4.5 },
    ],
  },
  {
    id: "huberman",
    lines: [
      { text: "神经科学家安德鲁·休伯曼说：", seconds: 4 },
      { text: "痛苦是大脑的【【警报系统】】。", seconds: 4.5 },
      { text: "它不是敌人，它在告诉你：", seconds: 3.5 },
      { text: "这里出问题了，\n需要你【【看一眼】】。", seconds: 4.5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "身体的痛让你停下，\n心的痛【也一样】。", seconds: 4.5 },
      { text: "孤独提醒你需要【【连接】】，", seconds: 3.5 },
      { text: "空虚提醒你需要【【方向】】，", seconds: 3.5 },
      { text: "疲惫提醒你需要【【休息】】。", seconds: 3.5 },
      { text: "警报响的时候，\n【【拔掉电源】】没有用。", seconds: 4.5 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "下一次难受的时候，\n先别急着【麻痹自己】。", seconds: 4.5 },
      { text: "停下来问一句：", seconds: 2.5 },
      { text: "【【你想告诉我什么？】】", seconds: 4 },
      { text: "答案，往往就在【【问题里】】。", seconds: 4.5 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "痛苦不是敌人，是【【信号】】。", seconds: 4 },
      { text: "听懂它的人，\n才能【【走出它】】。", seconds: 4.5 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
