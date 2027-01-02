// 《课题分离》— 背光观察室 · 观察 No.50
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
      { text: "你有没有为了别人一句话，", seconds: 3.5 },
      { text: "在心里【【排练了一整晚】】？", seconds: 3.5 },
    ],
  },
  { id: "title", lines: [{ text: "课题分离", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "同事一个【眼神】，\n你猜他是不是对你有意见。", seconds: 4.5 },
      { text: "朋友【没回消息】，\n你想自己是不是说错了话。", seconds: 4.5 },
      { text: "发一条【动态】，\n先想谁会怎么看。", seconds: 4 },
      { text: "你没做错什么，", seconds: 2.5 },
      { text: "却一直在\n【【为别人的心情打工】】。", seconds: 4 },
    ],
  },
  {
    id: "concept",
    lines: [
      { text: "《被讨厌的勇气》里有个词，\n叫【【课题分离】】。", seconds: 4.5 },
      { text: "别人怎么看你，\n是【他的课题】。", seconds: 3.5 },
      { text: "你怎么活，\n是【你的课题】。", seconds: 3.5 },
      { text: "内耗的本质，", seconds: 2.5 },
      { text: "是【【替别人做课题】】——", seconds: 3.5 },
      { text: "猜他怎么想，怕他不满意，", seconds: 3.5 },
      { text: "还为他的【情绪负责】。", seconds: 3.5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "你控制不了【别人的评价】，", seconds: 3 },
      { text: "就像你控制不了【【天气】】。", seconds: 3 },
      { text: "但你可以决定，", seconds: 2.5 },
      { text: "要不要【带伞】，要不要【出门】。", seconds: 3.5 },
      { text: "把别人的课题【【还回去】】，", seconds: 3 },
      { text: "不是【冷漠】，", seconds: 2.5 },
      { text: "是把自己的力气，", seconds: 2.5 },
      { text: "用回【【自己的人生】】。", seconds: 3 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "真正自由的人，", seconds: 2.5 },
      { text: "不是【不在乎任何人】，", seconds: 3 },
      { text: "而是【【分得清】】：", seconds: 2.5 },
      { text: "谁的感受，【谁负责】；", seconds: 3 },
      { text: "谁的人生，【【谁做主】】。", seconds: 3 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "别人的评价，\n是【他的人生课题】。", seconds: 4 },
      { text: "你的人生，\n【【不用交给他批改】】。", seconds: 4.5 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
