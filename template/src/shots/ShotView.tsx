import { AbsoluteFill, useVideoConfig } from "remotion";
import type { ShotItem, ShotPlan } from "../scenePlan";
import plan from "../shots.json";
import { theme } from "../kit/theme";
import { Background } from "../kit/Background";
import { ThemeDecor } from "../kit/ThemeDecor";
import { SrtCaptions } from "../kit/SrtCaptions";
import { SceneStage } from "../scenes/SceneStage";

const data = plan as ShotPlan;

/** 单镜头画面视图（时间轴为镜头内局部时间）。预览与逐镜头渲染共用，保证一致。 */
export const ShotView = ({
  shot,
  time,
  frame,
}: {
  shot: ShotItem;
  time: number;
  frame: number;
}) => {
  const globalProgress = Math.min(1, Math.max(0, (shot.start + time) / data.duration));
  const activeCue =
    shot.cues.find((c) => time >= c.start - shot.start && time < c.end - shot.start) ??
    null;
  const showCaptions = shot.cues.length > 1 && activeCue !== null;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.background }}>
      <Background frame={frame} />
      <ThemeDecor frame={frame} tags={shot.tags} />
      <SceneStage shot={shot} time={time} frame={frame} />
      {showCaptions && activeCue ? (
        <SrtCaptions
          cue={activeCue}
          progress={(time - (activeCue.start - shot.start)) / (activeCue.end - activeCue.start)}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          bottom: 96,
          left: 120,
          right: 120,
          height: 10,
          borderRadius: 5,
          backgroundColor: "rgba(255,255,255,0.15)",
        }}
      >
        <div
          style={{
            width: `${globalProgress * 100}%`,
            height: "100%",
            borderRadius: 5,
            backgroundColor: theme.primary,
            boxShadow: `0 0 16px ${theme.primary}99`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
