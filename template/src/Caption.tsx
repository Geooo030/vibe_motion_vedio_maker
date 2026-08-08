import { interpolate } from "remotion";
import type { Cue } from "./types";

export const Caption = ({ cue, time }: { cue: Cue; time: number }) => {
  const fadeIn = interpolate(time, [cue.start, cue.start + 0.35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(time, [cue.end - 0.25, cue.end], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(fadeIn, fadeOut);
  const rise = interpolate(time, [cue.start, cue.start + 0.35], [28, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        bottom: 220,
        opacity,
        transform: `translateY(${rise}px)`,
        textAlign: "center",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          padding: "18px 30px",
          borderRadius: 24,
          backgroundColor: "rgba(11,15,28,0.72)",
          border: "1px solid rgba(255,255,255,0.14)",
          boxShadow: "0 12px 40px rgba(0,0,0,0.35)",
          backdropFilter: "blur(10px)",
        }}
      >
        <span
          style={{
            fontFamily: "'Microsoft YaHei', sans-serif",
            fontSize: 46,
            lineHeight: 1.45,
            fontWeight: 600,
            color: "#ffffff",
          }}
        >
          {cue.text}
        </span>
      </div>
    </div>
  );
};