import React from "react";
import { Composition } from "remotion";
import "./fonts";
import { EpisodeVideo, type EpisodeDef } from "./EpisodeVideo";
import { FPS, HEIGHT, WIDTH } from "./theme";
import { InkSample, NeonSample, PaperSample, inkTL, neonTL, paperTL } from "./samples";
import { pride } from "./episodes/pride";
import { pleasing } from "./episodes/pleasing";
import { inferiority } from "./episodes/inferiority";
import { anxiety } from "./episodes/anxiety";
import { regret } from "./episodes/regret";
import { solitude } from "./episodes/solitude";
import { humility } from "./episodes/humility";
import { procrastination } from "./episodes/procrastination";
import { revenge } from "./episodes/revenge";
import { nostalgia } from "./episodes/nostalgia";
import { age } from "./episodes/age";
import { friction } from "./episodes/friction";
import { perfect } from "./episodes/perfect";
import { doubt } from "./episodes/doubt";
import { appearance } from "./episodes/appearance";
import { social } from "./episodes/social";
import { glass } from "./episodes/glass";
import { love } from "./episodes/love";
import { control } from "./episodes/control";
import { burnout } from "./episodes/burnout";
import { emptiness } from "./episodes/emptiness";
import { fomo } from "./episodes/fomo";
import { intj } from "./episodes/intj";
import { intp } from "./episodes/intp";
import { entj } from "./episodes/entj";
import { entp } from "./episodes/entp";
import { infj } from "./episodes/infj";
import { infp } from "./episodes/infp";
import { enfj } from "./episodes/enfj";
import { enfp } from "./episodes/enfp";
import { istj } from "./episodes/istj";
import { isfj } from "./episodes/isfj";
import { estj } from "./episodes/estj";
import { esfj } from "./episodes/esfj";
import { istp } from "./episodes/istp";
import { isfp } from "./episodes/isfp";
import { estp } from "./episodes/estp";
import { esfp } from "./episodes/esfp";
import { desire } from "./episodes/desire";
import { identity } from "./episodes/identity";
import { circle } from "./episodes/circle";
import { pain } from "./episodes/pain";
import { direction } from "./episodes/direction";
import { leverage } from "./episodes/leverage";
import { schedule } from "./episodes/schedule";
import { emotion } from "./episodes/emotion";
import { separation } from "./episodes/separation";
import { attention } from "./episodes/attention";
import { envy } from "./episodes/envy";
import { boundary } from "./episodes/boundary";
import { body } from "./episodes/body";
import { review } from "./episodes/review";
import { alone } from "./episodes/alone";
import { longterm } from "./episodes/longterm";
import { three } from "./episodes/three";

// One composition per episode. Render with `npx remotion render src/index.ts <id>`.
const episodes: [string, EpisodeDef][] = [
  ["Three", three],
  ["LongTerm", longterm],
  ["Alone", alone],
  ["Review", review],
  ["Body", body],
  ["Boundary", boundary],
  ["Envy", envy],
  ["Attention", attention],
  ["Separation", separation],
  ["Emotion", emotion],
  ["Schedule", schedule],
  ["Leverage", leverage],
  ["Direction", direction],
  ["Pain", pain],
  ["Circle", circle],
  ["Identity", identity],
  ["Desire", desire],
  ["Esfp", esfp],
  ["Estp", estp],
  ["Isfp", isfp],
  ["Istp", istp],
  ["Esfj", esfj],
  ["Estj", estj],
  ["Isfj", isfj],
  ["Istj", istj],
  ["Enfp", enfp],
  ["Enfj", enfj],
  ["Infp", infp],
  ["Infj", infj],
  ["Entp", entp],
  ["Entj", entj],
  ["Intp", intp],
  ["Intj", intj],
  ["Fomo", fomo],
  ["Emptiness", emptiness],
  ["Burnout", burnout],
  ["Control", control],
  ["Love", love],
  ["Glass", glass],
  ["Social", social],
  ["Appearance", appearance],
  ["Doubt", doubt],
  ["Perfect", perfect],
  ["Friction", friction],
  ["Age", age],
  ["Nostalgia", nostalgia],
  ["Revenge", revenge],
  ["Procrastination", procrastination],
  ["Humility", humility],
  ["Solitude", solitude],
  ["Regret", regret],
  ["Anxiety", anxiety],
  ["Inferiority", inferiority],
  ["Pleasing", pleasing],
  ["Pride", pride],
];

export const Root: React.FC = () => (
  <>
    {episodes.map(([id, ep]) => (
      <Composition
        key={id}
        id={id}
        component={() => <EpisodeVideo ep={ep} />}
        durationInFrames={ep.timeline.totalFrames}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    ))}
    {/* style samples: one short script in three candidate looks */}
    <Composition id="SamplePaper" component={PaperSample} durationInFrames={paperTL.total} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="SampleInk" component={InkSample} durationInFrames={inkTL.total} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="SampleNeon" component={NeonSample} durationInFrames={neonTL.total} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
