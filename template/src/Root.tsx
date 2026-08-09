import { Composition } from "remotion";
import type { ShotPlan } from "./scenePlan";
import plan from "./shots.json";
import { Video } from "./Video";
import { Shot } from "./shots/Shot";

const data = plan as ShotPlan;

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="TalkVideo"
        component={Video}
        durationInFrames={Math.max(1, Math.round(data.duration * data.fps))}
        fps={data.fps}
        width={data.width}
        height={data.height}
      />
      {data.shots.map((shot) => (
        <Composition
          key={shot.id}
          id={`shot-${shot.id}`}
          component={Shot}
          durationInFrames={Math.max(1, Math.round((shot.end - shot.start) * data.fps))}
          fps={data.fps}
          width={data.width}
          height={data.height}
          defaultProps={{ shot }}
        />
      ))}
    </>
  );
};
