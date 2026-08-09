import type { SceneRenderProps } from "./types";
import { theme, FONT_MONO } from "../kit/theme";
import { ParticleField, TypewriterTerminal } from "../kit/demos";
import { SceneShell } from "../kit/sceneKit";

export const QuoteScene = ({ cue, time, frame, props, shotStart }: SceneRenderProps) => {
  const base = cue.start - (shotStart ?? 0);
  const t0 = (base + 0.2) * 30;

  return (
    <SceneShell label="INSIGHT">
      <ParticleField frame={frame} start={t0 - 20} seed={7} count={34} colors={theme.decor.colors} speed={0.06} opacity={0.3} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <TypewriterTerminal
          frame={frame}
          start={t0}
          title="vibe-code · 金句"
          accent={theme.primary}
          width={980}
          fontSize={36}
          charsPerFrame={1.4}
          lines={[{ prompt: "vibe", output: cue.text }]}
          tilt={{ startX: 9.2, startY: 0, endX: -2.2, endY: 10.5, perspective: 600, duration: 120 }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 26 }}>
          <span style={{ width: 90, height: 6, borderRadius: 3, background: `linear-gradient(90deg, transparent, ${theme.primary})` }} />
          <span style={{ fontFamily: FONT_MONO, fontSize: 24, letterSpacing: 5, color: theme.primary }}>KEY MESSAGE</span>
          <span style={{ width: 90, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${theme.primary}, transparent)` }} />
        </div>
      </div>
    </SceneShell>
  );
};
