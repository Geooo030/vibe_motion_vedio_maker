import { Easing, interpolate } from "remotion";
import type { SceneRenderProps } from "./types";

export const DataScene = ({ cue, time, props }: SceneRenderProps) => {
  const value = (props?.number as number | undefined) ?? 100;
  const unit = (props?.unit as string | undefined) ?? "%";
  const label = (props?.label as string | undefined) ?? cue.text;
  const t0 = cue.start + 0.2;
  const p = interpolate(time, [t0, t0 + 1.4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });
  const shown = Math.round(value * p);

  const size = 430;
  const stroke = 26;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 44,
      }}
    >
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#5b8cff"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={circ * (1 - p)}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ fontFamily: "'Microsoft YaHei', sans-serif", fontSize: 108, fontWeight: 800, color: "#ffffff" }}>
            {shown}
            <span style={{ fontSize: 52, color: "#8fb0ff" }}>{unit}</span>
          </div>
        </div>
      </div>
      <div
        style={{
          fontFamily: "'Microsoft YaHei', sans-serif",
          fontSize: 40,
          fontWeight: 600,
          color: "rgba(255,255,255,0.85)",
          textAlign: "center",
          padding: "0 90px",
        }}
      >
        {label}
      </div>
    </div>
  );
};