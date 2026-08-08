import { Easing, interpolate } from "remotion";
import type { SceneRenderProps } from "./types";

export const FlowScene = ({ cue, time, props }: SceneRenderProps) => {
  const items = (props?.items as string[] | undefined) ?? [cue.text];
  const steps = items.slice(0, 5);
  const t0 = cue.start + 0.15;
  const per = 0.55;
  const colors = ["#5b8cff", "#7c5bff", "#ff5b8c", "#ffb35b", "#35d0a0"];

  return (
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
      {steps.map((step, i) => {
        const start = t0 + i * per;
        const p = interpolate(time, [start, start + 0.4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const linkP = interpolate(time, [start + 0.32, start + 0.62], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const active = time >= start && time < start + per;
        const color = colors[i % colors.length];
        const dy = (1 - p) * 46;
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: p, transform: `translateY(${dy}px)` }}>
              <div
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: "50%",
                  border: `3px solid ${color}`,
                  backgroundColor: active ? color : "rgba(11,15,28,0.72)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: active ? `0 0 50px ${color}99` : "none",
                }}
              >
                <span
                  style={{
                    fontFamily: "'Microsoft YaHei', sans-serif",
                    fontSize: 34,
                    fontWeight: 800,
                    color: active ? "#0b0f1c" : color,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div
                style={{
                  fontFamily: "'Microsoft YaHei', sans-serif",
                  fontSize: 44,
                  lineHeight: 1.35,
                  fontWeight: 600,
                  color: active ? "#ffffff" : "rgba(255,255,255,0.62)",
                  maxWidth: 580,
                }}
              >
                {step}
              </div>
            </div>
            {i < steps.length - 1 ? (
              <div
                style={{
                  width: 6,
                  height: 48,
                  margin: "4px 0",
                  borderRadius: 3,
                  backgroundColor: "rgba(255,255,255,0.12)",
                  overflow: "hidden",
                }}
              >
                <div style={{ width: "100%", height: `${linkP * 100}%`, backgroundColor: color }} />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
