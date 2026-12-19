// 《圈子》— 背光观察室 · 观察 No.25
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
      { text: "你有没有想过，\n你的收入、情绪和眼界，", seconds: 4 },
      { text: "可能早就被【【五个人】】决定了？", seconds: 4 },
    ],
  },
  { id: "title", lines: [{ text: "圈子", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "你想努力，朋友说：\n卷什么，【躺平吧】。", seconds: 4.5 },
      { text: "你想改变，身边人笑你：\n你能【坚持几天】？", seconds: 4.5 },
      { text: "慢慢地，你也开始觉得，\n【【算了】】，这样也挺好。", seconds: 5 },
    ],
  },
  {
    id: "rohn",
    lines: [
      { text: "企业家吉姆·罗恩留下一句话：", seconds: 4 },
      { text: "你是你最常相处的五个人的\n【【平均值】】。", seconds: 5 },
      { text: "他们的口头禅，\n会变成你的【口头禅】。", seconds: 4 },
      { text: "他们的上限，\n会变成你的【【天花板】】。", seconds: 4.5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "不是他们坏，\n是人天生会【同步】。", seconds: 4 },
      { text: "和抱怨的人待久了，\n你看什么都【【不顺眼】】。", seconds: 4.5 },
      { text: "和行动的人待久了，\n你【【不好意思原地不动】】。", seconds: 5 },
      { text: "环境不说话，\n但它一直在【【塑造你】】。", seconds: 4.5 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "你不需要绝交，\n只需要重新分配【【时间】】。", seconds: 5 },
      { text: "把时间留给【让你想变好的人】，", seconds: 3.5 },
      { text: "哪怕那个人，\n只在书里、【【只在屏幕里】】。", seconds: 5 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "想改变人生，\n先看看你【【把时间给了谁】】。", seconds: 6 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
