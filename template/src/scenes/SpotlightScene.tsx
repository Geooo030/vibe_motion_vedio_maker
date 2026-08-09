import { Easing, interpolate } from "remotion";
import type { SceneRenderProps } from "./types";
import { theme, FONT_BODY, FONT_MONO } from "../kit/theme";
import { ParticleField, CornerBrackets, Typewriter } from "../kit/demos";
import { SceneShell } from "../kit/sceneKit";

export const SpotlightScene = ({ cue, time, frame, shotStart }: SceneRenderProps) => {
  const base = cue.start - (shotStart ?? 0);
  const sweep = interpolate(time, [base, base + (cue.end - cue.start)], [-0.35, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const x = sweep * 100;
  const t0 = (base + 0.1) * 30;

  return (
    <SceneShell label="SPOTLIGHT">
      <ParticleField frame={frame} start={t0 - 20} seed={55} count={30} colors={[theme.secondary, theme.primary, theme.accent]} speed={0.05} opacity={0.35} />
      <CornerBrackets frame={frame} color={theme.secondary} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <span style={{ fontFamily: FONT_MONO, fontSize: 26, letterSpacing: 6, color: theme.secondary }}>HIGHLIGHT</span>
        <div
          style={{
            fontFamily: FONT_BODY,
            fontSize: theme.type.titleLg,
            lineHeight: 1.4,
            fontWeight: 900,
            color: theme.text,
            textAlign: "center",
            maxWidth: 920,
            textShadow: `0 14px 60px rgba(0,0,0,0.6)`,
          }}
        >
          {cue.text}
        </div>
        <Typewriter
          frame={frame}
          start={t0 + 20}
          text={cue.text}
          color={theme.textMuted}
          charsPerFrame={2.2}
          style={{ fontFamily: FONT_MONO, fontSize: 22, letterSpacing: 3 }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: -100,
          bottom: -100,
          left: `${x - 18}%`,
          width: 430,
          background: `linear-gradient(90deg, ${theme.secondary}00 0%, ${theme.secondary}55 25%, ${theme.secondary}88 42%, rgba(255,255,255,0.72) 50%, ${theme.secondary}88 58%, ${theme.secondary}55 75%, ${theme.secondary}00 100%)`,
          transform: "rotate(-5deg)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${x}%`,
          width: 4,
          backgroundColor: "rgba(255,255,255,0.9)",
          boxShadow: "0 0 34px 10px rgba(255,255,255,0.45)",
          pointerEvents: "none",
        }}
      />
    </SceneShell>
  );
};