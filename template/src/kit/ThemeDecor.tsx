import type { CSSProperties } from "react";
import { theme, FONT_MONO, type DecorKind } from "./theme";

/** 由镜头主题标签推导装饰种类（确定性）。 */
const kindForTags = (tags: string[]): DecorKind => {
  if (theme.decor.kind !== "none" && theme.decor.kind !== "orbits") {
    return theme.decor.kind;
  }
  if (tags.some((t) => ["data", "finance", "tech", "数字", "数据"].includes(t))) return "grid";
  if (tags.some((t) => ["quote", "motive", "金句", "道理"].includes(t))) return "ghost-text";
  if (tags.some((t) => ["flow", "process", "流程", "步骤"].includes(t))) return "geometric";
  if (tags.some((t) => ["list", "要点", "方面"].includes(t))) return "barcode";
  return "orbits";
};

const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const breathe = (frame: number, seed: number, speed = 50): number =>
  1 + 0.08 * Math.sin(frame / speed + seed * 2.4);

/** 每镜头主题化背景装饰：2-5 个元素，慢速呼吸/漂移，全部 transform/opacity。 */
export const ThemeDecor = ({ frame, tags }: { frame: number; tags: string[] }) => {
  const kind = kindForTags(tags);
  const colors = theme.decor.colors;
  const opacity = theme.decor.opacity;
  const count = 2 + (hash(tags.join(",").length + 1) > 0.5 ? 1 : 0);
  const elements: React.ReactNode[] = [];

  for (let i = 0; i < count; i++) {
    const seed = i * 1.7 + 3;
    const left = 4 + hash(seed + i) * 88;
    const top = 6 + hash(seed + i + 9) * 80;
    const size = 180 + hash(seed + i + 3) * 260;
    const color = colors[i % colors.length];
    const rot = hash(seed + 5) * 360;
    const base: CSSProperties = {
      position: "absolute",
      left: `${left}%`,
      top: `${top}%`,
      opacity,
      pointerEvents: "none",
    };

    switch (kind) {
      case "grid": {
        elements.push(
          <div
            key={`g${i}`}
            style={{
              ...base,
              width: size,
              height: size,
              border: `1px solid ${color}`,
              transform: `rotate(${rot}deg) scale(${breathe(frame, seed)})`,
              background:
                "repeating-linear-gradient(0deg, transparent 0 34px, " +
                `${color}33 34px 35px), ` +
                "repeating-linear-gradient(90deg, transparent 0 34px, " +
                `${color}33 34px 35px)`,
            }}
          />,
        );
        break;
      }
      case "geometric": {
        const style: CSSProperties =
          i % 2 === 0
            ? {
                width: size,
                height: size,
                borderRadius: "50%",
                border: `2px solid ${color}`,
                borderTopColor: "transparent",
                transform: `rotate(${rot + frame * 0.12}deg) scale(${breathe(frame, seed)})`,
              }
            : {
                width: 0,
                height: 0,
                borderLeft: `${size / 2}px solid transparent`,
                borderRight: `${size / 2}px solid transparent`,
                borderBottom: `${size}px solid ${color}22`,
                transform: `rotate(${rot}deg) scale(${breathe(frame, seed, 60)})`,
              };
        elements.push(<div key={`g${i}`} style={{ ...base, ...style }} />);
        break;
      }
      case "ghost-text": {
        const word = tags[0] ?? "AI";
        elements.push(
          <div
            key={`g${i}`}
            style={{
              ...base,
              fontFamily: FONT_MONO,
              fontSize: 150 + i * 40,
              fontWeight: 900,
              color: "transparent",
              WebkitTextStroke: `2px ${color}55`,
              letterSpacing: 6,
              transform: `rotate(${rot}deg) translateX(${Math.sin(frame / 60 + seed) * 14}px)`,
              whiteSpace: "nowrap",
            }}
          >
            {word}
          </div>,
        );
        break;
      }
      case "barcode": {
        elements.push(
          <div
            key={`g${i}`}
            style={{
              ...base,
              width: size,
              height: 46 + i * 8,
              background:
                "repeating-linear-gradient(90deg, " +
                `${color}66 0 6px, transparent 6px 14px, ` +
                `${color}99 14px 18px, transparent 18px 30px, ` +
                `${color}44 30px 34px, transparent 34px 48px)`,
              transform: `scaleX(${breathe(frame, seed)})`,
            }}
          />,
        );
        break;
      }
      case "orbits":
      default: {
        elements.push(
          <div
            key={`g${i}`}
            style={{
              ...base,
              width: size,
              height: size,
              borderRadius: "50%",
              border: `2px solid ${color}44`,
              borderTopColor: color,
              transform: `rotate(${rot + frame * 0.15 * (i % 2 === 0 ? 1 : -1)}deg) scale(${breathe(frame, seed)})`,
            }}
          />,
        );
        break;
      }
    }
  }

  return <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>{elements}</div>;
};
