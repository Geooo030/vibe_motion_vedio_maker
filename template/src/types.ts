export type Cue = {
  index: number;
  start: number;
  end: number;
  text: string;
};

export type Cues = {
  fps: number;
  width: number;
  height: number;
  duration: number;
  cues: Cue[];
};

export type AssetNeed = {
  key: string;
  kind: "image" | "logo" | "icon";
  query: string;
  fallback: boolean;
};
