import { Composition } from "remotion";
import cues from "./cues.json";
import type { Cues } from "./types";
import { Video } from "./Video";

const data = cues as Cues;

export const RemotionRoot = () => {
  return (
    <Composition
      id="TalkVideo"
      component={Video}
      durationInFrames={Math.max(1, Math.round(data.duration * data.fps))}
      fps={data.fps}
      width={data.width}
      height={data.height}
    />
  );
};