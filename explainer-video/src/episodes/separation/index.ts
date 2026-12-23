import type React from "react";
import type { SceneProps } from "../../types";
import { episode, brand } from "./episode";
import { timeline } from "./timing";
import { backlitLookFx } from "../../channels/backlit/look";
import { HookScene } from "./scenes/HookScene";
import { TitleScene } from "./scenes/TitleScene";
import { EverydayScene } from "./scenes/EverydayScene";
import { ConceptScene } from "./scenes/ConceptScene";
import { ExpandScene } from "./scenes/ExpandScene";
import { TurnScene } from "./scenes/TurnScene";
import { EndingScene } from "./scenes/EndingScene";

const scenes: Record<string, React.FC<SceneProps>> = {
  hook: HookScene,
  title: TitleScene,
  everyday: EverydayScene,
  concept: ConceptScene,
  expand: ExpandScene,
  turn: TurnScene,
  ending: EndingScene,
};

export const separation = { data: episode, timeline, scenes, look: backlitLookFx, brand };
