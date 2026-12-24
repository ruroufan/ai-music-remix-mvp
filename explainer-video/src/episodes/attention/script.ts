// 《注意力》— 背光观察室 · 观察 No.51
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
      { text: "你昨天刷了多久【手机】？", seconds: 3 },
      { text: "敢不敢打开【【屏幕使用时间】】，\n看一眼？", seconds: 4.5 },
    ],
  },
  { id: "title", lines: [{ text: "注意力", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "早上睁眼，先摸【手机】。", seconds: 3 },
      { text: "本想查一条消息，\n抬头，【【半小时没了】】。", seconds: 4.5 },
      { text: "睡前说好再刷【五分钟】，\n回过神，已经【【凌晨一点】】。", seconds: 5 },
      { text: "你没偷懒，", seconds: 2.5 },
      { text: "你只是把一天，\n一小块一小块，【【交了出去】】。", seconds: 5 },
    ],
  },
  {
    id: "concept",
    lines: [
      { text: "播客里有个算账方式：", seconds: 3 },
      { text: "每天刷手机【三小时】，", seconds: 3 },
      { text: "一年，就是【【四十五天】】。", seconds: 3.5 },
      { text: "一个半月的人生，\n【【免费喂给了算法】】。", seconds: 4.5 },
      { text: "你的【注意力】去哪，\n你的【人生】就去哪。", seconds: 4.5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "注意力是普通人【【最贵的资产】】，\n却被【免费收割】。", seconds: 5 },
      { text: "你以为你在【刷信息】，", seconds: 3 },
      { text: "其实是【【信息在刷你】】——", seconds: 3.5 },
      { text: "刷你的【时间】，刷你的【情绪】，", seconds: 3.5 },
      { text: "刷你【本来要去做的事】。", seconds: 3 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "夺回它的方法很土：", seconds: 2.5 },
      { text: "【关掉通知】，", seconds: 2.5 },
      { text: "手机放【另一个房间】，", seconds: 2.5 },
      { text: "早上第一小时，【不看屏幕】。", seconds: 3.5 },
      { text: "土，但【【有效】】。", seconds: 2.5 },
      { text: "不是戒掉手机，", seconds: 2.5 },
      { text: "是先把自己，\n【【排回第一位】】。", seconds: 4 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "【【夺回注意力，就是夺回人生】】。", seconds: 4.5 },
      { text: "你的时间，\n不该【免费喂给算法】。", seconds: 4 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
