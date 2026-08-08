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