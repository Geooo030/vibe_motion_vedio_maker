import type { SceneRenderProps } from "./types";
import { theme, FONT_BODY, FONT_MONO } from "../kit/theme";
import { CountingNumber, Ring } from "../kit/motion";
import { BarRace, LineChart, Candlestick, Gauge, hashStr, rampSeries } from "../kit/demos";
import { SceneShell } from "../kit/sceneKit";

export const DataScene = ({ cue, time, frame, props, shotStart }: SceneRenderProps) => {
  const rawNumbers = Array.isArray(props?.numbers) ? (props.numbers as number[]) : [];
  const value = (props?.number as number | undefined) ?? rawNumbers[rawNumbers.length - 1] ?? 100;
  const unit = (props?.unit as string | undefined) ?? "%";
  const label = (props?.label as string | undefined) ?? cue.text;
  const chart = (props?.chart as string | undefined) ?? "gauge";
  const trend = (props?.trend as string | undefined) ?? "up";
  const base = cue.start - (shotStart ?? 0);
  const t0 = (base + 0.25) * 30;
  const trendColor = trend === "down" ? theme.warn : theme.success;

  const numbers =
    chart === "candle"
      ? rawNumbers
      : rawNumbers.length >= 2
        ? rawNumbers.slice(0, 6)
        : rampSeries(value);

  return (
    <SceneShell label="DATA">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        {chart === "bar" ? (
          <BarRace
            frame={frame}
            start={t0}
            values={numbers}
            color={theme.primary}
            accent={trendColor}
            width={820}
            height={430}
          />
        ) : null}
        {chart === "line" ? (
          <LineChart
            frame={frame}
            start={t0}
            values={numbers}
            color={theme.primary}
            accent={trendColor}
            width={820}
            height={430}
          />
        ) : null}
        {chart === "candle" ? (
          <Candlestick frame={frame} start={t0} seed={hashStr(label)} width={820} height={470} upColor={theme.accent} downColor={theme.secondary} maColor={theme.warn} />
        ) : null}
        {chart === "gauge" ? (
          <Gauge frame={frame} start={t0} value={value} unit={unit} color={theme.primary} size={520} />
        ) : null}
        {chart === "ring" ? (
          <Ring frame={frame} start={t0} size={430} stroke={24} color={theme.primary} value={1}>
            <CountingNumber frame={frame} start={t0} value={value} unit={unit} digits={0} style={{ fontFamily: FONT_BODY, fontSize: 120, fontWeight: 800, color: theme.text }} />
          </Ring>
        ) : null}

        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <CountingNumber frame={frame} start={t0} value={value} digits={0} style={{ fontFamily: FONT_BODY, fontSize: 150, fontWeight: 900, color: theme.text, lineHeight: 1 }} />
          <span style={{ fontFamily: FONT_MONO, fontSize: 52, fontWeight: 800, color: trendColor }}>{unit}</span>
          <span style={{ fontFamily: FONT_MONO, fontSize: 30, color: trendColor, letterSpacing: 2 }}>
            {trend === "down" ? "▼" : "▲"}
          </span>
        </div>

        <div
          style={{
            maxWidth: 820,
            fontFamily: FONT_BODY,
            fontSize: theme.type.body,
            lineHeight: 1.45,
            fontWeight: 600,
            color: theme.textMuted,
            textAlign: "center",
          }}
        >
          {label}
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          {["DETERMINISTIC", "30FPS", "CODE-DRAWN"].map((t) => (
            <span key={t} style={{ fontFamily: FONT_MONO, fontSize: 20, letterSpacing: 2, color: theme.primary, border: `1px solid ${theme.primary}44`, borderRadius: 999, padding: "6px 16px" }}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </SceneShell>
  );
};