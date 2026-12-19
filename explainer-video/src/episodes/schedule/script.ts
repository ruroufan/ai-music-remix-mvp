// 《时间》— 背光观察室 · 观察 No.48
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
      { text: "你不是【没时间】，", seconds: 3 },
      { text: "你是没把【【自己】】，\n排进日程。", seconds: 4.5 },
    ],
  },
  { id: "title", lines: [{ text: "时间", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "早上醒来，\n先回【别人的消息】；", seconds: 3.5 },
      { text: "白天，忙【别人的事】；", seconds: 3 },
      { text: "晚上累瘫了，\n刷【两小时手机】。", seconds: 3.5 },
      { text: "一天就这么【【没了】】——", seconds: 3 },
      { text: "你说你没时间，", seconds: 2.5 },
      { text: "可你的时间，\n【【全给了别人】】。", seconds: 4 },
    ],
  },
  {
    id: "concept",
    lines: [
      { text: "每个人的一天，\n都是【【二十四小时】】。", seconds: 4 },
      { text: "区别只在，日程表上，\n写了【【谁的名字】】。", seconds: 4.5 },
      { text: "工作排进去了，", seconds: 2.5 },
      { text: "别人排进去了，", seconds: 2.5 },
      { text: "唯独你自己，\n【【排在最后】】，", seconds: 3.5 },
      { text: "剩多少，算多少。", seconds: 3 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "播客里反复讲一个【顺序】：", seconds: 3.5 },
      { text: "先把【运动】、【阅读】、【独处】，", seconds: 3.5 },
      { text: "【【写进日历】】，", seconds: 2.5 },
      { text: "再让其他事，来【填空】。", seconds: 3.5 },
      { text: "时间不是挤出来的，", seconds: 3 },
      { text: "是【【排】】出来的。", seconds: 3 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "你不排，", seconds: 2.5 },
      { text: "就有人，【【替你排】】。", seconds: 3 },
      { text: "你的【老板】排，", seconds: 2.5 },
      { text: "你的【手机】排，", seconds: 2.5 },
      { text: "别人的【期待】排。", seconds: 2.5 },
      { text: "最后被排掉的，", seconds: 2.5 },
      { text: "永远是【【你自己】】。", seconds: 3.5 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "从今天开始，", seconds: 2.5 },
      { text: "先把自己，\n【【排进日程里】】。", seconds: 4.5 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
