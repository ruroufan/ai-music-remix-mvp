// 《身体》— 背光观察室 · 观察 No.59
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
      { text: "你昨晚，", seconds: 2.5 },
      { text: "【【几点睡的】】？", seconds: 3 },
    ],
  },
  { id: "title", lines: [{ text: "身体", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "凌晨一点，你还在刷手机。", seconds: 3.5 },
      { text: "早上靠咖啡【硬撑】，", seconds: 3 },
      { text: "中午【随便对付一口】，", seconds: 3 },
      { text: "晚上累得【什么都不想做】。", seconds: 3.5 },
      { text: "你以为自己在拼命赚钱，", seconds: 3.5 },
      { text: "其实你在【【拿本金】】，\n【换利息】。", seconds: 4 },
    ],
  },
  {
    id: "concept",
    lines: [
      { text: "赚钱、梦想、陪家人，", seconds: 3 },
      { text: "全都要靠【【一副身体】】去兑现。", seconds: 3.5 },
      { text: "播客里反复讲：", seconds: 2.5 },
      { text: "睡眠、运动、吃饭，\n这三件事的优先级，", seconds: 4 },
      { text: "比任何【赚钱技巧】都高。", seconds: 3 },
      { text: "身体是【【唯一的本金】】，\n健康，是它给你的利息。", seconds: 5 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "熬夜赚的钱，\n最后都【还给医院】，", seconds: 3.5 },
      { text: "【【还带利息】】。", seconds: 2.5 },
      { text: "年轻时透支的，", seconds: 2.5 },
      { text: "中年时一笔一笔，\n【连本带利】收回去。", seconds: 4 },
      { text: "到那时你才发现，", seconds: 2.5 },
      { text: "最贵的不是房，\n是【【病床】】。", seconds: 3.5 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "把身体【当资产经营】，\n不用多复杂。", seconds: 4 },
      { text: "今晚【早睡半小时】，", seconds: 2.5 },
      { text: "明天【多走几步路】，", seconds: 2.5 },
      { text: "【好好吃一顿饭】。", seconds: 2.5 },
      { text: "每天存一点，", seconds: 2.5 },
      { text: "别等透支了，\n才想起来【【还款】】。", seconds: 3.5 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "身体是唯一的本金，\n健康是利息。", seconds: 4 },
      { text: "先保住本金，\n人生才有【【复利】】。", seconds: 4 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
