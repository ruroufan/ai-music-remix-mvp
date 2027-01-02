// 《欲望》— 背光观察室 · 观察 No.23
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
    lines: [{ text: "你有没有发现，你最想要的东西，\n恰恰是你【【最不快乐的来源】】？", seconds: 7 }],
  },
  { id: "title", lines: [{ text: "欲望", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "深夜，你刷到别人【升职】、【买房】、【环游世界】。", seconds: 5.5 },
      { text: "你关掉手机，心里【堵得慌】。", seconds: 3.5 },
      { text: "明明今天什么都没发生，\n你却觉得【【自己输了】】。", seconds: 5 },
    ],
  },
  {
    id: "naval",
    lines: [
      { text: "硅谷投资人纳瓦尔说过一句话：", seconds: 4 },
      { text: "欲望，是你和自己签下的一份【合同】。", seconds: 4.5 },
      { text: "合同上写着：在得到它之前，\n我【【不快乐】】。", seconds: 5 },
      { text: "你签的每一份合同，\n都在把你的快乐，【【推迟】】到一个还没到的日子。", seconds: 6.5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "想要更多钱，\n于是现在的收入成了【【痛苦】】。", seconds: 4.5 },
      { text: "想要更好的身材，\n于是镜子成了【【敌人】】。", seconds: 4.5 },
      { text: "想要被所有人喜欢，\n于是每一句评价都是【【审判】】。", seconds: 5 },
      { text: "不是目标有问题，\n是你把幸福，【【抵押给了未来】】。", seconds: 5.5 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "真正自由的人，不是没有欲望，\n而是【【只签自己愿意签的合同】】。", seconds: 6.5 },
      { text: "一次只选一个，\n其余的，看见了，笑笑，【【放下】】。", seconds: 6 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "快乐不是得到之后的事，\n是签合同之前，你就可以【【决定】】的事。", seconds: 7 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
