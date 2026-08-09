import design from "../design.json";

export type DecorKind =
  | "orbits"
  | "grid"
  | "geometric"
  | "ghost-text"
  | "barcode"
  | "none";

export type Theme = {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  success: string;
  warn: string;
  background: string;
  surface: string;
  surfaceStrong: string;
  text: string;
  textMuted: string;
  gradient: string;
  type: {
    caption: number;
    kicker: number;
    body: number;
    titleSm: number;
    titleLg: number;
    hero: number;
  };
  spacing: { xs: number; sm: number; md: number; lg: number; xl: number };
  radius: { sm: number; md: number; lg: number; pill: number };
  decor: { kind: DecorKind; opacity: number; colors: string[] };
  composition: { align: "left" | "center"; paddingX: number };
};

/** vibe-motion 审美：暗底 + 电紫/青/粉高饱和渐变，演示动画为主体。 */
const DEFAULTS: Theme = {
  name: "vibe-studio",
  primary: "#7c5cff",
  secondary: "#00e5cc",
  accent: "#ff4d9d",
  success: "#35e0a0",
  warn: "#ffb35b",
  background: "#0b0b18",
  surface: "rgba(255,255,255,0.08)",
  surfaceStrong: "rgba(255,255,255,0.14)",
  text: "#ffffff",
  textMuted: "rgba(255,255,255,0.6)",
  gradient: "vibe",
  type: { caption: 26, kicker: 34, body: 46, titleSm: 60, titleLg: 82, hero: 116 },
  spacing: { xs: 10, sm: 20, md: 36, lg: 64, xl: 96 },
  radius: { sm: 14, md: 26, lg: 44, pill: 999 },
  decor: {
    kind: "orbits",
    opacity: 0.14,
    colors: ["#7c5cff", "#00e5cc", "#ff4d9d", "#ffb35b"],
  },
  composition: { align: "center", paddingX: 96 },
};

const num = (v: unknown, d: number): number =>
  typeof v === "number" && Number.isFinite(v) ? v : d;

const str = (v: unknown, d: string): string =>
  typeof v === "string" && v.length > 0 ? v : d;

const asNumMap = <T extends string>(v: unknown, d: Record<T, number>): Record<T, number> => {
  if (typeof v !== "object" || v === null) return d;
  const out = {} as Record<T, number>;
  for (const k of Object.keys(d) as T[]) {
    out[k] = num((v as Record<string, unknown>)[k], d[k]);
  }
  return out;
};

export const buildTheme = (raw: unknown): Theme => {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  return {
    name: str(r.name, DEFAULTS.name),
    primary: str(r.primary, DEFAULTS.primary),
    secondary: str(r.secondary, DEFAULTS.secondary),
    accent: str(r.accent, DEFAULTS.accent),
    success: str(r.success, DEFAULTS.success),
    warn: str(r.warn, DEFAULTS.warn),
    background: str(r.background, DEFAULTS.background),
    surface: str(r.surface, DEFAULTS.surface),
    surfaceStrong: str(r.surfaceStrong, DEFAULTS.surfaceStrong),
    text: str(r.text, DEFAULTS.text),
    textMuted: str(r.textMuted, DEFAULTS.textMuted),
    gradient: str(r.gradient, DEFAULTS.gradient),
    type: asNumMap(r.type, DEFAULTS.type),
    spacing: asNumMap(r.spacing, DEFAULTS.spacing),
    radius: asNumMap(r.radius, DEFAULTS.radius),
    decor: {
      kind: (str((r.decor as Record<string, unknown> | undefined)?.kind, DEFAULTS.decor.kind) as DecorKind) || "none",
      opacity: num((r.decor as Record<string, unknown> | undefined)?.opacity, DEFAULTS.decor.opacity),
      colors: Array.isArray((r.decor as Record<string, unknown> | undefined)?.colors)
        ? ((r.decor as Record<string, unknown>).colors as string[])
        : DEFAULTS.decor.colors,
    },
    composition: {
      align: str((r.composition as Record<string, unknown> | undefined)?.align, DEFAULTS.composition.align) === "center" ? "center" : "left",
      paddingX: num((r.composition as Record<string, unknown> | undefined)?.paddingX, DEFAULTS.composition.paddingX),
    },
  };
};

/** 当前视频的设计 token（由 Codex 在开片时按口播稿内容生成 design.json）。 */
export const theme: Theme = buildTheme(design);

/** 单一事实来源：所有组件颜色/字号/间距/圆角必须从这里取。 */
export const FONT_BODY = "'Microsoft YaHei', 'PingFang SC', sans-serif";
export const FONT_MONO = "'Cascadia Mono', 'Consolas', monospace";