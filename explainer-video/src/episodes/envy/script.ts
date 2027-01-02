// 《羡慕》— 背光观察室 · 观察 No.52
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
      { text: "你羡慕的那个人，", seconds: 2.5 },
      { text: "他的苦，\n你【【愿意吃吗】】？", seconds: 4 },
    ],
  },
  { id: "title", lines: [{ text: "羡慕", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "刷到他【身材好】，\n你羡慕。", seconds: 3.5 },
      { text: "刷到她不上班、【到处旅行】，\n你也羡慕。", seconds: 4.5 },
      { text: "你关掉手机，", seconds: 2.5 },
      { text: "觉得自己的日子，\n【【哪哪都不对】】。", seconds: 4 },
    ],
  },
  {
    id: "concept",
    lines: [
      { text: "羡慕有个毛病：", seconds: 2.5 },
      { text: "它【只看结果】，\n【【不看账单】】。", seconds: 3.5 },
      { text: "他身材好，\n是【三年没吃过一顿放纵餐】。", seconds: 4.5 },
      { text: "她自由职业，\n是【熬过两年没收入】。", seconds: 4 },
      { text: "你只看见【台上的光】，\n没看见【【台下摔的跤】】。", seconds: 4.5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "所以羡慕之前，\n先问自己一句：", seconds: 3.5 },
      { text: "【【他的苦，我愿意吃吗？】】", seconds: 3.5 },
      { text: "愿意，就别光羡慕，\n【去吃那个苦】。", seconds: 4 },
      { text: "不愿意，也没关系——", seconds: 3 },
      { text: "那就【放下羡慕】，\n【【好好过自己的日子】】。", seconds: 4.5 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "真正让人难受的，", seconds: 2.5 },
      { text: "从来不是【别人过得好】，", seconds: 3 },
      { text: "是你拿别人的结果，\n【【惩罚自己的过程】】。", seconds: 4.5 },
      { text: "把账单看全了，", seconds: 2.5 },
      { text: "羡慕要么【【变成行动】】，\n要么【自己就散了】。", seconds: 4 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "你羡慕的生活，\n都有你【【吃不了的苦】】。", seconds: 4.5 },
      { text: "【看全账单】，再决定要不要。", seconds: 3.5 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
