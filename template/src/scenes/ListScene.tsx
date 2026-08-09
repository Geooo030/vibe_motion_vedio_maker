import type { SceneRenderProps } from "./types";
import { theme, FONT_BODY, FONT_MONO } from "../kit/theme";
import { DemoIcon, iconKeys, hashStr } from "../kit/demos";
import { SceneShell, GlassCard, Kicker } from "../kit/sceneKit";

export const ListScene = ({ cue, time, frame, props, shotStart }: SceneRenderProps) => {
  const items = (props?.items as string[] | undefined) ?? [cue.text];
  const base = cue.start - (shotStart ?? 0);
  const t0 = (base + 0.15) * 30;
  const per = 18;
  const colors = theme.decor.colors;

  return (
    <SceneShell label="LIST">
      <div style={{ display: "flex", flexDirection: "column", gap: 26, width: "100%" }}>
        <Kicker text="要点清单" color={theme.accent} />
        {items.slice(0, 5).map((item, i) => {
          const st = t0 + i * per;
          const active = frame >= st && frame < st + per + 10;
          const color = colors[i % colors.length];
          const icon = iconKeys[(i + hashStr(item)) % iconKeys.length];
          const appear = Math.min(1, Math.max(0, (frame - st) / 14));
          const slideX = (1 - appear) * 70;
          return (
            <GlassCard
              key={i}
              accent={color}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 26,
                padding: "24px 30px",
                opacity: appear,
                transform: `translateX(${slideX}px)`,
                borderColor: active ? `${color}99` : undefined,
              }}
            >
              <div style={{ width: 88, height: 88, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 24, background: `${color}1a`, border: `1px solid ${color}55` }}>
                <DemoIcon frame={frame} start={st} kind={icon} color={color} size={52} strokeWidth={4} perPath={6} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: FONT_BODY, fontSize: 38, fontWeight: 700, color: active ? theme.text : theme.textMuted }}>{item}</div>
                <div style={{ marginTop: 12, width: "100%", height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${Math.min(100, (frame - st) / per * 100)}%`,
                      height: "100%",
                      backgroundColor: color,
                      boxShadow: `0 0 14px ${color}88`,
                    }}
                  />
                </div>
              </div>
              <span style={{ fontFamily: FONT_MONO, fontSize: 22, color, letterSpacing: 2, opacity: active ? 1 : 0.5 }}>#{i + 1}</span>
            </GlassCard>
          );
        })}
      </div>
    </SceneShell>
  );
};