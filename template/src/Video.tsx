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
import { Caption } from "./Caption";

const data = cues as Cues;

export const Video = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const cue = data.cues.find((c) => time >= c.start && time < c.end) ?? null;
  const progress = Math.min(1, Math.max(0, time / data.duration));

  return (
    <AbsoluteFill style={{ backgroundColor: "#0b0f1c" }}>
      <Background frame={frame} />
      {cue ? <Caption key={cue.index} cue={cue} time={time} /> : null}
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