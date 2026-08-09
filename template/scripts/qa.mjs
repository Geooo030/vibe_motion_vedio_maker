import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

const HELP = `用法: node scripts/qa.mjs [选项]
选项:
  --shot <id|index>  只抽指定镜头（默认全部）
  --draft            草稿模式抽帧 (--scale=0.5)，默认
  --final            全分辨率抽帧
  --help             显示帮助`;

const parseArgs = () => {
  const o = { shot: null, draft: true };
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    const k = a[i];
    if (k === "--shot") o.shot = a[++i] ?? null;
    else if (k === "--draft") o.draft = true;
    else if (k === "--final") o.draft = false;
    else if (k === "--help") {
      console.log(HELP);
      process.exit(0);
    }
  }
  return o;
};

const REMOTION_CLI = path.join(
  root,
  "node_modules",
  "@remotion",
  "cli",
  "remotion-cli.js",
);

/** 直接以 node 运行 remotion CLI（数组参数，避免 Windows cmd 引号拆断问题）。 */
const runNode = (args) => {
  const res = spawnSync(process.execPath, [REMOTION_CLI, ...args], {
    encoding: "utf8",
    stdio: "inherit",
  });
  if (res.status !== 0) {
    throw new Error(`remotion CLI 失败 (${res.status}): ${args.join(" ")}`);
  }
};

const log = (msg) => console.log(`[qa] ${msg}`);

const findBrowser = () => {
  const candidates = [
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  ];
  return candidates.find((c) => fs.existsSync(c)) ?? null;
};

const main = () => {
  const opts = parseArgs();
  const planPath = path.join(root, "src", "shots.json");
  if (!fs.existsSync(planPath)) {
    throw new Error(`缺少 ${planPath}，请先运行 node scripts/plan.mjs 或 scripts/render.mjs`);
  }
  const plan = JSON.parse(fs.readFileSync(planPath, "utf-8"));
  const qaDir = path.join(root, "qa-frames");
  fs.mkdirSync(qaDir, { recursive: true });

  const targets = opts.shot
    ? plan.shots.filter((s) => s.id === opts.shot || String(s.index) === String(opts.shot))
    : plan.shots;
  const browser = findBrowser();

  for (const shot of targets) {
    const dur = shot.end - shot.start;
    const frames = {
      a: Math.round((0.12 + (shot.start - shot.start)) * plan.fps),
      b: Math.round((dur / 2) * plan.fps),
      c: Math.max(1, Math.round((dur - 0.12) * plan.fps)),
    };
    for (const [label, frame] of Object.entries(frames)) {
      const outFile = path.join(qaDir, `shot-${shot.id}-${label}.png`);
      log(`抽帧 ${shot.id} [${label}] frame=${frame} -> ${path.basename(outFile)}`);
      const args = [
        "still",
        "src/index.ts",
        `shot-${shot.id}`,
        outFile,
        "--frame",
        String(frame),
      ];
      if (browser) args.push("--browser-executable", browser);
      if (opts.draft) args.push("--scale=0.5");
      runNode(args);
    }
  }
  log(`QA 抽帧完成: ${qaDir}`);
};

try {
  main();
} catch (err) {
  console.error(`[qa] 失败: ${err.message}`);
  process.exit(1);
}


