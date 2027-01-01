// 《长期主义》— 背光观察室 · 观察 No.62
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
      { text: "你有没有发现，", seconds: 2.5 },
      { text: "越想快点成功的人，", seconds: 2.5 },
      { text: "往往【【越早放弃】】？", seconds: 3 },
    ],
  },
  { id: "title", lines: [{ text: "长期主义", seconds: 3.5 }] },
  {
    id: "everyday",
    lines: [
      { text: "健身一周，\n就想看见腹肌。", seconds: 3 },
      { text: "做账号一个月，\n就想粉丝过万。", seconds: 3 },
      { text: "存钱没几天，\n就嫌利息太少。", seconds: 3 },
      { text: "没有立刻回报，\n你就【怀疑方向错了】，", seconds: 3.5 },
      { text: "然后换一条路，\n【【重新开始】】。", seconds: 3 },
    ],
  },
  {
    id: "concept",
    lines: [
      { text: "大多数人，\n【高估一年的变化】，", seconds: 3 },
      { text: "【【低估十年的复利】】。", seconds: 3 },
      { text: "长期主义【不是熬时间】，", seconds: 3 },
      { text: "是选一件对的事，\n每天推进【一点点】，", seconds: 3.5 },
      { text: "不被短期波动带跑。", seconds: 2.5 },
      { text: "慢不是拖延，", seconds: 2.5 },
      { text: "是方向对了之后，【【不慌】】。", seconds: 3 },
    ],
  },
  {
    id: "expand",
    lines: [
      { text: "健身、读书、做账号、存钱，\n全是这个道理。", seconds: 4 },
      { text: "前期什么都看不见，", seconds: 2.5 },
      { text: "努力全埋在地底下【【长根】】。", seconds: 3 },
      { text: "真正拉开差距的，\n是没人看的时候，", seconds: 3.5 },
      { text: "你【还在做】。", seconds: 2.5 },
      { text: "热度退了，\n日常还在的人，", seconds: 3 },
      { text: "最后都【【走得很远】】。", seconds: 3 },
    ],
  },
  {
    id: "turn",
    lines: [
      { text: "别再问【多久能成功】。", seconds: 2.5 },
      { text: "先问这件事，\n你愿不愿意【【做十年】】。", seconds: 3.5 },
      { text: "愿意，就别天天称体重，\n别天天数粉丝。", seconds: 4 },
      { text: "把动作做对，\n把日子过稳，", seconds: 3 },
      { text: "时间会替你，\n【【把雪球滚大】】。", seconds: 3.5 },
    ],
  },
  {
    id: "ending",
    lines: [
      { text: "慢，【【就是快】】。", seconds: 2.5 },
      { text: "长期主义不拼爆发，\n拼【复利】。", seconds: 3.5 },
      { text: "你坚持的每一天，\n都在【替未来赚钱】。", seconds: 3.5 },
      { text: channel.signoff, seconds: 6 }, // end card: the channel sign-off
    ],
  },
];
