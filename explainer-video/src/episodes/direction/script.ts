// 《方向》— 背光观察室 · 观察 No.27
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
      { text: "为什么有的人越努力越【【迷茫】】，", seconds: 4 },
      { text: "有的人慢慢走，\n却走得【【很远】】？", seconds: 4 },
    ],
  },
  { id: "title", lines: [{ text: "方向", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "你每天忙到深夜，\n清单划掉【一长串】。", seconds: 4.5 },
      { text: "可一年过去，\n你站在【原地】问自己：", seconds: 4 },
      { text: "【【我到底在往哪走？】】", seconds: 3.5 },
      { text: "忙，成了最体面的【【迷路】】。", seconds: 4.5 },
    ],
  },
  {
    id: "naval",
    lines: [
      { text: "纳瓦尔说，人生最重要的不是速度，\n是【【方向】】。", seconds: 5.5 },
      { text: "判断力，\n是这个时代【【最贵的资产】】。", seconds: 4.5 },
      { text: "选对方向，\n慢一点也是【前进】；", seconds: 4 },
      { text: "选错方向，\n快一点只是【【更快地远离】】。", seconds: 4.5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "努力可以外包，\n【【判断不能】】。", seconds: 4 },
      { text: "别人能替你干活，", seconds: 2.5 },
      { text: "但没人能替你决定，\n【【什么值得干】】。", seconds: 4.5 },
      { text: "在错误的路上狂奔，", seconds: 3 },
      { text: "是成年人最【【隐蔽的浪费】】。", seconds: 4.5 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "所以，定期【【停下来】】。", seconds: 3.5 },
      { text: "抬头看一眼【地图】，再低头赶路。", seconds: 4.5 },
      { text: "方向对了，", seconds: 2.5 },
      { text: "时间会站在【【你这边】】。", seconds: 4 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "方向对了，\n【【慢一点也没关系】】。", seconds: 5.5 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
