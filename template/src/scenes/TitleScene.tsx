import { Easing, interpolate } from "remotion";
import type { SceneRenderProps } from "./types";

export const TitleScene = ({ cue, time, props }: SceneRenderProps) => {
  const kicker = (props?.kicker as string | undefined) ?? "VIBE MOTION";
  const t0 = cue.start + 0.15;
  const kickerIn = interpolate(time, [t0, t0 + 0.4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const titleIn = interpolate(time, [t0 + 0.18, t0 + 0.62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.5)),
  });
  const drift = interpolate(time, [cue.start, cue.end], [0, 16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 90px",
      }}
    >
      <div
        style={{
          opacity: kickerIn,
          letterSpacing: 10,
          fontSize: 30,
          fontWeight: 700,
          color: "#8fb0ff",
          marginBottom: 28,
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          transform: `translateY(${drift}px) scale(${0.92 + 0.08 * titleIn})`,
          opacity: titleIn,
          fontFamily: "'Microsoft YaHei', sans-serif",
          fontSize: 78,
          lineHeight: 1.3,
          fontWeight: 800,
          color: "#ffffff",
          textAlign: "center",
          textShadow: "0 10px 50px rgba(0,0,0,0.45)",
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};