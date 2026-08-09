import type { CSSProperties, ReactNode } from "react";
import { Easing, interpolate, spring } from "remotion";

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** 确定性弹性入参：由 frame 推导，0..~1.2（可过冲）。 */
export const useSpringIn = (
  frame: number,
  start: number,
  opts?: { stiffness?: number; damping?: number; mass?: number },
): number => {
  const stiffness = opts?.stiffness ?? 140;
  const damping = opts?.damping ?? 13;
  const mass = opts?.mass ?? 1;
  return spring({
    frame: frame - start,
    fps: 30,
    config: { stiffness, damping, mass },
  });
};

export const easeOut = (v: number): number => 1 - Math.pow(1 - clamp01(v), 3);
export const easeOutBack = (v: number, s = 1.70158): number => {
  const x = clamp01(v) - 1;
  return x * x * ((s + 1) * x + s) + 1;
};

const progress = (
  frame: number,
  start: number,
  end: number,
  easing: (v: number) => number = easeOut,
): number => easing((frame - start) / Math.max(1, end - start));

type MotionProps = {
  frame: number;
  start: number;
  duration?: number;
  children: ReactNode;
  style?: CSSProperties;
  delay?: number;
};

export const FadeIn = ({
  frame,
  start,
  duration = 18,
  delay = 0,
  children,
  style,
}: MotionProps) => {
  const p = progress(frame, start + delay, start + delay + duration);
  return <div style={{ ...style, opacity: p }}>{children}</div>;
};

export const SlideIn = ({
  frame,
  start,
  duration = 22,
  delay = 0,
  children,
  style,
  direction = "up",
  distance = 70,
}: MotionProps & { direction?: "up" | "down" | "left" | "right"; distance?: number }) => {
  const p = progress(frame, start + delay, start + delay + duration);
  const dx = direction === "left" ? -(1 - p) * distance : direction === "right" ? (1 - p) * distance : 0;
  const dy = direction === "up" ? (1 - p) * distance : direction === "down" ? -(1 - p) * distance : 0;
  return (
    <div style={{ ...style, opacity: p, transform: `translate(${dx}px, ${dy}px)` }}>
      {children}
    </div>
  );
};

export const Pop = ({
  frame,
  start,
  duration = 26,
  delay = 0,
  children,
  style,
  from = 0.6,
}: MotionProps & { from?: number }) => {
  const s = useSpringIn(frame, start + delay, { stiffness: 180, damping: 12 });
  const p = progress(frame, start + delay, start + delay + duration);
  const scale = from + (1 - from) * s;
  return (
    <div style={{ ...style, opacity: p, transform: `scale(${scale})` }}>{children}</div>
  );
};

/** 数字计数放大：数值滚动 + 轻微弹性缩放。 */
export const CountingNumber = ({
  frame,
  start,
  value,
  unit = "",
  duration = 42,
  style,
  digits = 0,
}: {
  frame: number;
  start: number;
  value: number;
  unit?: string;
  duration?: number;
  style?: CSSProperties;
  digits?: number;
}) => {
  const p = easeOut(progress(frame, start, start + duration));
  const shown = value * p;
  const s = 1 + 0.06 * Math.sin(clamp01(progress(frame, start, start + duration)) * Math.PI);
  return (
    <span style={{ ...style, display: "inline-block", transform: `scale(${s})` }}>
      {shown.toFixed(digits)}
      {unit}
    </span>
  );
};

/** 条形填充：横向数据条，确定性。 */
export const StatBar = ({
  frame,
  start,
  progress: p0 = 0,
  color,
  height = 14,
  radius = 7,
  track,
}: {
  frame: number;
  start: number;
  progress?: number;
  color: string;
  height?: number;
  radius?: number;
  track?: string;
}) => {
  const p = easeOut(progress(frame, start, start + 40)) * clamp01(p0);
  return (
    <div
      style={{
        width: "100%",
        height,
        borderRadius: radius,
        backgroundColor: track ?? "rgba(255,255,255,0.1)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${p * 100}%`,
          height: "100%",
          borderRadius: radius,
          backgroundColor: color,
          boxShadow: `0 0 18px ${color}88`,
        }}
      />
    </div>
  );
};

/** 圆环填充。 */
export const Ring = ({
  frame,
  start,
  size = 260,
  stroke = 20,
  color,
  value = 1,
  children,
}: {
  frame: number;
  start: number;
  size?: number;
  stroke?: number;
  color: string;
  value?: number;
  children?: ReactNode;
}) => {
  const p = easeOut(progress(frame, start, start + 44)) * clamp01(value);
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - p)}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** SVG 路径描边绘制（svg-path-draw）。 */
export const SvgPathDraw = ({
  frame,
  start,
  path,
  color,
  strokeWidth = 6,
  viewBox = "0 0 100 100",
  duration = 40,
  style,
}: {
  frame: number;
  start: number;
  path: string;
  color: string;
  strokeWidth?: number;
  viewBox?: string;
  duration?: number;
  style?: CSSProperties;
}) => {
  const p = easeOut(progress(frame, start, start + duration));
  const dash = 1000;
  return (
    <svg viewBox={viewBox} style={style} width="100%" height="100%">
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dash}
        strokeDashoffset={dash * (1 - p)}
        opacity={0.9}
      />
    </svg>
  );
};

/** 文字 3D 深度（3d-text-depth-layers）：多层错位阴影 + 顶面高光。 */
export const DepthText = ({
  frame,
  start,
  children,
  color,
  depth = 10,
  style,
}: {
  frame: number;
  start: number;
  children: ReactNode;
  color: string;
  depth?: number;
  style?: CSSProperties;
}) => {
  const p = progress(frame, start, start + 24, easeOutBack);
  const d = Math.round(depth * p);
  const layers: string[] = [];
  for (let i = 1; i <= d; i++) {
    layers.push(`${i}px ${i}px 0 rgba(0,0,0,0.32)`);
  }
  const shadow = layers.join(",");
  return (
    <div
      style={{
        ...style,
        color,
        textShadow: `${shadow}, 0 0 40px ${color}55`,
        transform: `translateY(${(1 - p) * 20}px)`,
      }}
    >
      {children}
    </div>
  );
};

/** 打击感金句（kinetic-beat-slam）：缩放过冲 + 冲击条。 */
export const BeatSlam = ({
  frame,
  start,
  children,
  color,
  accent,
  style,
  barWidth = 220,
}: {
  frame: number;
  start: number;
  children: ReactNode;
  color: string;
  accent: string;
  style?: CSSProperties;
  barWidth?: number;
}) => {
  const s = useSpringIn(frame, start, { stiffness: 260, damping: 9 });
  const scale = 0.5 + 0.5 * s;
  const barP = progress(frame, start + 6, start + 18);
  return (
    <div
      style={{
        ...style,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${scale})`,
      }}
    >
      <div
        style={{
          width: barWidth,
          height: 10,
          borderRadius: 5,
          backgroundColor: "rgba(255,255,255,0.12)",
          overflow: "hidden",
          marginBottom: 26,
        }}
      >
        <div
          style={{
            width: `${barP * 100}%`,
            height: "100%",
            backgroundColor: accent,
            boxShadow: `0 0 20px ${accent}aa`,
          }}
        />
      </div>
      <div style={{ color, textShadow: `0 0 60px ${color}66` }}>{children}</div>
      <div
        style={{
          width: barWidth,
          height: 10,
          borderRadius: 5,
          backgroundColor: "rgba(255,255,255,0.12)",
          overflow: "hidden",
          marginTop: 26,
        }}
      >
        <div
          style={{
            width: `${barP * 100}%`,
            height: "100%",
            backgroundColor: accent,
            boxShadow: `0 0 20px ${accent}aa`,
          }}
        />
      </div>
    </div>
  );
};

/** 老虎机垂直滚动（vertical-spring-ticker）：行内数字逐位滚动。 */
export const TickerRow = ({
  frame,
  start,
  text,
  color,
  style,
  slot = 0,
}: {
  frame: number;
  start: number;
  text: string;
  color: string;
  style?: CSSProperties;
  slot?: number;
}) => {
  const p = useSpringIn(frame, start + slot * 4, { stiffness: 150, damping: 12 });
  const dy = (1 - p) * 90;
  const opacity = progress(frame, start + slot * 4, start + slot * 4 + 10);
  return (
    <div style={{ ...style, opacity, transform: `translateY(${dy}px)` }}>
      <span style={{ color }}>{text}</span>
    </div>
  );
};
