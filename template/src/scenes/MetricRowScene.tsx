import type { SceneRenderProps } from "./types";
import { theme, FONT_BODY, FONT_MONO } from "../kit/theme";
import { CountingNumber } from "../kit/motion";
import { Sparkline, rampSeries } from "../kit/demos";
import { SceneShell, GlassCard, Kicker } from "../kit/sceneKit";

export type MetricItem = { value: number; unit: string; label: string };

export const MetricRowScene = ({ cue, time, frame, props, shotStart }: SceneRenderProps) => {
  const numbers = (props?.numbers as MetricItem[] | undefined) ?? [{ value: 100, unit: "%", label: cue.text }];
  const base = cue.start - (shotStart ?? 0);
  const t0 = (base + 0.2) * 30;
  const colors = theme.decor.colors;
  const per = 0.5;
  const cols = Math.min(4, numbers.length);
  const gap = 26;

  return (
    <SceneShell label="METRICS">
      <div style={{ display: "flex", flexDirection: "column", gap: 40, width: "100%" }}>
        <Kicker text="多项指标" color={theme.primary} />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap,
            width: "100%",
          }}
        >
          {numbers.slice(0, 4).map((n, i) => {
            const color = colors[i % colors.length];
            const st = t0 + i * per * 30;
            return (
              <GlassCard key={i} accent={color} style={{ padding: "28px 22px", minHeight: 300, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 20, color, letterSpacing: 3 }}>#{String(i + 1).padStart(2, "0")}</span>
                  <span style={{ fontFamily: FONT_MONO, fontSize: 20, color, opacity: 0.7 }}>▲</span>
                </div>
                <div style={{ margin: "10px 0 6px", display: "flex", alignItems: "baseline", gap: 6 }}>
                  <CountingNumber frame={frame} start={st} value={n.value} digits={0} style={{ fontFamily: FONT_BODY, fontSize: 64, fontWeight: 900, color: theme.text }} />
                  <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 800, color }}>{n.unit}</span>
                </div>
                <Sparkline frame={frame} start={st + 18} values={rampSeries(n.value, 5)} color={color} width={180} height={44} />
                <div style={{ fontFamily: FONT_BODY, fontSize: 24, lineHeight: 1.4, color: theme.textMuted, marginTop: 8 }}>{n.label}</div>
              </GlassCard>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
};