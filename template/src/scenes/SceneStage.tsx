import { AbsoluteFill, interpolate } from "remotion";
import type { ScenePlan } from "../scenePlan";
import { TitleScene } from "./TitleScene";
import { KeywordScene } from "./KeywordScene";
import { ListScene } from "./ListScene";
import { DataScene } from "./DataScene";
import { FlowScene } from "./FlowScene";
import { QuoteScene } from "./QuoteScene";
import { SpotlightScene } from "./SpotlightScene";

const REGISTRY = {
  title: TitleScene,
  keyword: KeywordScene,
  list: ListScene,
  data: DataScene,
  flow: FlowScene,
  quote: QuoteScene,
  spotlight: SpotlightScene,
} as const;

export const SceneStage = ({ scene, time, frame }: { scene: ScenePlan; time: number; frame: number }) => {
  const Scene = REGISTRY[scene.scene];
  const fadeIn = interpolate(time, [scene.cue.start, scene.cue.start + 0.18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(time, [scene.cue.end - 0.22, scene.cue.end], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zoom = interpolate(time, [scene.cue.start, scene.cue.end], [1.035, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut), transform: `scale(${zoom})` }}>
      <Scene cue={scene.cue} time={time} frame={frame} props={scene.props} />
    </AbsoluteFill>
  );
};
