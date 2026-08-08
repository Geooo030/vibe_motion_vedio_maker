import { Easing, interpolate } from "remotion";
import type { SceneRenderProps } from "./types";

export const SpotlightScene = ({ cue, time }: SceneRenderProps) => {
  const sweep = interpolate(time, [cue.start, cue.end], [-0.4, 1.1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const p = interpolate(time, [cue.start + 0.1, cue.start + 0.42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const x = sweep * 100;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 100px",
      }}
    >
      <div
        style={{
          fontFamily: "'Microsoft YaHei', sans-serif",
          fontSize: 82,
          lineHeight: 1.4,
          fontWeight: 800,
          color: "#ffffff",
          textAlign: "center",
          textShadow: "0 10px 46px rgba(0,0,0,0.55)",
          opacity: p,
          transform: `scale(${0.95 + 0.05 * p})`,
        }}
      >
        {cue.text}
      </div>
      <div
        style={{
          position: "absolute",
          top: -100,
          bottom: -100,
          left: `${x - 18}%`,
          width: 430,
          background:
            "linear-gradient(90deg, rgba(91,140,255,0) 0%, rgba(91,140,255,0.25) 25%, rgba(91,140,255,0.45) 42%, rgba(255,255,255,0.72) 50%, rgba(91,140,255,0.45) 58%, rgba(91,140,255,0.25) 75%, rgba(91,140,255,0) 100%)",
          transform: "rotate(-5deg)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${x}%`,
          width: 4,
          backgroundColor: "rgba(255,255,255,0.9)",
          boxShadow: "0 0 34px 10px rgba(255,255,255,0.45)",
        }}
      />
    </div>
  );
};
