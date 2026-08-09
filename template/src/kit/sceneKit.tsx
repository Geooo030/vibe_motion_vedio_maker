import type { CSSProperties, ReactNode } from "react";
import { theme, FONT_MONO } from "./theme";

/** 场景外壳：安全边距 + 顶部场景标签（去掉了旧版四角边框）。 */
export const SceneShell = ({
  label,
  children,
  style,
}: {
  label: string;
  children?: ReactNode;
  style?: CSSProperties;
}) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: `120px ${theme.composition.paddingX}px 220px`, ...style }}>
    <div
      style={{
        position: "absolute",
        top: 96,
        left: theme.composition.paddingX,
        display: "flex",
        alignItems: "center",
        gap: 14,
        opacity: 0.9,
      }}
    >
      <span style={{ fontFamily: FONT_MONO, fontSize: 24, letterSpacing: 5, color: theme.primary, fontWeight: 700 }}>
        {label}
      </span>
      <span style={{ width: 80, height: 3, borderRadius: 2, background: `linear-gradient(90deg, ${theme.primary}, ${theme.accent})` }} />
    </div>
    {children}
  </div>
);

/** 顶部小标签（kicker 行）。 */
export const Kicker = ({
  text,
  color = theme.primary,
  style,
}: {
  text: string;
  color?: string;
  style?: CSSProperties;
}) => (
  <div
    style={{
      fontFamily: FONT_MONO,
      fontSize: 26,
      letterSpacing: 6,
      fontWeight: 700,
      color,
      display: "flex",
      alignItems: "center",
      gap: 12,
      ...style,
    }}
  >
    <span style={{ display: "inline-block", width: 26, height: 8, borderRadius: 4, backgroundColor: color, boxShadow: `0 0 14px ${color}88` }} />
    {text}
  </div>
);

/** 玻璃卡片：vibe 审美（高透明玻璃 + 渐变描边 + 顶部高光）。 */
export const GlassCard = ({
  children,
  style,
  accent = theme.primary,
}: {
  children: ReactNode;
  style?: CSSProperties;
  accent?: string;
}) => (
  <div
    style={{
      position: "relative",
      overflow: "hidden",
      borderRadius: theme.radius.lg,
      border: `1px solid ${accent}44`,
      background: `linear-gradient(160deg, ${accent}1f 0%, rgba(255,255,255,0.05) 45%, ${accent}14 100%)`,
      backdropFilter: "blur(10px)",
      boxShadow: `0 24px 60px rgba(0,0,0,0.4), 0 0 40px ${accent}22, inset 0 1px 0 rgba(255,255,255,0.12)`,
      padding: "34px 38px",
      ...style,
    }}
  >
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 4,
        background: `linear-gradient(90deg, ${accent}, transparent 80%)`,
      }}
    />
    {children}
  </div>
);

/** 数值徽章（delta 等）。 */
export const Badge = ({
  text,
  color = theme.accent,
  style,
}: {
  text: string;
  color?: string;
  style?: CSSProperties;
}) => (
  <div
    style={{
      fontFamily: FONT_MONO,
      fontSize: 30,
      fontWeight: 800,
      letterSpacing: 2,
      color,
      border: `1px solid ${color}66`,
      borderRadius: theme.radius.pill,
      padding: "10px 24px",
      background: `${color}14`,
      boxShadow: `0 0 24px ${color}44`,
      ...style,
    }}
  >
    {text}
  </div>
);