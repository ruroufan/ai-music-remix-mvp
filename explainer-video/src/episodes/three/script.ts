// 《三件就够》— 背光观察室 · 观察 No.63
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
      { text: "你有没有发现，", seconds: 2.5 },
      { text: "每年立【十个目标】，", seconds: 2.5 },
      { text: "年底【【一个都没完成】】？", seconds: 3 },
    ],
  },
  { id: "title", lines: [{ text: "三件就够", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "年初写满一整页：", seconds: 2.5 },
      { text: "减肥、存钱、学英语、\n升职、旅行、早睡早起。", seconds: 4 },
      { text: "到了三月，", seconds: 2.5 },
      { text: "清单就躺在抽屉里【【吃灰】】。", seconds: 3 },
      { text: "不是你懒，", seconds: 2.5 },
      { text: "是每个目标，\n都在【【抢同一份精力】】。", seconds: 3.5 },
    ],
  },
  {
    id: "concept",
    lines: [
      { text: "真正改变人生的，", seconds: 2.5 },
      { text: "从来不是十件事，\n是【【少数几件事】】。", seconds: 3.5 },
      { text: "目标一多，\n注意力就被【切碎】，", seconds: 3 },
      { text: "每件都只做一点点，\n每件都做不完。", seconds: 3.5 },
      { text: "少，不是认输，", seconds: 2.5 },
      { text: "是把力气用在【【刀刃上】】。", seconds: 3 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "明年只定【【三件】】：", seconds: 2.5 },
      { text: "一件关于身体，", seconds: 2.5 },
      { text: "一件关于赚钱，", seconds: 2.5 },
      { text: "一件关于家人。", seconds: 2.5 },
      { text: "每件拆到每周能做的一步，\n小到【不可能失败】。", seconds: 4 },
      { text: "目标少了，\n【【行动反而多了】】。", seconds: 3 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "别再用清单的长度，\n证明自己的上进心。", seconds: 4 },
      { text: "年底能打勾的【【三件】】，\n胜过年初写满的一页。", seconds: 4 },
      { text: "贪多的人什么都想要，", seconds: 3 },
      { text: "最后【【什么都没留住】】。", seconds: 3 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "目标少了，【【行动才多】】。", seconds: 3 },
      { text: "三件就够，", seconds: 2.5 },
      { text: "【件件落地】。", seconds: 2.5 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
