# 口播视频流水线（Codex + Remotion，vibe 风格代码动画）

一条命令流程：口播稿 -> 语音（edge-tts）-> 分镜 -> Remotion 代码动画（9 种演示场景）-> 成片（含语音与字幕）。

画面全部由代码生成动画（图表/流程/竞速/粒子/冲击波/3D 标题等），暗色霓虹 vibe 审美，无外部视频素材依赖。

## 项目目录规范（一条视频一个项目文件夹）
做一条视频前，先为它创建专属项目文件夹（如 `D:\vedio\project\20260809-马斯克身价`）：
1. 项目文件夹 —— 该视频所有工作产物的根目录（模板副本、口播稿、语音、字幕、工程文件）。
2. `素材/` —— 为该视频查找/收集的参考素材与数据放在这里。
3. `publish_vedio/` —— 最终成片输出到这里（默认文件名 `final.mp4`），作为该视频的最终产物。
4. 创建项目后，把 `publish_vedio/` 保存为默认输出目录：`py scripts/output_dir.py set "<项目文件夹>\publish_vedio"`。

## 快速开始
```powershell
# 0. 按“项目目录规范”创建项目文件夹（素材/ + publish_vedio/），并把 publish_vedio 设为成片输出目录（首次会询问；之后自动记住，也可随时指定）
py scripts/output_dir.py get    # 查看已保存的目录
py scripts/output_dir.py set D:\videos   # 指定/更换目录

# 1. 写口播稿（默认 script.txt）
# 2. 生成语音 + 字幕 + 时间轴
py scripts/tts.py

# 3. 草稿渲染（0.5x 分辨率，迭代/QA 用）
node scripts/render.mjs --draft

# 4. 终稿渲染（全分辨率，自动分镜+逐镜头渲染+拼接+音轨）
node scripts/render.mjs --out "<上面的目录>\final.mp4"
```

产物：`public/voice.mp3`（语音）、`voice.srt`（字幕）、`src/cues.json`（时间轴）、`src/shots.json`（分镜）、`shots/`（逐镜头 MP4）、成片 `final.mp4`（输出目录由 `output_dir.py` 配置决定，默认配置保存在 `~/.vibe-video-maker/config.json`）。

## 镜头化渲染管线
- `scripts/plan.mjs`：读取 `src/cues.json`，按语义把句子合并成 4-8 个连续镜头并写入 `src/shots.json`（cues 更新后 render 会自动刷新）。
- `scripts/render.mjs`：逐镜头渲染 `shot-N` Composition -> ffmpeg concat -> 音轨 mux；自动探测物理核心数设置并发、自动探测本机 Edge。
  - `--draft` 草稿（`--scale=0.5 --jpeg-quality=70`）/ 默认终稿全分辨率
  - `--shot <id>` 只重渲单个镜头后重新拼接（增量迭代）
  - `--out <path>` 指定成片路径 / `--no-concat` 只渲镜头不拼
- `scripts/qa.mjs`：对指定镜头抽 3 帧（入场/中段/落点）渲染 PNG，供人工检查画面。

```powershell
# 单镜头草稿重渲 + 抽帧检查
node scripts/render.mjs --shot 2 --draft
node scripts/qa.mjs --shot 2
```

## 场景系统
`src/scenePlan.ts` 把 cues 合并为镜头，每个镜头匹配一种确定性动画场景：

- `TitleScene` 开场 3D 标题（打字机 + Ticker3D + 粒子）
- `DataScene` 数据图表（柱/折线/K线/仪表/圆环 + 数字计数）
- `FlowScene` 流程管线（Pipeline 节点 + 粒子连线）
- `ListScene` 要点列表（玻璃卡片 + 图标 + 高亮）
- `QuoteScene` 金句冲击波（粒子场 + BeatSlam 放大）
- `CompareScene` A/B 竞速对比（CompareRace + delta 徽章）
- `MetricRowScene` 指标卡行（计数数字 + 迷你趋势线）
- `KeywordScene` 关键词强调（描边图标 + 放大 + 打字机）
- `SpotlightScene` 聚光灯扫词（粒子 + 雨刷聚光 + 瞄准框）

## 动效组件库（src/kit/）
- `demos.tsx`：确定性演示组件（BarRace/LineChart/Candlestick/Gauge/Pipeline/ParticleField/Shockwave/Typewriter/Ticker3D/RulerProgress/CompareRace/Sparkline/DemoIcon），全部由 frame/seed 推导，无 `Math.random`
- `theme.ts` + `design.json`：vibe-studio 设计 token（暗底 + 电紫/青/粉/绿/橙），组件一律取 token
- `motion.tsx`：spring 弹性入场原语（FadeIn/SlideIn/Pop）
- `sceneKit.tsx`：SceneShell/Kicker/GlassCard/Badge 排版
- `transitions.tsx`：6 种镜头转场（push/scale-swap/iris/diagonal/crossfade/glitch）
- `Background.tsx`：预烘焙渐变 PNG + 呼吸/漂移动画
- `AssetImage.tsx`：外部素材入画（裁切/遮罩/描边，素材冻结在 `素材/` 或 `public/素材`）

## 常用参数

```powershell
# 换音色 / 变速 / 换画幅
py scripts/tts.py --voice zh-CN-YunjianNeural --rate +10% --width 1920 --height 1080
```

可用中文音色（edge-tts）：zh-CN-XiaoxiaoNeural（女·温暖）、zh-CN-YunxiNeural（男·阳光）、zh-CN-YunjianNeural（男·激情）、zh-CN-YunyangNeural（男·新闻）。

## 预览

```powershell
npx.cmd remotion studio src/index.ts
```

## 改动点
- 背景：`src/kit/Background.tsx`（预烘焙 PNG 在 `public/assets/gradients/`）
- 场景组件：`src/scenes/*.tsx`
- 演示组件库：`src/kit/demos.tsx`
- 设计 token：`src/kit/theme.ts` + `src/design.json`
- 分镜匹配：`src/scenePlan.ts`
- 主合成与转场：`src/Video.tsx`