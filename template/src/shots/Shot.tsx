import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { ShotItem } from "../scenePlan";
import { ShotView } from "./ShotView";
import { pickTransition, ShotTransition } from "../kit/transitions";
import { theme } from "../kit/theme";

/** 镜头独立 Composition：无音轨，1080x1920@30fps，自带入场/出场转场。 */
export const Shot = ({ shot }: { shot: ShotItem }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const kind = pickTransition(shot.index);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.background }}>
      <ShotTransition frame={frame} fps={fps} duration={shot.end - shot.start} kind={kind}>
        <ShotView shot={shot} time={time} frame={frame} />
      </ShotTransition>
    </AbsoluteFill>
  );
};
