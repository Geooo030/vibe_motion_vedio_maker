import { Easing, interpolate } from "remotion";
import type { SceneRenderProps } from "./types";

export const QuoteScene = ({ cue, time }: SceneRenderProps) => {
  const t0 = cue.start + 0.2;
  const p = interpolate(time, [t0, t0 + 0.55], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const breathe = 1 + 0.015 * Math.sin((time - cue.start) * 2.6);
  const scale = 0.94 + 0.06 * p * breathe;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 110px",
      }}
    >
      <div
        style={{
          fontSize: 170,
          lineHeight: 1,
          fontWeight: 900,
          color: "#ffb35b",
          opacity: p,
          textShadow: "0 0 80px rgba(255,179,91,0.55)",
          transform: `translateY(${(1 - p) * 26}px)`,
        }}
      >
        “
      </div>
      <div
        style={{
          fontFamily: "'Microsoft YaHei', sans-serif",
          fontSize: 64,
          lineHeight: 1.5,
          fontWeight: 800,
          color: "#ffffff",
          textAlign: "center",
          textShadow: "0 8px 44px rgba(0,0,0,0.5)",
          opacity: p,
          transform: `scale(${scale})`,
        }}
      >
        {cue.text}
      </div>
      <div
        style={{
          marginTop: 46,
          width: 56,
          height: 8,
          borderRadius: 4,
          backgroundColor: "#5b8cff",
          opacity: p,
          boxShadow: "0 0 24px rgba(91,140,255,0.8)",
        }}
      />
    </div>
  );
};
