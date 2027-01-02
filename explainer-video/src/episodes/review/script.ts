// 《复盘》— 背光观察室 · 观察 No.60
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
      { text: "你工作了这么多年，", seconds: 2.5 },
      { text: "是经验丰富，", seconds: 2.5 },
      { text: "还是同一天，\n【【重复了很多遍】】？", seconds: 4 },
    ],
  },
  { id: "title", lines: [{ text: "复盘", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "同样的会，\n同样的错，", seconds: 3 },
      { text: "同样的【忙到深夜】。", seconds: 2.5 },
      { text: "项目结束，你长出一口气，", seconds: 3.5 },
      { text: "立刻【扑向下一件事】。", seconds: 3 },
      { text: "没人停下来问一句：", seconds: 2.5 },
      { text: "这次，到底哪里做对了，\n哪里又【【白忙了】】？", seconds: 4.5 },
    ],
  },
  {
    id: "concept",
    lines: [
      { text: "经验【不等于年数】。", seconds: 2.5 },
      { text: "做过，【【不等于学会】】。", seconds: 3 },
      { text: "真正的长进，\n发生在事后那【【十分钟】】：", seconds: 4 },
      { text: "写下来，", seconds: 2.5 },
      { text: "看清楚，", seconds: 2.5 },
      { text: "只改【一个动作】。", seconds: 2.5 },
      { text: "下一次，你才【不是从零开始】。", seconds: 3.5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "不复盘的人，\n每年都在交【【同一笔学费】】。", seconds: 4.5 },
      { text: "报价总漏一项，", seconds: 2.5 },
      { text: "沟通总晚一步，", seconds: 2.5 },
      { text: "情绪总在【同一个地方失控】。", seconds: 3.5 },
      { text: "不是你不努力，", seconds: 2.5 },
      { text: "是错误没有被记下来，\n就【【永远不会被改掉】】。", seconds: 4.5 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "复盘【不用复杂】。", seconds: 2.5 },
      { text: "睡前【【三行就够】】：", seconds: 2.5 },
      { text: "今天什么有效，", seconds: 2.5 },
      { text: "什么在浪费我，", seconds: 2.5 },
      { text: "明天【只改哪一件事】。", seconds: 3 },
      { text: "小到可笑，\n但每天都在【【进化】】。", seconds: 3.5 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "不复盘的努力，\n只是把同一天，", seconds: 4 },
      { text: "【【重复很多遍】】。", seconds: 2.5 },
      { text: "写下来，\n明天才算【新的一天】。", seconds: 3.5 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
