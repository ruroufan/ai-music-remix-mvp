// 《情绪》— 背光观察室 · 观察 No.49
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
      { text: "为什么同一句话，", seconds: 3 },
      { text: "有人听完【一笑而过】，", seconds: 3 },
      { text: "有人却当场【【爆炸】】？", seconds: 3.5 },
    ],
  },
  { id: "title", lines: [{ text: "情绪", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "领导一句话，\n你一整天都在【回放】。", seconds: 4 },
      { text: "伴侣一个语气，\n你立刻【翻旧账】。", seconds: 4 },
      { text: "路上被加塞，\n你恨不得【追上去理论】。", seconds: 4 },
      { text: "事都不大，", seconds: 2.5 },
      { text: "可你的情绪，\n【【先替你做了决定】】。", seconds: 4 },
    ],
  },
  {
    id: "concept",
    lines: [
      { text: "情绪稳定的人，\n不是【没有情绪】。", seconds: 4 },
      { text: "是情绪来了，\n先【【停三秒】】。", seconds: 4 },
      { text: "播客里讲过一个练习：", seconds: 3 },
      { text: "生气时，\n先给情绪【起个名字】——", seconds: 3.5 },
      { text: "「我现在，是【【被冒犯了】】。」", seconds: 4 },
      { text: "光是说出名字，", seconds: 2.5 },
      { text: "心里的火，\n就【【降了一半】】。", seconds: 3.5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "再问自己一句：", seconds: 2.5 },
      { text: "这件事，\n【【一年后还重要吗】】？", seconds: 4 },
      { text: "大多数让你【爆炸】的事，", seconds: 3 },
      { text: "一年后，\n你连想都【【想不起来】】。", seconds: 4 },
      { text: "稳定不是【压抑】，", seconds: 2.5 },
      { text: "是给情绪，留一个【【出口】】，", seconds: 3.5 },
      { text: "和一段【【距离】】。", seconds: 3 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "你控制不了\n【别人说什么】，", seconds: 3.5 },
      { text: "但你能决定，", seconds: 2.5 },
      { text: "这句话在你心里，\n【【住多久】】。", seconds: 4 },
      { text: "停三秒，不是【认输】，", seconds: 3 },
      { text: "是把【【方向盘】】，\n拿回自己手里。", seconds: 4.5 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "情绪稳定不是天生的，", seconds: 3 },
      { text: "是每一次【【停三秒】】，\n练出来的。", seconds: 4.5 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
