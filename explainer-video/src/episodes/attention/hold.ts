import { stickPose } from "../desire/contract";

// both hands up in front of the chest, holding the phone
export const HOLD = { l: { x: 22, y: 60 }, r: { x: 44, y: 58 } };
export const phoneAt = (x: number, floor: number, s: number, sit = 0) => {
  const p = stickPose({ x, floor, s, sit, handL: HOLD.l, handR: HOLD.r });
  return { x: p.shoulder.x + 34 * s, y: p.shoulder.y + 50 * s, head: p.head, pose: p };
};
