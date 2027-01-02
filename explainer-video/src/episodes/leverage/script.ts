// 《杠杆》— 背光观察室 · 观察 No.39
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
      { text: "为什么有的人\n一天只工作【【四小时】】，", seconds: 4 },
      { text: "赚的却比你加班【【一个月】】还多？", seconds: 4 },
    ],
  },
  { id: "title", lines: [{ text: "杠杆", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "你按小时【卖时间】，", seconds: 3 },
      { text: "停下来，收入就【【停下来】】。", seconds: 3.5 },
      { text: "他写的东西、拍的视频，", seconds: 3 },
      { text: "在他【【睡觉】】的时候，\n还在替他工作。", seconds: 4 },
      { text: "差距不在努力，", seconds: 2.5 },
      { text: "在【【杠杆】】。", seconds: 2.5 },
    ],
  },
  {
    id: "naval",
    lines: [
      { text: "硅谷投资人纳瓦尔\n把杠杆分成【【四种】】：", seconds: 4.5 },
      { text: "劳动力，要【管人】；", seconds: 2.5 },
      { text: "资本，要【借钱】；", seconds: 2.5 },
      { text: "这两样，\n都需要【【别人点头】】。", seconds: 3.5 },
      { text: "但代码和媒体【【不用】】——", seconds: 3 },
      { text: "你写一次、发一次，", seconds: 2.5 },
      { text: "它就能被复制【【一万次】】，\n成本几乎为零。", seconds: 4.5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "普通人没有资本雇人，", seconds: 3 },
      { text: "但人人都有【【手机和账号】】。", seconds: 3.5 },
      { text: "一条内容发出去，", seconds: 2.5 },
      { text: "睡觉时【有人看】，\n旅行时【有人买】。", seconds: 4 },
      { text: "这不是运气，", seconds: 2.5 },
      { text: "是你终于让时间，\n开始为你【【复利】】。", seconds: 4.5 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "所以别只问：\n我今天【多努力】了？", seconds: 3.5 },
      { text: "要问：我今天做的事，", seconds: 3 },
      { text: "明天还能不能\n【【继续为我工作】】？", seconds: 4 },
      { text: "不能的，是【消耗】；", seconds: 3 },
      { text: "能的，才是【【资产】】。", seconds: 3.5 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "先做一个\n【【不需要许可的杠杆】】，", seconds: 4.5 },
      { text: "再谈其他。", seconds: 3 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
