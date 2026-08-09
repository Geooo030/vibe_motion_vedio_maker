import type { SceneRenderProps } from "./types";
import { theme, FONT_BODY, FONT_MONO } from "../kit/theme";
import { DemoIcon, iconKeys, hashStr, Typewriter } from "../kit/demos";
import { SceneShell, Kicker } from "../kit/sceneKit";

export const KeywordScene = ({ cue, time, frame, props, shotStart }: SceneRenderProps) => {
  const keywords = (props?.keywords as string[] | undefined) ?? [cue.text];
  const items = keywords.slice(0, 4);
  const base = cue.start - (shotStart ?? 0);
  const t0 = (base + 0.2) * 30;
  const colors = theme.decor.colors;

  return (
    <SceneShell label="KEYWORDS">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 44 }}>
        <Kicker text={`${String(items.length).padStart(2, "0")} KEY POINTS`} color={theme.accent} />
        <div style={{ display: "flex", flexDirection: "column", gap: 30, width: 820 }}>
          {items.map((kw, i) => {
            const st = t0 + i * 16;
            const color = colors[i % colors.length];
            const icon = iconKeys[(i + 3 + hashStr(kw)) % iconKeys.length];
            const appear = Math.min(1, Math.max(0, (frame - st) / 16));
            const scale = 0.7 + 0.3 * appear;
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 26,
                  opacity: appear,
                  transform: `scale(${scale}) rotate(${(1 - appear) * -3}deg)`,
                }}
              >
                <div style={{ width: 108, height: 108, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 30, background: `${color}1a`, border: `1px solid ${color}66`, boxShadow: `0 0 30px ${color}33` }}>
                  <DemoIcon frame={frame} start={st} kind={icon} color={color} size={64} strokeWidth={4.5} perPath={7} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: FONT_BODY, fontSize: 64, fontWeight: 900, color: theme.text, textShadow: `0 0 50px ${color}55`, lineHeight: 1.2 }}>
                    {kw}
                  </div>
                  <div style={{ marginTop: 12, width: "100%", height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                    <div style={{ width: `${Math.min(100, (frame - st) / 18 * 100)}%`, height: "100%", borderRadius: 4, background: `linear-gradient(90deg, ${color}, ${theme.accent})` }} />
                  </div>
                </div>
                <span style={{ fontFamily: FONT_MONO, fontSize: 26, color, letterSpacing: 3 }}>{String(i + 1).padStart(2, "0")} ›</span>
              </div>
            );
          })}
        </div>
        <Typewriter
          frame={frame}
          start={t0 + items.length * 16}
          text={cue.text}
          color={theme.textMuted}
          charsPerFrame={1.1}
          style={{ fontFamily: FONT_MONO, fontSize: 24, letterSpacing: 3, opacity: 0.85 }}
        />
      </div>
    </SceneShell>
  );
};