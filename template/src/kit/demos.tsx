/************************************************************
 * kit/demos.tsx - 演示型动画画面组件库
 * 借鉴 vibe-motion/skills 的"代码生成动画演示"思路：
 * 蜡烛图/折线图/柱状图、流程管线、图标描边、粒子场、
 * 冲击波、打字机、老虎机滚动、尺子进度、对比竞速等。
 * 全部确定性：只由 frame/start/seed 推导，禁止 Math.random。
 ************************************************************/
import type { CSSProperties } from "react";
import { Easing, interpolate } from "remotion";

/* ---------- 确定性随机 ---------- */
export const hashStr = (t: string): number => {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export const seedRandom = (seed: number): (() => number) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const easeOut = (v: number): number => 1 - Math.pow(1 - clamp01(v), 3);
const easeOutBack = (v: number, s = 1.70158): number => {
  const x = clamp01(v) - 1;
  return x * x * ((s + 1) * x + s) + 1;
};

/** 归一化插值：frame 从 start 到 start+duration。 */
const p = (frame: number, start: number, duration: number, easing = easeOut): number =>
  easing((frame - start) / Math.max(1, duration));
/* =========================================================
 * 1. BarRace - 柱状图逐根弹入 + 数值标签 + 发光柱头
 * ========================================================= */
export const BarRace = ({
  frame,
  start,
  values,
  labels,
  color,
  accent,
  width = 760,
  height = 460,
  gap = 14,
  perBar = 16,
  showValues = true,
}: {
  frame: number;
  start: number;
  values: number[];
  labels?: string[];
  color: string;
  accent?: string;
  width?: number;
  height?: number;
  gap?: number;
  perBar?: number;
  showValues?: boolean;
}) => {
  const safe = values.length > 0 ? values : [1];
  const max = Math.max(...safe, 1) * 1.15;
  const n = safe.length;
  const bw = (width - gap * (n - 1)) / n;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {[0.25, 0.5, 0.75, 1].map((g) => (
        <line
          key={g}
          x1={0}
          x2={width}
          y1={height * (1 - g)}
          y2={height * (1 - g)}
          stroke="rgba(255,255,255,0.09)"
          strokeDasharray="6 8"
        />
      ))}
      {safe.map((v, i) => {
        const pp = p(frame, start + i * perBar, perBar + 8, easeOutBack);
        const h = height * (v / max) * pp;
        const x = i * (bw + gap);
        const c = i === n - 1 && accent ? accent : color;
        const sparkle = 0.55 + 0.45 * Math.abs(Math.sin(frame / 9 + i * 1.7));
        return (
          <g key={i}>
            <defs>
              <linearGradient id={`barGrad-${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={c} stopOpacity="0.95" />
                <stop offset="100%" stopColor={c} stopOpacity="0.35" />
              </linearGradient>
            </defs>
            <rect
              x={x}
              y={height - h}
              width={bw}
              height={Math.max(0, h)}
              rx={Math.min(16, bw / 3)}
              fill={`url(#barGrad-${i})`}
              stroke={c}
              strokeOpacity={0.6}
              strokeWidth={2}
              opacity={0.92 * pp}
            />
            {showValues ? (
              <text
                x={x + bw / 2}
                y={height - h - 18}
                textAnchor="middle"
                fill="#fff"
                fontSize={Math.min(40, width / n / 2.4)}
                fontWeight={800}
                fontFamily="'Cascadia Mono','Consolas',monospace"
                opacity={pp}
              >
                {v}
              </text>
            ) : null}
            {labels && labels[i] ? (
              <text
                x={x + bw / 2}
                y={height - 20}
                textAnchor="middle"
                fill="rgba(255,255,255,0.55)"
                fontSize={22}
                fontFamily="'Microsoft YaHei',sans-serif"
              >
                {labels[i]}
              </text>
            ) : null}
            <circle cx={x + bw / 2} cy={height - h} r={5} fill="#fff" opacity={sparkle * pp} />
          </g>
        );
      })}
    </svg>
  );
};
/* =========================================================
 * 2. LineChart - 折线图描边绘制 + 面积渐变 + 端点弹入
 * ========================================================= */
const toPoints = (values: number[], width: number, height: number, pad = 18): [number, number][] => {
  const safe = values.length > 1 ? values : [0, values[0] ?? 1];
  const min = Math.min(...safe);
  const max = Math.max(...safe);
  const span = Math.max(1, max - min);
  const stepX = (width - pad * 2) / (safe.length - 1);
  return safe.map((v, i) => [
    pad + i * stepX,
    pad + (height - pad * 2) * (1 - (v - min) / span),
  ]);
};

const buildLinePath = (pts: [number, number][]): string =>
  pts.map((pt, i) => `${i === 0 ? "M" : "L"}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(" ");

export const LineChart = ({
  frame,
  start,
  values,
  color,
  accent,
  width = 760,
  height = 460,
  drawMs = 30,
}: {
  frame: number;
  start: number;
  values: number[];
  color: string;
  accent?: string;
  width?: number;
  height?: number;
  drawMs?: number;
}) => {
  const safe = values.length > 1 ? values : [0, values[0] ?? 1];
  const pts = toPoints(safe, width, height);
  const line = buildLinePath(pts);
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)},${height} L${pts[0][0].toFixed(1)},${height} Z`;
  const pp = p(frame, start, drawMs);
  const dotIn = p(frame, start + drawMs - 4, 10, easeOutBack);
  const dash = 2000;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {[0.25, 0.5, 0.75].map((g) => (
        <line
          key={g}
          x1={0}
          x2={width}
          y1={height * (1 - g)}
          y2={height * (1 - g)}
          stroke="rgba(255,255,255,0.09)"
          strokeDasharray="6 8"
        />
      ))}
      <path d={area} fill={color} opacity={0.16 * pp} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dash}
        strokeDashoffset={dash * (1 - pp)}
      />
      {pts.map((pt, i) => {
        const on = p(frame, start + (i / Math.max(1, pts.length - 1)) * drawMs, 8);
        return (
          <g key={i} opacity={on}>
            <circle cx={pt[0]} cy={pt[1]} r={8} fill={accent ?? "#fff"} />
            <circle cx={pt[0]} cy={pt[1]} r={18} fill="none" stroke={accent ?? "#fff"} strokeOpacity={0.35} />
          </g>
        );
      })}
      <text
        x={pts[pts.length - 1][0]}
        y={pts[pts.length - 1][1] - 24}
        textAnchor="middle"
        fill="#fff"
        fontSize={34}
        fontWeight={800}
        fontFamily="'Cascadia Mono','Consolas',monospace"
        opacity={dotIn}
      >
        {safe[safe.length - 1]}
      </text>
    </svg>
  );
};
/* =========================================================
 * 3. Candlestick - K线/蜡烛图（涨红跌绿 + 均线描边）
 * ========================================================= */
export const Candlestick = ({
  frame,
  start,
  seed = 1,
  n = 14,
  width = 760,
  height = 500,
  upColor = "#ff5b6a",
  downColor = "#35d0a0",
  maColor = "#ffb35b",
}: {
  frame: number;
  start: number;
  seed?: number;
  n?: number;
  width?: number;
  height?: number;
  upColor?: string;
  downColor?: string;
  maColor?: string;
}) => {
  const rnd = seedRandom(seed * 7919 + 13);
  let price = 40 + rnd() * 20;
  const bars: { o: number; c: number; h: number; l: number }[] = [];
  for (let i = 0; i < n; i++) {
    const drift = (rnd() - 0.45) * 8;
    const o = price;
    const c = Math.max(2, o + drift);
    const h = Math.max(o, c) + rnd() * 3;
    const l = Math.min(o, c) - rnd() * 3;
    bars.push({ o, c, h, l });
    price = c;
  }
  const all = bars.flatMap((b) => [b.h, b.l]);
  const min = Math.min(...all) * 0.98;
  const max = Math.max(...all) * 1.02;
  const span = Math.max(1, max - min);
  const padX = 16;
  const cw = (width - padX * 2) / n;
  const bodyW = Math.max(6, cw * 0.52);
  const x = (i: number) => padX + cw * i + cw / 2;
  const y = (v: number) => padX + (height - padX * 2) * (1 - (v - min) / span);
  const maPts: [number, number][] = bars.map((b, i) => [x(i), y((b.o + b.c) / 2)]);
  const maPath = buildLinePath(maPts);
  const dash = 3000;
  const maPp = p(frame, start + 10, 26);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {[0.25, 0.5, 0.75].map((g) => (
        <line
          key={g}
          x1={0}
          x2={width}
          y1={height * (1 - g)}
          y2={height * (1 - g)}
          stroke="rgba(255,255,255,0.08)"
          strokeDasharray="5 9"
        />
      ))}
      {bars.map((b, i) => {
        const pp = p(frame, start + i * 2.2, 8, easeOutBack);
        const up = b.c >= b.o;
        const c = up ? upColor : downColor;
        const bodyTop = y(Math.max(b.o, b.c));
        const bodyH = Math.max(3, Math.abs(y(b.o) - y(b.c)));
        return (
          <g key={i} opacity={pp} transform={`scaleY(${pp}) translateY(${(1 - pp) * (height - y(b.h))})`}>
            <line x1={x(i)} x2={x(i)} y1={y(b.h)} y2={y(b.l)} stroke={c} strokeWidth={3} />
            <rect
              x={x(i) - bodyW / 2}
              y={bodyTop}
              width={bodyW}
              height={bodyH}
              rx={2}
              fill={c}
              stroke={c}
            />
          </g>
        );
      })}
      <path
        d={maPath}
        fill="none"
        stroke={maColor}
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray={dash}
        strokeDashoffset={dash * (1 - maPp)}
      />
    </svg>
  );
};

/* =========================================================
 * 4. Gauge - 半圆仪表盘（指针扫过 + 刻度 + 计数）
 * ========================================================= */
export const Gauge = ({
  frame,
  start,
  value,
  max = 100,
  unit = "%",
  color,
  size = 520,
}: {
  frame: number;
  start: number;
  value: number;
  max?: number;
  unit?: string;
  color: string;
  size?: number;
}) => {
  const pp = p(frame, start, 40, easeOutBack);
  const v = value * pp;
  const cx = size / 2;
  const cy = size / 2 + 20;
  const r = size / 2 - 60;
  const angle = (t: number) => Math.PI * (1 - t);
  const pt = (t: number, rr = r): [number, number] => [
    cx + rr * Math.cos(angle(t)),
    cy - rr * Math.sin(angle(t)),
  ];
  const arc = (t0: number, t1: number) => {
    const a = pt(t0);
    const b = pt(t1);
    return `M${a[0].toFixed(1)},${a[1].toFixed(1)} A${r},${r} 0 0 1 ${b[0].toFixed(1)},${b[1].toFixed(1)}`;
  };
  const ticks = Array.from({ length: 11 }, (_, i) => i / 10);
  const end = pt(Math.min(1, v / max));
  return (
    <div style={{ position: "relative", width: size, height: size / 2 + 90 }}>
      <svg width={size} height={size / 2 + 90} viewBox={`0 0 ${size} ${size / 2 + 90}`}>
        <path d={arc(0, 1)} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={26} strokeLinecap="round" />
        <path d={arc(0, Math.min(1, v / max))} fill="none" stroke={color} strokeWidth={26} strokeLinecap="round" />
        {ticks.map((t) => {
          const a = pt(t, r + 34);
          const b = pt(t, r + 48);
          const major = t % 0.5 === 0;
          return (
            <line
              key={t}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke={major ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.3)"}
              strokeWidth={major ? 4 : 2}
            />
          );
        })}
        <line x1={cx} y1={cy} x2={end[0]} y2={end[1]} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={16} fill="#fff" />
        <text x={cx} y={cy - r - 46} textAnchor="middle" fill="#fff" fontSize={58} fontWeight={800} fontFamily="'Cascadia Mono','Consolas',monospace">
          {Math.round(v)}
          <tspan fontSize={34} fill={color}>{unit}</tspan>
        </text>
      </svg>
    </div>
  );
};
/* =========================================================
 * 5. Pipeline - 流程管线：节点逐个弹入 + 连线描边 + 粒子沿管流动
 * ========================================================= */
export const Pipeline = ({
  frame,
  start,
  steps,
  colors,
  width = 720,
  nodeSize = 108,
  perStep = 22,
}: {
  frame: number;
  start: number;
  steps: string[];
  colors: string[];
  width?: number;
  nodeSize?: number;
  perStep?: number;
}) => {
  const safe = steps.length > 0 ? steps : ["步骤"];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      {safe.map((step, i) => {
        const color = colors[i % colors.length];
        const st = start + i * perStep;
        const pp = p(frame, st, 12, easeOutBack);
        const active = frame >= st && frame < st + perStep;
        const pulse = 1 + 0.1 * Math.abs(Math.sin((frame - st) / 5));
        const particles = Array.from({ length: 3 }, (_, k) => {
          const t = ((frame - st - k * 5) % 16) / 16;
          const yOff = t * 96;
          const xOff = Math.sin(t * Math.PI * 2 + k * 2.1) * 14;
          return { t, xOff, yOff, id: `${i}-${k}` };
        });
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 24,
                opacity: pp,
                transform: `translateX(${(1 - pp) * (i % 2 === 0 ? -60 : 60)}px) scale(${0.8 + 0.2 * pp})`,
              }}
            >
              <div
                style={{
                  width: nodeSize,
                  height: nodeSize,
                  borderRadius: "50%",
                  border: `3px solid ${color}`,
                  backgroundColor: active ? color : "rgba(11,15,28,0.8)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: active ? `0 0 48px ${color}99` : `0 0 24px ${color}33`,
                  transform: `scale(${active ? pulse : 1})`,
                  position: "relative",
                  overflow: "visible",
                }}
              >
                <span style={{ fontFamily: "'Cascadia Mono','Consolas',monospace", fontSize: 34, fontWeight: 800, color: active ? "#0b0f1c" : color }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div style={{ width: width - nodeSize - 40 }}>
                <div style={{ fontFamily: "'Microsoft YaHei',sans-serif", fontSize: 42, lineHeight: 1.35, fontWeight: 700, color: active ? "#fff" : "rgba(255,255,255,0.55)" }}>
                  {step}
                </div>
                <div style={{ marginTop: 10, width: "100%", height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${(active ? Math.min(1, (frame - st) / 14) : pp) * 100}%`,
                      height: "100%",
                      backgroundColor: color,
                      boxShadow: `0 0 14px ${color}aa`,
                    }}
                  />
                </div>
              </div>
              <span style={{ fontFamily: "'Cascadia Mono','Consolas',monospace", fontSize: 22, color, opacity: active ? 0.95 : 0.4, letterSpacing: 2 }}>
                STEP {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            {i < safe.length - 1 ? (
              <div style={{ position: "relative", width: 10, height: 110, margin: "2px 0" }}>
                <div style={{ position: "absolute", inset: 0, width: 6, left: 2, top: 0, height: "100%", borderRadius: 3, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                  <div
                    style={{
                      width: "100%",
                      height: `${p(frame, st + 10, 18) * 100}%`,
                      backgroundColor: color,
                      boxShadow: `0 0 12px ${color}aa`,
                    }}
                  />
                </div>
                {particles.map((pp_) => (
                  <div
                    key={pp_.id}
                    style={{
                      position: "absolute",
                      left: 0,
                      top: pp_.yOff,
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      backgroundColor: "#fff",
                      boxShadow: `0 0 16px ${color}`,
                      opacity: pp_.t > 0.9 ? 0 : 1,
                      transform: `translateX(${pp_.xOff}px)`,
                    }}
                  />
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
      <div style={{ fontFamily: "'Cascadia Mono','Consolas',monospace", fontSize: 22, color: colors[safe.length % colors.length], letterSpacing: 4, marginTop: 18, opacity: 0.75 }}>
        {String(safe.length).padStart(2, "0")} STEPS · PIPELINE
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        {safe.map((_, i) => (
          <div key={i} style={{ width: 26, height: 5, borderRadius: 3, backgroundColor: frame >= start + i * perStep ? colors[i % colors.length] : "rgba(255,255,255,0.15)" }} />
        ))}
      </div>
    </div>
  );
};
/* =========================================================
 * 6. IconDraw - 图标描边绘制（svg-path-draw）
 * ========================================================= */
const ICON_PATHS: Record<string, string[]> = {
  mic: [
    "M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3z",
    "M19 12a7 7 0 0 1-14 0",
    "M12 19v3",
  ],
  film: [
    "M4 4h16v16H4z",
    "M8 4v16",
    "M16 4v16",
    "M4 8h4",
    "M16 8h4",
    "M4 16h4",
    "M16 16h4",
  ],
  rocket: [
    "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z",
    "M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z",
    "M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0",
    "M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5",
  ],
  target: [
    "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z",
    "M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z",
    "M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  ],
  gear: [
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z",
  ],
  chart: [
    "M3 17l6-6 4 4 8-8",
    "M21 7v4h-4",
  ],
  bulb: [
    "M9 18h6",
    "M10 22h4",
    "M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z",
  ],
  shield: [
    "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    "M9 12l2 2 4-4",
  ],
  check: [
    "M22 11.08V12a10 10 0 1 1-5.93-9.14",
    "M22 4L12 14.01l-3-3",
  ],
  clock: [
    "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z",
    "M12 6v6l4 2",
  ],
  chat: [
    "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
    "M8 9h8",
    "M8 13h5",
  ],
  pencil: [
    "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z",
    "M20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  ],
  play: [
    "M6 3l14 9-14 9V3z",
  ],
};

export const iconKeys = Object.keys(ICON_PATHS);

export const DemoIcon = ({
  frame,
  start,
  kind,
  color,
  size = 96,
  strokeWidth = 5,
  perPath = 10,
}: {
  frame: number;
  start: number;
  kind: string;
  color: string;
  size?: number;
  strokeWidth?: number;
  perPath?: number;
}) => {
  const paths = ICON_PATHS[kind] ?? ICON_PATHS.chart;
  const dash = 2000;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ overflow: "visible" }}>
      {paths.map((d, i) => {
        const pp = p(frame, start + i * perPath, perPath + 6);
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={dash}
            strokeDashoffset={dash * (1 - pp)}
            opacity={0.95 * pp}
          />
        );
      })}
    </svg>
  );
};
/* =========================================================
 * 7. ParticleField - 确定性粒子场（上升 + 左右摆动 + 呼吸光）
 * ========================================================= */
export const ParticleField = ({
  frame,
  start,
  seed = 42,
  count = 34,
  width = 1080,
  height = 1920,
  colors,
  minSize = 4,
  maxSize = 12,
  speed = 0.05,
  opacity = 0.5,
}: {
  frame: number;
  start: number;
  seed?: number;
  count?: number;
  width?: number;
  height?: number;
  colors: string[];
  minSize?: number;
  maxSize?: number;
  speed?: number;
  opacity?: number;
}) => {
  const rnd = seedRandom(seed);
  const parts = Array.from({ length: count }, (_, i) => ({
    x: rnd() * width,
    y: rnd() * height,
    size: minSize + rnd() * (maxSize - minSize),
    color: colors[i % colors.length],
    phase: rnd() * Math.PI * 2,
    spd: speed * (0.6 + rnd() * 0.9),
    amp: 18 + rnd() * 42,
    delay: rnd() * 120,
    glow: rnd() > 0.6,
  }));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {parts.map((pt, i) => {
        const t = (frame - start - pt.delay) * pt.spd;
        const y = height + 40 - ((t * 6) % (height + 80));
        const x = pt.x + Math.sin((frame - start) / 22 + pt.phase) * pt.amp;
        const tw = 0.55 + 0.45 * Math.abs(Math.sin(frame / 14 + pt.phase * 3));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: pt.size,
              height: pt.size,
              borderRadius: "50%",
              backgroundColor: pt.color,
              opacity: opacity * tw,
              boxShadow: pt.glow ? `0 0 ${pt.size * 3}px ${pt.color}aa` : `0 0 ${pt.size}px ${pt.color}66`,
            }}
          />
        );
      })}
    </div>
  );
};

/* =========================================================
 * 8. Shockwave - 金句冲击波（扩散圆环 + 碎光）
 * ========================================================= */
export const Shockwave = ({
  frame,
  start,
  color,
  centerX = 540,
  centerY = 900,
  rings = 3,
  maxR = 900,
}: {
  frame: number;
  start: number;
  color: string;
  centerX?: number;
  centerY?: number;
  rings?: number;
  maxR?: number;
}) => {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {Array.from({ length: rings }, (_, i) => {
        const d = i * 14;
        const pp = p(frame, start + d, 46);
        const r = pp * maxR;
        const o = (1 - pp) * 0.5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: centerX - r / 2,
              top: centerY - r / 2,
              width: r,
              height: r,
              borderRadius: "50%",
              border: `4px solid ${color}`,
              opacity: o,
              boxShadow: `0 0 60px ${color}44, inset 0 0 60px ${color}22`,
            }}
          />
        );
      })}
    </div>
  );
};
/* =========================================================
 * 9. Typewriter - 打字机逐字显示 + 光标闪烁
 * ========================================================= */
export const Typewriter = ({
  frame,
  start,
  text,
  color = "#fff",
  style,
  charsPerFrame = 0.7,
  caret = true,
}: {
  frame: number;
  start: number;
  text: string;
  color?: string;
  style?: CSSProperties;
  charsPerFrame?: number;
  caret?: boolean;
}) => {
  const n = Math.max(0, Math.min(text.length, Math.floor((frame - start) * charsPerFrame)));
  const blink = Math.floor(frame / 10) % 2 === 0;
  return (
    <div style={{ ...style, color, whiteSpace: "pre-wrap" }}>
      {text.slice(0, n)}
      {caret ? (
        <span style={{ display: "inline-block", width: 3, height: "0.9em", backgroundColor: color, verticalAlign: "-0.1em", opacity: blink ? 1 : 0.15, marginLeft: 4 }} />
      ) : null}
    </div>
  );
};

/* =========================================================
 * 10. Ticker3D - 老虎机垂直滚动行（滚入 + 轻微 3D 倾斜）
 * ========================================================= */
export const Ticker3D = ({
  frame,
  start,
  items,
  color,
  style,
  perItem = 16,
  height = 92,
}: {
  frame: number;
  start: number;
  items: string[];
  color: string;
  style?: CSSProperties;
  perItem?: number;
  height?: number;
}) => {
  return (
    <div style={{ position: "relative", overflow: "hidden", ...style }}>
      {items.map((item, i) => {
        const st = start + i * perItem;
        const pp = p(frame, st, 12, easeOutBack);
        const active = frame >= st && frame < st + perItem;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              height,
              display: "flex",
              alignItems: "center",
              opacity: pp,
              transform: `translateY(${(1 - pp) * height * (active ? 0 : 1.2)}px) rotateX(${(1 - pp) * 38}deg)`,
              transformStyle: "preserve-3d",
            }}
          >
            <span style={{ fontFamily: "'Cascadia Mono','Consolas',monospace", fontSize: 34, color, letterSpacing: 2, opacity: active ? 1 : 0.45 }}>
              ▸ {item}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/* =========================================================
 * 11. RulerProgress - 尺子进度（刻度 + 游标 + 数值）
 * ========================================================= */
export const RulerProgress = ({
  frame,
  start,
  progress = 1,
  min = 0,
  max = 100,
  value,
  unit = "%",
  color,
  width = 800,
  tickH = 30,
}: {
  frame: number;
  start: number;
  progress?: number;
  min?: number;
  max?: number;
  value?: number;
  unit?: string;
  color: string;
  width?: number;
  tickH?: number;
}) => {
  const pp = p(frame, start, 44, easeOutBack);
  const v = value ?? min + (max - min) * clamp01(progress) * pp;
  const ratio = clamp01((v - min) / Math.max(1, max - min));
  const major = 10;
  const markerX = ratio * width;
  return (
    <div style={{ width, position: "relative", paddingBottom: 70 }}>
      <div style={{ position: "relative", height: tickH + 30 }}>
        {Array.from({ length: major + 1 }, (_, i) => {
          const t = i / major;
          const x = t * width;
          const h = i % 5 === 0 ? tickH : tickH * 0.55;
          return (
            <div key={i}>
              <div style={{ position: "absolute", left: x, top: 0, width: i % 5 === 0 ? 4 : 2, height: h, backgroundColor: i % 5 === 0 ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.35)" }} />
              {i % 5 === 0 ? (
                <span style={{ position: "absolute", left: x - 20, top: tickH + 6, width: 44, textAlign: "center", fontFamily: "'Cascadia Mono','Consolas',monospace", fontSize: 22, color: "rgba(255,255,255,0.5)" }}>
                  {Math.round(min + (max - min) * t)}
                </span>
              ) : null}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: markerX - 26, top: -14, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: color, transform: "rotate(45deg)", boxShadow: `0 0 40px ${color}99`, border: `3px solid rgba(255,255,255,0.85)` }} />
          <div style={{ width: 6, height: 26, backgroundColor: color, marginTop: -10, boxShadow: `0 0 20px ${color}` }} />
        </div>
      </div>
      <div style={{ position: "absolute", right: 0, top: tickH + 58, fontFamily: "'Cascadia Mono','Consolas',monospace", fontSize: 54, fontWeight: 800, color: "#fff", textShadow: `0 0 30px ${color}88` }}>
        {Math.round(v)}
        <span style={{ fontSize: 30, color }}>{unit}</span>
      </div>
      <div style={{ position: "absolute", left: 0, top: tickH + 66, fontFamily: "'Microsoft YaHei',sans-serif", fontSize: 24, color: "rgba(255,255,255,0.4)" }}>
        PROGRESS SCALE · DETERMINISTIC
      </div>
      <div style={{ position: "absolute", left: 0, top: tickH - 26, width: "100%", height: 3, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.1)" }}>
        <div style={{ width: `${ratio * 100}%`, height: "100%", backgroundColor: color, boxShadow: `0 0 18px ${color}88` }} />
      </div>
    </div>
  );
};

/* =========================================================
 * 12. CompareRace - 对比竞速条（A/B 条递增 + 数值）
 * ========================================================= */
export const CompareRace = ({
  frame,
  start,
  aLabel,
  aValue,
  bLabel,
  bValue,
  aColor,
  bColor,
  width = 820,
}: {
  frame: number;
  start: number;
  aLabel: string;
  aValue: number;
  bLabel: string;
  bValue: number;
  aColor: string;
  bColor: string;
  width?: number;
}) => {
  const max = Math.max(aValue, bValue, 1) * 1.15;
  const bar = (v: number, st: number, c: string, label: string) => {
    const pp = p(frame, st, 36, easeOutBack);
    const w = (v / max) * width * pp;
    const count = Math.round(v * pp);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontFamily: "'Microsoft YaHei',sans-serif", fontSize: 38, fontWeight: 700, color: "#fff" }}>{label}</span>
          <span style={{ fontFamily: "'Cascadia Mono','Consolas',monospace", fontSize: 46, fontWeight: 800, color: c, textShadow: `0 0 24px ${c}66` }}>{count}</span>
        </div>
        <div style={{ width, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
          <div style={{ width: w, height: "100%", borderRadius: 15, background: `linear-gradient(90deg, ${c}66, ${c})`, boxShadow: `0 0 26px ${c}88` }} />
        </div>
      </div>
    );
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 46, width }}>
      {bar(aValue, start, aColor, aLabel)}
      {bar(bValue, start + 14, bColor, bLabel)}
    </div>
  );
};

/* =========================================================
 * 13. Sparkline - 迷你趋势线（指标卡内嵌）
 * ========================================================= */
export const Sparkline = ({
  frame,
  start,
  values,
  color,
  width = 220,
  height = 56,
}: {
  frame: number;
  start: number;
  values: number[];
  color: string;
  width?: number;
  height?: number;
}) => {
  const safe = values.length > 1 ? values : [0, values[0] ?? 1, 0];
  const pts = toPoints(safe, width, height, 4);
  const path = buildLinePath(pts);
  const pp = p(frame, start, 18);
  const dash = 2000;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={`${path} L${pts[pts.length - 1][0]},${height} L${pts[0][0]},${height} Z`} fill={color} opacity={0.18 * pp} />
      <path d={path} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeDasharray={dash} strokeDashoffset={dash * (1 - pp)} />
    </svg>
  );
};

/* =========================================================
 * 14. CornerBrackets - 角落瞄准框（画面型点缀）
 * ========================================================= */
export const CornerBrackets = ({
  frame,
  color,
  len = 46,
  inset = 60,
}: {
  frame: number;
  color: string;
  len?: number;
  inset?: number;
}) => {
  const blink = 0.5 + 0.5 * Math.abs(Math.sin(frame / 26));
  const b: CSSProperties = { position: "absolute", width: len, height: len, borderColor: color, opacity: 0.4 + blink * 0.5 };
  return (
    <>
      <div style={{ top: inset, left: inset, ...b, borderLeft: "3px solid", borderTop: "3px solid" }} />
      <div style={{ top: inset, right: inset, ...b, borderRight: "3px solid", borderTop: "3px solid" }} />
      <div style={{ bottom: inset, left: inset, ...b, borderLeft: "3px solid", borderBottom: "3px solid" }} />
      <div style={{ bottom: inset, right: inset, ...b, borderRight: "3px solid", borderBottom: "3px solid" }} />
    </>
  );
};
/* =========================================================
 * 15. rampSeries - 由单值合成确定性上升序列（终点 = value）
 * ========================================================= */
export const rampSeries = (value: number, n = 6): number[] => {
  const start = Math.max(1, value * 0.35);
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const wobble = Math.sin(i * 2.3) * value * 0.04;
    return Math.max(0, Math.round(start + (value - start) * t + wobble));
  });
};
/* =========================================================
 * 16. TypewriterTerminal - 终端黑窗打字机（借鉴 claude-typer）
 *     mac 红绿灯标题栏 + 等宽字体逐行打字 + 3D 倾斜透视
 *     tilt: startX/Y → endX/Y（easeOutCubic，perspective 透视）
 * ========================================================= */
export type TyperLine = string | { prompt: string; output: string };

export const TypewriterTerminal = ({
  frame,
  start,
  lines,
  title = "vibe-code",
  accent = "#7c5cff",
  width = 1000,
  fontSize = 32,
  lineHeight = 1.7,
  charsPerFrame = 1.6,
  caret = true,
  tilt = { startX: 9.2, startY: 0, endX: -2.2, endY: 10.5, perspective: 600, duration: 120 },
}: {
  frame: number;
  start: number;
  lines: TyperLine[];
  title?: string;
  accent?: string;
  width?: number;
  fontSize?: number;
  lineHeight?: number;
  charsPerFrame?: number;
  caret?: boolean;
  tilt?: { startX?: number; startY?: number; endX?: number; endY?: number; perspective?: number; duration?: number };
}) => {
  const total = lines.reduce(
    (n, l) => n + (typeof l === "string" ? l.length : l.prompt.length + l.output.length),
    0
  );
  const typed = Math.max(0, Math.min(total, Math.floor((frame - start) * charsPerFrame)));
  const blink = Math.floor(frame / 9) % 2 === 0;
  const enter = easeOutBack(clamp01((frame - start) / 28));
  const tDur = Math.max(1, tilt.duration ?? 120);
  const tp = easeOut(clamp01((frame - start) / tDur));
  const rotX = (tilt.startX ?? 9.2) + ((tilt.endX ?? -2.2) - (tilt.startX ?? 9.2)) * tp;
  const rotY = (tilt.startY ?? 0) + ((tilt.endY ?? 10.5) - (tilt.startY ?? 0)) * tp;
  const mono = "'Cascadia Mono','Consolas',monospace";
  const caretStyle: CSSProperties = {
    display: "inline-block",
    width: Math.max(3, fontSize * 0.14),
    height: fontSize * 0.95,
    backgroundColor: accent,
    verticalAlign: "-0.12em",
    marginLeft: 6,
    opacity: blink ? 1 : 0.15,
  };

  let consumed = 0;
  const rows = lines.map((line, i) => {
    const prompt = typeof line === "string" ? "" : line.prompt;
    const body = typeof line === "string" ? line : line.output;
    const lineTotal = prompt.length + body.length;
    const base = consumed;
    consumed += lineTotal;
    const inLine = Math.max(0, Math.min(lineTotal, typed - base));
    const active = typed > base;
    const last = i === lines.length - 1;
    const done = typed >= consumed;
    const showCaret = caret && active && (inLine < lineTotal || (last && done));
    return (
      <div
        key={i}
        style={{
          display: "flex",
          alignItems: "center",
          minHeight: fontSize * lineHeight,
          opacity: active ? 1 : 0,
          transform: active ? "none" : "translateY(10px)",
          whiteSpace: "pre-wrap",
        }}
      >
        {prompt ? (
          <span style={{ color: accent, fontWeight: 700, marginRight: 12, flexShrink: 0 }}>
            {prompt.slice(0, Math.min(inLine, prompt.length))}
          </span>
        ) : null}
        <span style={{ color: "#d9dbef" }}>
          {body.slice(0, Math.max(0, inLine - prompt.length))}
        </span>
        {showCaret ? <span style={caretStyle} /> : null}
      </div>
    );
  });

  return (
    <div
      style={{
        width,
        perspective: tilt.perspective ?? 600,
        transform: `translateY(${(1 - enter) * 46}px) scale(${0.9 + enter * 0.1})`,
      }}
    >
      <div
        style={{
          borderRadius: 18,
          overflow: "hidden",
          border: "1px solid rgba(255,255,255,0.14)",
          background: "linear-gradient(180deg,#171722 0%,#0f0f19 100%)",
          boxShadow: `0 30px 90px rgba(0,0,0,0.6), 0 0 70px ${accent}26`,
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          transformStyle: "preserve-3d",
          transformOrigin: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "16px 20px",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(255,255,255,0.04)",
          }}
        >
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div key={c} style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: c }} />
          ))}
          <span style={{ marginLeft: 12, fontFamily: mono, fontSize: fontSize * 0.72, letterSpacing: 1.5, color: "rgba(255,255,255,0.55)" }}>
            {title}
          </span>
          <span style={{ marginLeft: "auto", fontFamily: mono, fontSize: fontSize * 0.6, letterSpacing: 2, color: accent }}>
            ● RUN
          </span>
        </div>
        <div style={{ padding: "26px 30px 30px", fontFamily: mono, fontSize, lineHeight, textAlign: "left" }}>
          {rows}
        </div>
      </div>
    </div>
  );
};
