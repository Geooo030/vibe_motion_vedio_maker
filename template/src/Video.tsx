import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import cues from "./cues.json";
import type { Cues } from "./types";
import { Background } from "./Background";
import { buildScenePlan } from "./scenePlan";
import { SceneStage } from "./scenes/SceneStage";

const data = cues as Cues;
const plan = buildScenePlan(data.cues);

export const Video = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const scene = plan.find((p) => time >= p.cue.start && time < p.cue.end) ?? null;
  const progress = Math.min(1, Math.max(0, time / data.duration));

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f1c" }}>
      <Background frame={frame} />
      {scene ? <SceneStage key={scene.cue.index} scene={scene} time={time} frame={frame} /> : null}
      <Audio src={staticFile("voice.mp3")} />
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
            width: `${progress * 100}%`,
            height: "100%",
            borderRadius: 5,
            backgroundColor: "#5b8cff",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
