import type { Cue } from "../types";

export type SceneName =
  | "title"
  | "keyword"
  | "list"
  | "data"
  | "metricrow"
  | "compare"
  | "flow"
  | "quote"
  | "spotlight";

export type SceneProps = Record<string, unknown>;

export type SceneRenderProps = {
  cue: Cue;
  time: number;
  frame: number;
  props?: SceneProps;
  shotStart?: number;
};
