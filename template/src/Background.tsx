import { AbsoluteFill } from "remotion";

const PALETTE = ["#5b8cff", "#7c5bff", "#ff5b8c", "#ffb35b"];

export const Background = ({ frame }: { frame: number }) => {
  const blobs = PALETTE.map((color, i) => {
    const size = 460 + (i % 2) * 280;
    const left = 8 + i * 24 + Math.sin(frame / 45 + i * 1.9) * 55;
    const top = 6 + ((i * 37) % 62) + Math.sin(frame / 60 + i * 2.3) * 40;
    return (
      <div
        key={color}
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: "50%",
          left: `${left}%`,
          top: `${top}%`,
          background: `radial-gradient(circle, ${color}55 0%, transparent 70%)`,
          filter: "blur(46px)",
        }}
      />
    );
  });

  return (
    <AbsoluteFill>
      {blobs}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(11,15,28,0) 0%, rgba(11,15,28,0.55) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};