import type { SceneRenderProps } from "./types";
import { theme, FONT_BODY } from "../kit/theme";
import { Pipeline } from "../kit/demos";
import { SceneShell } from "../kit/sceneKit";

export const FlowScene = ({ cue, time, frame, props, shotStart }: SceneRenderProps) => {
  const items = (props?.items as string[] | undefined) ?? [cue.text];
  const steps = items.slice(0, 5);
  const base = cue.start - (shotStart ?? 0);
  const t0 = (base + 0.2) * 30;

  return (
    <SceneShell label="FLOW">
      <Pipeline frame={frame} start={t0} steps={steps} colors={theme.decor.colors} width={760} nodeSize={104} perStep={26} />
      <div
        style={{
          position: "absolute",
          bottom: 300,
          left: theme.composition.paddingX + 40,
          right: theme.composition.paddingX + 40,
          maxWidth: 860,
          fontFamily: FONT_BODY,
          fontSize: 30,
          lineHeight: 1.4,
          color: theme.textMuted,
          textAlign: "center",
        }}
      >
        {cue.text}
      </div>
    </SceneShell>
  );
};