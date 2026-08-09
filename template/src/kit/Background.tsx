import { AbsoluteFill, staticFile } from "remotion";
import { theme } from "./theme";

const GRADIENT_FILES: Record<string, string> = {
  "aurora-blue": "assets/gradients/aurora-blue.png",
  violet: "assets/gradients/violet.png",
  sunset: "assets/gradients/sunset.png",
  forest: "assets/gradients/forest.png",
  vibe: "assets/gradients/vibe.png",
};

const BLOB_FILES = [
  "assets/gradients/blob-violet.png",
  "assets/gradients/blob-warm.png",
  "assets/gradients/blob-blue.png",
];

/**
 * 背景：预烘焙渐变 PNG（逐帧零重绘）+ 光斑 PNG 仅做 transform 漂移/呼吸。
 * 避免逐帧 radial-gradient 与重阴影（软件渲染瓶颈）。
 */
export const Background = ({ frame }: { frame: number }) => {
  const base = GRADIENT_FILES[theme.gradient] ?? GRADIENT_FILES["vibe"];
  return (
    <AbsoluteFill style={{ backgroundColor: theme.background }}>
      <img
        src={staticFile(base)}
        alt=""
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />
      {BLOB_FILES.map((file, i) => {
        const driftX = 60 + Math.sin(frame / 70 + i * 2.1) * 46;
        const driftY = 90 + Math.cos(frame / 80 + i * 1.7) * 60;
        const breathe = 1 + 0.06 * Math.sin(frame / 45 + i * 1.3);
        const size = 640 + (i % 2) * 260;
        return (
          <img
            key={file}
            src={staticFile(file)}
            alt=""
            style={{
              position: "absolute",
              width: size,
              height: size,
              left: `${driftX}%`,
              top: `${driftY}%`,
              transform: `translate(-50%, -50%) scale(${breathe})`,
              opacity: 0.5,
              pointerEvents: "none",
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          inset: 0,
          border: `1px solid ${theme.primary}22`,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};