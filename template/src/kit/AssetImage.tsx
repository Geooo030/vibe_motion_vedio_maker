import { useState } from "react";
import type { CSSProperties } from "react";
import { staticFile } from "remotion";
import { theme } from "./theme";

/**
 * 素材入画：读取冻结在项目素材目录（渲染前已同步进 public/素材）的图片。
 * 文件缺失时整体隐藏并降级为空（父组件提供纯图形内容时不受影响）。
 */
export const AssetImage = ({
  path,
  style,
  radius,
  highlight = true,
  caption,
}: {
  path: string;
  style?: CSSProperties;
  radius?: number;
  highlight?: boolean;
  caption?: string;
}) => {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  const r = radius ?? theme.radius.lg;
  return (
    <div
      style={{
        position: "relative",
        borderRadius: r,
        overflow: "hidden",
        backgroundColor: theme.surfaceStrong,
        ...style,
      }}
    >
      <img
        src={staticFile(path)}
        alt={caption ?? ""}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        onError={() => setFailed(true)}
      />
      {highlight ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: `1px solid ${theme.primary}66`,
            borderRadius: r,
            boxShadow: `inset 0 0 60px ${theme.background}99`,
          }}
        />
      ) : null}
    </div>
  );
};
