import type { SceneRenderProps } from "./types";
import { theme, FONT_BODY, FONT_MONO } from "../kit/theme";
import { DepthText } from "../kit/motion";
import { ParticleField, Ticker3D, Typewriter } from "../kit/demos";
import { SceneShell } from "../kit/sceneKit";

export const TitleScene = ({ cue, time, frame, props, shotStart }: SceneRenderProps) => {
  const kicker = (props?.kicker as string | undefined) ?? "VIBE MOTION";
  const tickerItems = (props?.ticker as string[] | undefined) ?? [cue.text];
  const base = cue.start - (shotStart ?? 0);
  const t0 = (base + 0.2) * 30;

  return (
    <SceneShell label="OPENING">
      <ParticleField frame={frame} start={t0 - 30} seed={21} count={46} colors={theme.decor.colors} speed={0.07} opacity={0.5} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <Typewriter
          frame={frame}
          start={t0}
          text={kicker}
          color={theme.primary}
          charsPerFrame={1.2}
          style={{ fontFamily: FONT_MONO, fontSize: 34, letterSpacing: 12, fontWeight: 700 }}
        />
        <DepthText frame={frame} start={t0 + 12} color={theme.text} depth={14}>
          <div
            style={{
              fontFamily: FONT_BODY,
              fontSize: theme.type.hero,
              lineHeight: 1.25,
              fontWeight: 900,
              color: theme.text,
              textAlign: "center",
              maxWidth: 940,
            }}
          >
            {cue.text}
          </div>
        </DepthText>
        <div style={{ width: 460, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
          <div
            style={{
              width: `${(Math.min(1, (frame - t0) / 60)) * 100}%`,
              height: "100%",
              background: `linear-gradient(90deg, ${theme.primary}, ${theme.accent}, ${theme.secondary})`,
              boxShadow: `0 0 24px ${theme.accent}88`,
            }}
          />
        </div>
        <Ticker3D frame={frame} start={t0 + 30} items={tickerItems.slice(0, 4)} color={theme.secondary} height={80} perItem={14} style={{ width: 700, height: 80 }} />
      </div>
    </SceneShell>
  );
};