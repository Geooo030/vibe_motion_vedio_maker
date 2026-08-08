import { Easing, interpolate } from "remotion";
import type { SceneRenderProps } from "./types";

const COLORS = ["#5b8cff", "#7c5bff", "#ff5b8c", "#ffb35b", "#35d0a0"];

export const KeywordScene = ({ cue, time, props }: SceneRenderProps) => {
  const keywords = (props?.keywords as string[] | undefined) ?? [cue.text];
  const t0 = cue.start + 0.12;
  const items = keywords.slice(0, 4);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 36,
      }}
    >
      {items.map((kw, i) => {
        const p = interpolate(time, [t0 + i * 0.35, t0 + i * 0.35 + 0.5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.back(1.4)),
        });
        const bar = interpolate(time, [t0 + i * 0.35 + 0.15, t0 + i * 0.35 + 0.5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const color = COLORS[i % COLORS.length];
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div
              style={{
                opacity: p,
                transform: `scale(${0.7 + 0.3 * p}) rotate(${(1 - p) * -3}deg)`,
                fontFamily: "'Microsoft YaHei', sans-serif",
                fontSize: 62,
                fontWeight: 800,
                color,
                textShadow: `0 0 60px ${color}66`,
              }}
            >
              {kw}
            </div>
            <div
              style={{
                width: 260,
                height: 6,
                borderRadius: 3,
                backgroundColor: "rgba(255,255,255,0.12)",
                marginTop: 10,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${bar * 100}%`,
                  height: "100%",
                  borderRadius: 3,
                  backgroundColor: color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};