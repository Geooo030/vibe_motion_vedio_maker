import { Easing, interpolate } from "remotion";
import type { SceneRenderProps } from "./types";

export const ListScene = ({ cue, time, props }: SceneRenderProps) => {
  const items = (props?.items as string[] | undefined) ?? [cue.text];
  const t0 = cue.start + 0.12;
  const per = 0.42;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 32,
        padding: "0 110px",
      }}
    >
      {items.map((item, i) => {
        const p = interpolate(time, [t0 + i * per, t0 + i * per + 0.45], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const active = time >= t0 + i * per && time < t0 + i * per + per * 0.9;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 26,
              opacity: p,
              transform: `translateX(${(1 - p) * 70}px)`,
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Microsoft YaHei', sans-serif",
                fontSize: 30,
                fontWeight: 800,
                color: active ? "#0b0f1c" : "#ffffff",
                backgroundColor: active ? "#ffb35b" : "rgba(255,255,255,0.14)",
                border: "1px solid rgba(255,255,255,0.22)",
                transform: `scale(${active ? 1.12 : 1})`,
              }}
            >
              {String(i + 1).padStart(2, "0")}
            </div>
            <div
              style={{
                fontFamily: "'Microsoft YaHei', sans-serif",
                fontSize: 48,
                fontWeight: 600,
                color: active ? "#ffffff" : "rgba(255,255,255,0.62)",
              }}
            >
              {item}
            </div>
          </div>
        );
      })}
    </div>
  );
};