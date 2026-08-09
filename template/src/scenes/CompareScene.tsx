import type { SceneRenderProps } from "./types";
import { theme, FONT_BODY, FONT_MONO } from "../kit/theme";
import { Pop } from "../kit/motion";
import { CompareRace, DemoIcon, iconKeys, hashStr } from "../kit/demos";
import { SceneShell, Kicker, Badge } from "../kit/sceneKit";

export const CompareScene = ({ cue, time, frame, props, shotStart }: SceneRenderProps) => {
  const a = (props?.a as string | undefined) ?? "传统方式";
  const b = (props?.b as string | undefined) ?? "AI 方式";
  const delta = (props?.delta as number | undefined) ?? null;
  const aValue = (props?.aValue as number | undefined) ?? 1;
  const bValue = (props?.bValue as number | undefined) ?? (delta !== null ? aValue + delta : 4);
  const base = cue.start - (shotStart ?? 0);
  const t0 = (base + 0.2) * 30;
  const iconA = iconKeys[hashStr(a) % iconKeys.length];
  const iconB = iconKeys[(hashStr(b) + 2) % iconKeys.length];

  return (
    <SceneShell label="COMPARE">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 44 }}>
        <Kicker text="对比分析" color={theme.accent} />
        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <div style={{ width: 110, height: 110, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 32, background: `${theme.primary}1a`, border: `1px solid ${theme.primary}66` }}>
              <DemoIcon frame={frame} start={t0} kind={iconA} color={theme.primary} size={66} strokeWidth={4.5} perPath={8} />
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 24, letterSpacing: 3, color: theme.primary }}>BEFORE · A</div>
          </div>
          <Pop frame={frame} start={t0 + 26}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 64, color: theme.accent, textShadow: `0 0 34px ${theme.accent}88` }}>→</span>
              {delta !== null ? <Badge text={`+${delta}`} color={theme.accent} /> : null}
            </div>
          </Pop>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <div style={{ width: 110, height: 110, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 32, background: `${theme.secondary}1a`, border: `1px solid ${theme.secondary}66` }}>
              <DemoIcon frame={frame} start={t0 + 14} kind={iconB} color={theme.secondary} size={66} strokeWidth={4.5} perPath={8} />
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 24, letterSpacing: 3, color: theme.secondary }}>AFTER · B</div>
          </div>
        </div>
        <CompareRace frame={frame} start={t0 + 34} aLabel={a} aValue={aValue} bLabel={b} bValue={bValue} aColor={theme.primary} bColor={theme.secondary} width={820} />
        <div style={{ fontFamily: FONT_BODY, fontSize: 30, lineHeight: 1.4, color: theme.textMuted, maxWidth: 860, textAlign: "center" }}>{cue.text}</div>
      </div>
    </SceneShell>
  );
};