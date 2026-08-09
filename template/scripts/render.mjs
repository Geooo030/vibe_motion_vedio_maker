import { execSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

const HELP = `用法: node scripts/render.mjs [选项]
选项:
  --draft            草稿模式 (--scale=0.5 --jpeg-quality=70)，QA/迭代默认
  --final            终稿模式（全分辨率，默认）
  --shot <id|index>  只重渲指定镜头（如 s2 或 2），随后重新拼接
  --out <path>       最终成片输出路径（默认 <模板>/final.mp4）
  --browser <path>   Edge/Chrome 可执行文件路径（自动探测本机 Edge）
  --concurrency <n>  覆盖并发数（默认=物理核心数，禁止超过逻辑线程数）
  --no-plan          跳过分镜刷新（shots.json 已是最新时）
  --no-concat        只渲染镜头，不拼接（配合 --shot 单镜头调试）
  --help             显示帮助`;

const parseArgs = () => {
  const o = {
    draft: false,
    shot: null,
    out: null,
    browser: null,
    concurrency: null,
    plan: true,
    concat: true,
  };
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    const k = a[i];
    if (k === "--draft") o.draft = true;
    else if (k === "--final") o.draft = false;
    else if (k === "--shot") o.shot = a[++i] ?? null;
    else if (k === "--out") o.out = a[++i] ?? null;
    else if (k === "--browser") o.browser = a[++i] ?? null;
    else if (k === "--concurrency") o.concurrency = parseInt(a[++i] ?? "", 10);
    else if (k === "--no-plan") o.plan = false;
    else if (k === "--no-concat") o.concat = false;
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

const runBin = (bin, args, opts = {}) => {
  const res = spawnSync(bin, args, {
    encoding: "utf8",
    stdio: opts.inherit ? "inherit" : "pipe",
  });
  if (res.status !== 0) {
    throw new Error(`命令失败 (${res.status}): ${bin} ${args.join(" ")}\n${res.stderr ?? ""}`);
  }
  return res.stdout ?? "";
};

const log = (msg) => console.log(`[render] ${msg}`);

/** 物理核心数探测：优先 WMI，失败时退回逻辑核一半。 */
const physicalCores = () => {
  const logical = os.cpus().length;
  try {
    const out = execSync(
      'powershell -NoProfile -Command "(Get-CimInstance Win32_Processor | Measure-Object -Property NumberOfCores -Sum).Sum"',
      { encoding: "utf8", timeout: 20000 },
    ).trim();
    const n = parseInt(out, 10);
    if (Number.isFinite(n) && n > 0 && n <= logical) return n;
  } catch {
    // 忽略，走退回逻辑
  }
  return Math.max(1, Math.round(logical / 2));
};

const findBrowser = (explicit) => {
  if (explicit && fs.existsSync(explicit)) return explicit;
  const candidates = [
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ];
  return candidates.find((c) => fs.existsSync(c)) ?? null;
};

const ensurePlan = () => {
  const cuesPath = path.join(root, "src", "cues.json");
  const shotsPath = path.join(root, "src", "shots.json");
  if (!fs.existsSync(cuesPath)) {
    throw new Error(`缺少 ${cuesPath}，请先运行 py scripts/tts.py 生成语音与时间轴`);
  }
  const stale =
    !fs.existsSync(shotsPath) ||
    fs.statSync(cuesPath).mtimeMs > fs.statSync(shotsPath).mtimeMs;
  if (stale) {
    log("刷新分镜 (cues.json 已更新)");
    runBin(process.execPath, [path.join(here, "plan.mjs")]);
  }
};

const readPlan = () => {
  const shotsPath = path.join(root, "src", "shots.json");
  return JSON.parse(fs.readFileSync(shotsPath, "utf-8"));
};

const syncAssets = () => {
  const src = path.join(root, "..", "素材");
  const dst = path.join(root, "public", "素材");
  if (!fs.existsSync(src)) return false;
  fs.mkdirSync(dst, { recursive: true });
  const copyDir = (from, to) => {
    for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
      const s = path.join(from, entry.name);
      const d = path.join(to, entry.name);
      if (entry.isDirectory()) {
        fs.mkdirSync(d, { recursive: true });
        copyDir(s, d);
      } else if (entry.isFile()) {
        fs.copyFileSync(s, d);
      }
    }
  };
  copyDir(src, dst);
  log(`已同步素材 -> public/素材 (${fs.readdirSync(dst).length} 项)`);
  return true;
};

const ffprobe = (file) => {
  const out = runBin("ffprobe", [
    "-v", "error",
    "-select_streams", "v:0",
    "-show_entries", "stream=codec_name,width,height,r_frame_rate",
    "-show_entries", "format=duration",
    "-of", "json",
    file,
  ]);
  const j = JSON.parse(out);
  const s = j.streams?.[0];
  return {
    codec: s?.codec_name ?? "",
    width: s?.width ?? 0,
    height: s?.height ?? 0,
    fps: s?.r_frame_rate ?? "",
    duration: parseFloat(j.format?.duration ?? "0"),
  };
};

const renderShot = (shot, opts, cores, browser) => {
  const shotsDir = path.join(root, "shots");
  fs.mkdirSync(shotsDir, { recursive: true });
  const outFile = path.join(shotsDir, `shot-${shot.id}.mp4`);
  const target = `${shot.end - shot.start}s`;
  const t0 = Date.now();
  log(
    `渲染镜头 ${shot.id} [${shot.start}s-${shot.end}s] ${shot.scene} ` +
      `${opts.draft ? "(草稿)" : "(终稿)"} 时长=${target}`,
  );
  const args = [
    "render",
    "src/index.ts",
    `shot-${shot.id}`,
    outFile,
    "--concurrency",
    String(cores),
  ];
  if (browser) args.push("--browser-executable", browser);
  if (opts.draft) args.push("--scale=0.5", "--jpeg-quality=70");
  runNode(args);
  const dt = ((Date.now() - t0) / 1000).toFixed(1);
  log(`镜头 ${shot.id} 完成: ${dt}s -> ${path.basename(outFile)}`);
  return { outFile, dt };
};

const normalize = (file) => {
  const tmp = `${file}.norm.mp4`;
  runBin("ffmpeg", [
    "-y",
    "-i", file,
    "-c:v", "libx264",
    "-preset", "veryfast",
    "-crf", "18",
    "-pix_fmt", "yuv420p",
    "-r", "30",
    "-vf", "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2",
    "-an",
    tmp,
  ], { inherit: true });
  fs.renameSync(tmp, file);
  log(`已统一转码: ${path.basename(file)}`);
};

const concatShots = (shots) => {
  const shotsDir = path.join(root, "shots");
  const list = path.join(shotsDir, "concat.txt");
  const lines = shots.map((s) => {
    const f = path.join(shotsDir, `shot-${s.id}.mp4`);
    if (!fs.existsSync(f)) {
      throw new Error(`缺少镜头文件 ${f}，请先完整渲染一次 (node scripts/render.mjs)`);
    }
    return `file '${f.replace(/\\/g, "/")}'`;
  });
  fs.writeFileSync(list, lines.join("\n"), "utf-8");
  const silent = path.join(shotsDir, "silent.mp4");
  runBin("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", silent], { inherit: true });
  return silent;
};

const muxAudio = (video, audio, out) => {
  const dir = path.dirname(out);
  fs.mkdirSync(dir, { recursive: true });
  runBin("ffmpeg", [
    "-y",
    "-i", video,
    "-i", audio,
    "-c:v", "copy",
    "-c:a", "aac",
    "-b:a", "192k",
    "-shortest",
    "-movflags", "+faststart",
    out,
  ], { inherit: true });
};

const main = () => {
  const opts = parseArgs();
  const tStart = Date.now();
  ensurePlan();
  const plan = readPlan();
  const cores = opts.concurrency ?? physicalCores();
  const logical = os.cpus().length;
  if (cores > logical) {
    throw new Error(`并发数 ${cores} 超过逻辑线程数 ${logical}，禁止超线程争抢`);
  }
  const browser = findBrowser(opts.browser);
  log(`并发=${cores} (物理核, 逻辑线程=${logical}) 浏览器=${browser ? path.basename(browser) : "remotion 默认"}`);
  syncAssets();

  const targets = opts.shot
    ? plan.shots.filter((s) => s.id === opts.shot || String(s.index) === String(opts.shot))
    : plan.shots;
  if (opts.shot && targets.length === 0) {
    throw new Error(`未找到镜头 ${opts.shot}，可选: ${plan.shots.map((s) => s.id).join(", ")}`);
  }

  const rendered = [];
  for (const shot of targets) {
    const r = renderShot(shot, opts, cores, browser);
    rendered.push(r);
  }

  if (!opts.concat) {
    log("跳过拼接 (--no-concat)");
    return;
  }

  const out = opts.out
    ? path.resolve(opts.out)
    : path.join(root, "final.mp4");

  // 规格校验：拼接前统一 1080x1920@30fps h264 无音轨
  for (const shot of plan.shots) {
    const f = path.join(root, "shots", `shot-${shot.id}.mp4`);
    if (!fs.existsSync(f)) {
      throw new Error(`缺少镜头文件 ${f}，请先完整渲染一次`);
    }
    const p = ffprobe(f);
    if (p.codec !== "h264" || p.width !== 1080 || p.height !== 1920 || p.fps !== "30/1") {
      log(`镜头 ${shot.id} 规格不符 (${p.codec} ${p.width}x${p.height} ${p.fps})，统一转码`);
      normalize(f);
    }
  }

  const silent = concatShots(plan.shots);
  const voice = path.join(root, "public", "voice.mp3");
  if (!fs.existsSync(voice)) {
    throw new Error(`缺少 ${voice}，请先运行 py scripts/tts.py`);
  }
  muxAudio(silent, voice, out);

  const p = ffprobe(out);
  const total = ((Date.now() - tStart) / 1000).toFixed(1);
  log(
    `成片完成: ${out} | ${p.width}x${p.height} ${p.fps} ${p.duration.toFixed(2)}s | 总耗时 ${total}s`,
  );
};

try {
  main();
} catch (err) {
  console.error(`[render] 失败: ${err.message}`);
  process.exit(1);
}


