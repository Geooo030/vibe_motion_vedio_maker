import type { CSSProperties, ReactNode } from "react";
import { Easing, interpolate } from "remotion";
import { clamp01 } from "./motion";

export type TransitionKind =
  | "push"
  | "scale-swap"
  | "iris"
  | "diagonal"
  | "crossfade"
  | "glitch";

export const TRANSITION_KINDS: TransitionKind[] = [
  "push",
  "scale-swap",
  "iris",
  "diagonal",
  "crossfade",
  "glitch",
];

/** 按镜头局部时间计算入场/出场包络（纯 transform/opacity/clip-path，无滤镜、无 WebGL）。 */
const envelope = (
  kind: TransitionKind,
  local: number,
  duration: number,
): CSSProperties => {
  const tIn = 0.45;
  const tOut = 0.4;
  const enter = clamp01(local / tIn);
  const exit = clamp01((duration - local) / tOut);
  const eEnter = Easing.out(Easing.cubic)(enter);
  const eExit = Easing.out(Easing.cubic)(exit);
  const opacity = Math.min(eEnter, eExit);

  switch (kind) {
    case "crossfade":
      return { opacity };
    case "push": {
      const tx = (1 - eEnter) * 90 - (1 - eExit) * 90;
      return { opacity, transform: `translateX(${tx}px)` };
    }
    case "scale-swap": {
      const scale = 1 + (1 - eEnter) * 0.07 + (1 - eExit) * 0.05;
      return { opacity, transform: `scale(${scale})` };
    }
    case "iris": {
      const r = Math.min(eEnter, eExit) * 141;
      return { clipPath: `circle(${r}% at 50% 50%)` };
    }
    case "diagonal": {
      const w = Math.min(eEnter, eExit) * 100;
      return { clipPath: `polygon(${100 - w}% 0, 100% 0, 100% 100%, ${100 - w}% 100%)` };
    }
    case "glitch": {
      const jitter =
        (1 - eEnter) * Math.sin(local * 90) * 7 +
        (1 - eExit) * Math.sin(local * 120) * 5;
      const slice1 = (1 - eEnter) * Math.abs(Math.sin(local * 47)) * 6;
      const slice2 = (1 - eExit) * Math.abs(Math.cos(local * 63)) * 5;
      return {
        opacity,
        transform: `translateX(${jitter}px)`,
        clipPath: `inset(${slice1}% 0 ${slice2}% 0)`,
      };
    }
  }
};

/** 镜头级转场包络：每个镜头独立渲染时自带入场/出场过渡，拼接后即为镜头间转场。 */
export const ShotTransition = ({
  frame,
  fps,
  duration,
  kind,
  children,
  style,
}: {
  frame: number;
  fps: number;
  duration: number;
  kind: TransitionKind;
  children: ReactNode;
  style?: CSSProperties;
}) => {
  const local = frame / fps;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        ...envelope(kind, local, duration),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** 确定性转场选取：按镜头序号轮流取，避免相邻重复。 */
export const pickTransition = (index: number): TransitionKind =>
  TRANSITION_KINDS[index % TRANSITION_KINDS.length];

export const t = interpolate;
