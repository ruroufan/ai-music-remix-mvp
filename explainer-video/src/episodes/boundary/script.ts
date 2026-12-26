// 《边界感》— 背光观察室 · 观察 No.58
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
      { text: "你最近一次，", seconds: 2.5 },
      { text: "【【想拒绝却答应了】】，\n是什么事？", seconds: 4.5 },
    ],
  },
  { id: "title", lines: [{ text: "边界感", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "同事说，帮个忙吧。", seconds: 3 },
      { text: "朋友说，就这一次。", seconds: 3 },
      { text: "你嘴上说好，\n心里【【已经累了】】。", seconds: 3.5 },
      { text: "晚上回到家，\n【自己的事一件没做】，", seconds: 4 },
      { text: "别人的事，\n倒【【排满了你的周末】】。", seconds: 4 },
    ],
  },
  {
    id: "concept",
    lines: [
      { text: "边界感【不是冷漠】，", seconds: 2.5 },
      { text: "是把自己的时间，\n【【当回事】】。", seconds: 3.5 },
      { text: "你每答应一件不想做的事，\n就在【【拒绝一件真正重要的事】】。", seconds: 5 },
      { text: "时间就这么多，", seconds: 2.5 },
      { text: "给了别人，\n就【没了自己的】。", seconds: 3.5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "学会说不，\n【不用解释太多】。", seconds: 3.5 },
      { text: "「【【这次不行】】」，\n就够了。", seconds: 3.5 },
      { text: "解释越多，\n越像在【请求批准】。", seconds: 3.5 },
      { text: "真正尊重你的人，\n【听得懂一句不行】。", seconds: 4 },
      { text: "听不懂的人，\n你【【解释十句也没用】】。", seconds: 4 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "【【善良不是随叫随到】】。", seconds: 3.5 },
      { text: "你先把【自己排进人生】，", seconds: 3 },
      { text: "剩下的时间，\n再分给世界。", seconds: 3.5 },
      { text: "拒绝【不是把人推开】，", seconds: 3 },
      { text: "是给重要的人和事，\n【【留出位置】】。", seconds: 4 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "不会拒绝的人，\n时间【【永远是别人的】】。", seconds: 4.5 },
      { text: "【先留给自己】，\n再分给世界。", seconds: 3.5 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
