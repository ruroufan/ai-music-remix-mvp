// 《身份》— 背光观察室 · 观察 No.24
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
    lines: [{ text: "为什么你下了一百次【【决心】】，\n最后还是变回【原来的样子】？", seconds: 7 }],
  },
  { id: "title", lines: [{ text: "身份", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "你说要早起，闹钟响了，你【按掉】。", seconds: 4 },
      { text: "你说要读书，手机一亮，\n你又【刷到半夜】。", seconds: 4.5 },
      { text: "不是你不努力，\n是你一直在用【【旧的自己】】，做新的事。", seconds: 6 },
    ],
  },
  {
    id: "clear",
    lines: [
      { text: "《原子习惯》的作者詹姆斯·克利尔说：", seconds: 4 },
      { text: "真正的改变，不是先改变行为，\n而是先改变【【身份】】。", seconds: 5.5 },
      { text: "每一个行动，都是一次【【投票】】，\n投给你想成为的【那种人】。", seconds: 7 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "想戒烟的人说「我在戒烟」，\n他还在和烟【斗争】。", seconds: 5 },
      { text: "而说「我不抽烟」的人，\n【【根本不需要斗争】】。", seconds: 4.5 },
      { text: "想跑步的人靠【意志力】，\n跑者靠的是：【【我就是会出门跑步的人】】。", seconds: 7 },
      { text: "行为会背叛你，\n【【身份不会】】。", seconds: 4.5 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "所以别再问：我要做什么？", seconds: 3.5 },
      { text: "先问：我想成为【【什么样的人】】？", seconds: 4 },
      { text: "然后用最小的行动，\n一次次给那个【【身份】】投票。", seconds: 6 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "你不是靠决心改变的，\n你是靠【【成为另一种人】】改变的。", seconds: 6.5 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
