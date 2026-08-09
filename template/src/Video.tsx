import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { ShotPlan } from "./scenePlan";
import plan from "./shots.json";
import { theme } from "./kit/theme";
import { ShotView } from "./shots/ShotView";
import { pickTransition, ShotTransition } from "./kit/transitions";

const data = plan as ShotPlan;

/** 整片预览合成（含音轨），逐镜头渲染时使用各 shot-N 合成。 */
export const Video = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const shot =
    data.shots.find((s) => time >= s.start && time < s.end) ??
    data.shots[data.shots.length - 1];
  if (!shot) {
    return <AbsoluteFill style={{ backgroundColor: "#000000" }} />;
  }
  const local = time - shot.start;
  const localFrame = Math.round(local * fps);
  const kind = pickTransition(shot.index);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.background }}>
      <ShotTransition frame={localFrame} fps={fps} duration={shot.end - shot.start} kind={kind}>
        <ShotView shot={shot} time={local} frame={localFrame} />
      </ShotTransition>
      <Audio src={staticFile("voice.mp3")} />
    </AbsoluteFill>
  );
};
