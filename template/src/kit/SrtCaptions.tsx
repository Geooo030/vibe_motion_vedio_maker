import type { CSSProperties } from "react";
import type { Cue } from "../types";
import { theme, FONT_MONO } from "./theme";

/** 底部口播字幕：当前句 + 句内进度条，风格与设计系统一致。 */
export const SrtCaptions = ({
  cue,
  progress,
  style,
}: {
  cue: Cue;
  progress: number;
  style?: CSSProperties;
}) => {
  const p = Math.min(1, Math.max(0, progress));
  return (
    <div
      style={{
        position: "absolute",
        left: theme.composition.paddingX - 20,
        right: theme.composition.paddingX - 20,
        bottom: 140,
        display: "flex",
        flexDirection: "column",
        gap: 14,
        alignItems: "center",
        ...style,
      }}
    >
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: theme.type.caption,
          color: theme.primary,
          letterSpacing: 8,
          opacity: 0.9,
        }}
      >
        ◤ 字幕
      </div>
      <div
        style={{
          fontFamily: "'Microsoft YaHei', sans-serif",
          fontSize: theme.type.body,
          lineHeight: 1.4,
          fontWeight: 600,
          color: theme.text,
          textAlign: "center",
          backgroundColor: "rgba(5,8,16,0.55)",
          border: `1px solid ${theme.primary}44`,
          borderRadius: theme.radius.md,
          padding: "18px 36px",
          maxWidth: "82%",
          boxShadow: "0 12px 40px rgba(0,0,0,0.35)",
        }}
      >
        {cue.text}
      </div>
      <div
        style={{
          width: "56%",
          height: 6,
          borderRadius: 3,
          backgroundColor: "rgba(255,255,255,0.12)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${p * 100}%`,
            height: "100%",
            backgroundColor: theme.primary,
            boxShadow: `0 0 14px ${theme.primary}99`,
          }}
        />
      </div>
    </div>
  );
};
