import { AbsoluteFill, interpolate } from "remotion";
import type { ShotItem } from "../scenePlan";
import { TitleScene } from "./TitleScene";
import { KeywordScene } from "./KeywordScene";
import { ListScene } from "./ListScene";
import { DataScene } from "./DataScene";
import { MetricRowScene } from "./MetricRowScene";
import { CompareScene } from "./CompareScene";
import { FlowScene } from "./FlowScene";
import { QuoteScene } from "./QuoteScene";
import { SpotlightScene } from "./SpotlightScene";

const REGISTRY = {
  title: TitleScene,
  keyword: KeywordScene,
  list: ListScene,
  data: DataScene,
  metricrow: MetricRowScene,
  compare: CompareScene,
  flow: FlowScene,
  quote: QuoteScene,
  spotlight: SpotlightScene,
} as const;

/**
 * 场景舞台：按镜头渲染对应场景，time 为镜头内局部时间（秒）。
 * 多句合并的镜头内，透明度跟随当前正在播报的句。
 */
export const SceneStage = ({
  shot,
  time,
  frame,
}: {
  shot: ShotItem;
  time: number;
  frame: number;
}) => {
  const Scene = REGISTRY[shot.scene];
  const cues = shot.cues;
  const active =
    cues.find((c) => time >= c.start - shot.start && time < c.end - shot.start) ??
    cues[0];
  if (!active) return null;

  const cueStart = active.start - shot.start;
  const cueEnd = active.end - shot.start;
  const fadeIn = interpolate(time, [cueStart, cueStart + 0.16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(time, [cueEnd - 0.2, cueEnd], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
      <Scene
        cue={active}
        time={time}
        frame={frame}
        props={shot.props}
        shotStart={shot.start}
      />
    </AbsoluteFill>
  );
};
