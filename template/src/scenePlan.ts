import type { Cue, Cues } from "./types";
import type { SceneName, SceneProps } from "./scenes/types";

export type ShotItem = {
  id: string;
  index: number;
  start: number;
  end: number;
  text: string;
  cues: Cue[];
  tags: string[];
  scene: SceneName;
  props: SceneProps;
};

export type ShotPlan = {
  fps: number;
  width: number;
  height: number;
  duration: number;
  shots: ShotItem[];
};

type Classified = { scene: SceneName; props: SceneProps; tags: string[] };

const NUM = /(\d+(?:\.\d+)?)/;

const extractNumbers = (text: string): number[] =>
  (text.match(/\d+(?:\.\d+)?/g) ?? [])
    .map((s) => Math.round(parseFloat(s)))
    .slice(0, 6);

const extractNumber = (text: string): number | null => {
  const m = text.match(NUM);
  return m ? Math.round(parseFloat(m[1])) : null;
};

const extractUnit = (text: string): string => {
  const m = text.match(/(\d+(?:\.\d+)?)\s*([%％倍万亿人个家天年元台次件条])/);
  return m ? m[2] : "%";
};

/** 流程步骤：取"分为X步："后按分号切分，去掉"第X步"前缀与衔接词。 */
const extractFlowSteps = (text: string, max = 5): string[] => {
  const ci = text.search(/[：:]/);
  const body = ci >= 0 ? text.slice(ci + 1) : text;
  return body
    .split(/[；;。！？!?]/)
    .map((s) =>
      s
        .replace(/^[，,·\s]+/, "")
        .replace(/^第[一二三四五六七八九十百]+步[，,]?/, "")
        .replace(/^[，,·\s]+/, "")
        .trim(),
    )
    .filter((s) => s.length > 0 && s.length <= 24 && !/^[一二三四五六七八九十]+步$/.test(s))
    .slice(0, max);
};

/** 要点列表：去掉引导词后按顿号/逗号切分。 */
const splitItems = (text: string, max = 5): string[] =>
  text
    .replace(/^(?:它|其)?(?:中|主要|一共)?(?:包括|分别是|有|分为|整个流程(?:分为)?)/, "")
    .replace(/^[，,·\s]+/, "")
    .split(/[、；;，,。！？!?：:]/)
    .map((s) => s.replace(/[一二三四五六七八九十]+个方面$/, "").replace(/^[，,·\s]+/, "").trim())
    .filter((s) => s.length > 0 && s.length <= 24 && !/^[一二三四五六七八九十]+步$/.test(s))
    .slice(0, max);

const extractKeywords = (text: string, max = 5): string[] =>
  text
    .split(/[，。、；;！？!?：:]/)
    .map((s) => s.replace(/^[\s·]+/, "").trim())
    .filter((s) => s.length >= 2 && s.length <= 14)
    .slice(0, max);

const sepCount = (text: string): number => (text.match(/[、；;，,]/g) ?? []).length;

const isFlowText = (text: string): boolean =>
  /(第一|第二|第三|第四|首先|然后|接着|最后|最终|步骤|流程|阶段|先后|分为|一步|两步|三步|四步)/.test(text);

/** 流程镜头判定：能拆出 >=2 步，或"分为X步/第X步"开头（靠后续合并补全步骤）。 */
const isFlowStart = (text: string): boolean =>
  isFlowText(text) &&
  (extractFlowSteps(text).length >= 2 ||
    /分为\s*[一二三四五六七八九十百]+步/.test(text) ||
    /^第[一二三四五六七八九十百]+步/.test(text));

const isListText = (text: string): boolean =>
  /(包括|分别是|主要有|有以下|方面|几点|三个|四种|五种|六种|几种|两类)/.test(text) || sepCount(text) >= 3;

const isQuoteText = (text: string): boolean =>
  text.length <= 10 || /(记住|其实|关键是|核心是|最重要|一定要|相信|坚持|加油|没错|永远比|更重要|好的内容)/.test(text);

const isDataText = (text: string): boolean =>
  /%|％|\d+(?:\.\d+)?\s*(倍|万|亿|人|个|家|天|年|元|台|次|件|条)/.test(text) &&
  extractNumber(text) !== null &&
  text.length <= 48;

const isFinanceText = (text: string): boolean =>
  /股价|股市|行情|K线|涨跌|指数|大盘|走势|k线/.test(text);

const isTrendText = (text: string): boolean =>
  /提升|增长|上涨|提高|涨了|涨幅|翻了|增幅|上升|下降|下跌|跌了|降低|减少|下滑/.test(text);

const trendOf = (text: string): string =>
  /下降|下跌|跌了|跌|降低|减少|下滑/.test(text) ? "down" : "up";

const isCompareText = (text: string): boolean =>
  /比|高于|低于|超过|领先|提升|下降/.test(text) && extractNumber(text) !== null && text.length <= 52;

const chartFor = (text: string, numbers: number[]): string => {
  if (isFinanceText(text)) return "candle";
  if (isTrendText(text)) return "line";
  if (numbers.length >= 3) return "bar";
  return "gauge";
};

const tagForScene = (scene: SceneName): string[] => {
  switch (scene) {
    case "title":
      return ["tech", "brand"];
    case "data":
    case "metricrow":
      return ["data", "数字"];
    case "flow":
      return ["flow", "流程"];
    case "list":
      return ["list", "要点"];
    case "quote":
      return ["quote", "金句"];
    case "compare":
      return ["compare", "对比"];
    case "keyword":
      return ["keyword"];
    default:
      return ["spotlight"];
  }
};

const classifyCue = (cue: Cue, i: number): Classified => {
  const text = cue.text.trim();
  if (i === 0) {
    return {
      scene: "title",
      props: { kicker: "VIBE MOTION", ticker: extractKeywords(text, 4) },
      tags: tagForScene("title"),
    };
  }
  if (isDataText(text)) {
    const numbers = extractNumbers(text);
    return {
      scene: "data",
      props: {
        number: numbers[0] ?? extractNumber(text) ?? 100,
        numbers,
        unit: extractUnit(text),
        label: text,
        chart: chartFor(text, numbers),
        trend: trendOf(text),
      },
      tags: tagForScene("data"),
    };
  }
  if (isCompareText(text)) {
    const idx = text.search(/比|高于|低于|超过|领先|提升|下降/);
    const a = text.slice(0, Math.max(1, idx)).trim();
    const b = text.slice(idx + 1).trim();
    const nums = extractNumbers(text);
    const delta = nums[0] ?? extractNumber(text);
    return {
      scene: "compare",
      props: {
        a: a || text,
        b: b || "显著提升",
        delta,
        aValue: nums.length >= 2 ? nums[0] : 1,
        bValue: nums.length >= 2 ? nums[1] : delta !== null ? 1 + delta : 4,
      },
      tags: tagForScene("compare"),
    };
  }
  if (isFlowStart(text)) {
    return { scene: "flow", props: { items: extractFlowSteps(text) }, tags: tagForScene("flow") };
  }
  if (isListText(text)) return { scene: "list", props: { items: splitItems(text) }, tags: tagForScene("list") };
  if (isQuoteText(text)) return { scene: "quote", props: {}, tags: tagForScene("quote") };
  const keywords = extractKeywords(text);
  if (keywords.length >= 2 && keywords.length <= 4 && text.length <= 40) {
    return { scene: "keyword", props: { keywords }, tags: tagForScene("keyword") };
  }
  return { scene: "spotlight", props: {}, tags: tagForScene("spotlight") };
};

const mergeCues = (cues: Cue[], classified: Classified[]): ShotItem[] => {
  const shots: ShotItem[] = [];
  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i];
    const c = classified[i];
    shots.push({
      id: `s${shots.length}`,
      index: shots.length,
      start: cue.start,
      end: cue.end,
      text: cue.text,
      cues: [cue],
      tags: [...c.tags],
      scene: c.scene,
      props: { ...c.props },
    });
  }
  return shots;
};

const recomputeShot = (shot: ShotItem): ShotItem => {
  const all = shot.cues.map((c) => c.text.trim()).filter(Boolean);
  const text = all.join(" · ");
  const scenes = shot.cues.map((c, i) => classifyCue(c, shot.index === 0 && i === 0 ? 0 : i + 1));
  const dominant = scenes[0];

  let scene = dominant.scene;
  let props: SceneProps = { ...dominant.props };
  if (scene === "title") props = { ...props, ticker: extractKeywords(text, 4) };
  const tags = Array.from(new Set(scenes.flatMap((s) => s.tags)));

  if (scenes.every((s) => s.scene === "data") && scenes.length >= 2) {
    scene = "metricrow";
    props = {
      numbers: scenes.map((s) => ({
        value: (s.props.number as number | undefined) ?? 0,
        unit: (s.props.unit as string | undefined) ?? "%",
        label: (s.props.label as string | undefined) ?? "",
      })),
    };
    tags.push("data");
  } else if (scenes.some((s) => s.scene === "flow")) {
    scene = "flow";
    props = { items: extractFlowSteps(text) };
    tags.push("flow");
  } else if (scenes.some((s) => s.scene === "list")) {
    scene = "list";
    props = { items: splitItems(text) };
    tags.push("list");
  } else if (scenes.some((s) => s.scene === "data")) {
    scene = "data";
    props = dominant.scene === "data" ? dominant.props : { number: extractNumber(text), numbers: extractNumbers(text), unit: extractUnit(text), label: text, chart: "gauge", trend: trendOf(text) };
    tags.push("data");
  }

  return { ...shot, text, scene, props, tags: Array.from(new Set(tags)) };
};

const mergePair = (shots: ShotItem[], i: number): ShotItem[] => {
  const a = shots[i];
  const b = shots[i + 1];
  const merged: ShotItem = {
    id: a.id,
    index: a.index,
    start: a.start,
    end: b.end,
    text: a.text,
    cues: [...a.cues, ...b.cues],
    tags: Array.from(new Set([...a.tags, ...b.tags])),
    scene: a.scene,
    props: { ...a.props },
  };
  const out = shots.filter((_, k) => k !== i && k !== i + 1);
  out.splice(i, 0, merged);
  return out.map((s, idx) => ({ ...s, index: idx, id: `s${idx}` }));
};

/** 语义分镜 v2：把逐句 cues 合并为 4-8 个连续镜头。 */
export const buildShotPlan = (cues: Cue[]): ShotItem[] => {
  if (cues.length === 0) return [];
  const classified = cues.map((c, i) => classifyCue(c, i));
  let shots = mergeCues(cues, classified);

  // 1) 标题吸收短开场句
  if (shots.length >= 2 && shots[0].scene === "title" && shots[1].end - shots[1].start <= 4 && shots[1].scene !== "data" && shots[1].scene !== "flow") {
    shots = mergePair(shots, 0);
  }

  // 2) 流程链：连续 flow 镜头合并（含相邻的引导/收尾短句）
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < shots.length - 1; i++) {
      const a = shots[i];
      const b = shots[i + 1];
      const aFlow = a.scene === "flow" || a.tags.includes("flow");
      const bFlow = b.scene === "flow" || b.tags.includes("flow");
      if ((aFlow && bFlow) || (aFlow && (b.scene === "spotlight" || b.scene === "keyword") && b.end - b.start <= 5)) {
        shots = mergePair(shots, i);
        changed = true;
        break;
      }
    }
  }

  // 3) 连续 data 合并为 metricrow；data 与短关键词/聚光合并
  changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < shots.length - 1; i++) {
      const a = shots[i];
      const b = shots[i + 1];
      if (a.scene === "data" && (b.scene === "data" || ((b.scene === "spotlight" || b.scene === "keyword") && b.end - b.start <= 4.5))) {
        shots = mergePair(shots, i);
        changed = true;
        break;
      }
    }
  }

  // 4) list 引导 + 细节句合并
  changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < shots.length - 1; i++) {
      const a = shots[i];
      const b = shots[i + 1];
      const aList = a.scene === "list" || a.tags.includes("list");
      const bShort = b.scene === "spotlight" || b.scene === "keyword" || b.scene === "list";
      if (aList && bShort && (a.cues.length + b.cues.length) <= 5 && b.end - b.start <= 8) {
        shots = mergePair(shots, i);
        changed = true;
        break;
      }
    }
  }

  // 5) 短句（spotlight/keyword/quote）就近合并，最多 3 句一组
  changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < shots.length - 1; i++) {
      const a = shots[i];
      const b = shots[i + 1];
      const aShort = a.scene === "spotlight" || a.scene === "keyword";
      const bShort = b.scene === "spotlight" || b.scene === "keyword";
      if (aShort && bShort && a.cues.length + b.cues.length <= 3) {
        shots = mergePair(shots, i);
        changed = true;
        break;
      }
    }
  }

  // 6) 镜头数上限 8：合并时长最小的相邻对
  while (shots.length > 8) {
    let best = 0;
    let bestSum = Infinity;
    for (let i = 0; i < shots.length - 1; i++) {
      const sum = shots[i].end - shots[i].start + (shots[i + 1].end - shots[i + 1].start);
      if (sum < bestSum) {
        bestSum = sum;
        best = i;
      }
    }
    shots = mergePair(shots, best);
  }

  // 7) 镜头数下限 4：切分最长的镜头（在 cue 边界取最接近一半的位置）
  while (shots.length < 4 && shots.some((s) => s.cues.length >= 2)) {
    let target = -1;
    let bestMid = -1;
    let bestScore = Infinity;
    shots.forEach((s, idx) => {
      if (s.cues.length < 2) return;
      const half = (s.start + s.end) / 2;
      for (let k = 0; k < s.cues.length - 1; k++) {
        const boundary = s.cues[k].end;
        const score = Math.abs(boundary - half);
        if (score < bestScore) {
          bestScore = score;
          target = idx;
          bestMid = k;
        }
      }
    });
    if (target < 0) break;
    const s = shots[target];
    const left: ShotItem = { ...s, end: s.cues[bestMid].end, cues: s.cues.slice(0, bestMid + 1) };
    const right: ShotItem = { ...s, id: `sx`, index: s.index, start: s.cues[bestMid].end, cues: s.cues.slice(bestMid + 1) };
    const out = shots.filter((_, idx) => idx !== target);
    out.splice(target, 0, left, right);
    shots = out.map((x, idx) => ({ ...x, index: idx, id: `s${idx}` }));
  }

  return shots.map(recomputeShot);
};

/** 从 cues.json 构建完整 ShotPlan 并校验镜头时长之和 = 总时长（误差 ≤0.1s）。 */
export const planFromCues = (cues: Cues): ShotPlan => {
  const shots = buildShotPlan(cues.cues);
  const sum = shots.reduce((acc, s) => acc + (s.end - s.start), 0);
  const diff = Math.abs(sum - cues.duration);
  if (diff > 0.1) {
    throw new Error(`分镜时长校验失败: 镜头合计 ${sum.toFixed(3)}s vs 总时长 ${cues.duration.toFixed(3)}s (误差 ${diff.toFixed(3)}s)`);
  }
  return {
    fps: cues.fps,
    width: cues.width,
    height: cues.height,
    duration: cues.duration,
    shots,
  };
};