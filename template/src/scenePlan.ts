import type { Cue } from "./types";
import type { SceneName, SceneProps } from "./scenes/types";

export type ScenePlan = {
  scene: SceneName;
  cue: Cue;
  props: SceneProps;
};

const NUM = /(\d+(?:\.\d+)?)/;

const extractNumber = (text: string): number | null => {
  const m = text.match(NUM);
  return m ? Math.round(parseFloat(m[1])) : null;
};

const extractUnit = (text: string): string => {
  const m = text.match(/(\d+(?:\.\d+)?)\s*([%％倍万亿人个家天年元台])/);
  return m ? m[2] : "%";
};

const splitItems = (text: string, max = 5): string[] =>
  text
    .replace(/^(它|其|其中包括|主要包括|包括|分别是|主要有|有|一共有|分为|整个流程分为)/, "")
    .trim()
    .split(/[、；;，,。！？!?：:]/)
    .map((s) => s.replace(/^第[一二三四五六七八九]步[,，]?/, "").replace(/[一二三四五六七八九十]+个方面$/, "").trim())
    .filter((s) => s.length > 0 && s.length <= 24 && !/^[一二三四五六七八九十]+步$/.test(s))
    .slice(0, max);

const extractKeywords = (text: string, max = 4): string[] =>
  text
    .split(/[，。、；;！？!?]/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 10)
    .slice(0, max);

const sepCount = (text: string): number => (text.match(/[、；;，,]/g) ?? []).length;

export const buildScenePlan = (cues: Cue[]): ScenePlan[] =>
  cues.map((cue, i): ScenePlan => {
    const text = cue.text.trim();

    if (i === 0) {
      return { scene: "title", cue, props: { kicker: "VIBE MOTION" } };
    }

    if (
      /%|％|\d+(?:\.\d+)?\s*(倍|万|亿|人|个|家|天|年|元|台)/.test(text) &&
      extractNumber(text) !== null &&
      text.length <= 42
    ) {
      return {
        scene: "data",
        cue,
        props: { number: extractNumber(text), unit: extractUnit(text), label: text },
      };
    }

    if (/(第一|第二|第三|第四|首先|然后|接着|最后|最终|步骤|流程|阶段|先后|分为)/.test(text)) {
      return { scene: "flow", cue, props: { items: splitItems(text) } };
    }

    if (/(包括|分别是|主要有|有以下|方面|几点|三个|四种|五种)/.test(text) || sepCount(text) >= 3) {
      return { scene: "list", cue, props: { items: splitItems(text) } };
    }

    if (text.length <= 14 || /(记住|其实|关键是|核心是|最重要|一定要|相信|坚持|加油|没错)/.test(text)) {
      return { scene: "quote", cue, props: {} };
    }

    const keywords = extractKeywords(text);
    if (keywords.length >= 2 && keywords.length <= 4 && text.length <= 40) {
      return { scene: "keyword", cue, props: { keywords } };
    }

    return { scene: "spotlight", cue, props: {} };
  });
