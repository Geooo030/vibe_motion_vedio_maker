---
name: vibe-video-maker
description: 口播稿一键生成竖屏视频的工作流：口播稿 -> 语音（edge-tts）-> Remotion 代码动画（vibe 风格演示画面 + 自动字幕）-> 成片。当用户要求"根据口播稿/文案生成视频""文案转视频""语音+动画合成成片""做一个口播视频""做数据/图表/K线/流程动画视频"，或提到 vibe-video-maker、口播视频流水线、Remotion 出片时使用。前提：Node.js、FFmpeg、Python + edge-tts。
---

# Vibe Video Maker（口播稿 -> 语音 -> 代码动画 -> 成片）

## 它能做什么
把一段口播稿自动变成一条「vibe-motion 审美」的竖屏视频：画面全部由 Remotion 代码生成动画（图表/流程/竞速/粒子/金句冲击波/3D 标题等演示场景），配合语音与自动字幕：
1. edge-tts 合成中文语音（支持多音色、变速）
2. 自动生成与语音同步的 SRT 字幕和时间轴（`src/cues.json`）
3. 分镜引擎 `src/scenePlan.ts` 把口播稿合并为 4-8 个连续镜头，按内容自动匹配代码动画场景
4. 镜头化渲染管线 `scripts/render.mjs`：逐镜头渲染 -> ffmpeg 拼接 -> 音轨 mux，直接输出带音轨的 `final.mp4`

## 目录结构
- `template/` —— 可复制的完整工程模板：
  - `src/kit/` —— 设计系统与动效库（`theme.ts` 设计 token、`demos.tsx` 确定性演示组件、`motion.tsx` 弹性原语、`sceneKit.tsx` 玻璃卡片排版、`transitions.tsx` 转场、`Background.tsx` 预烘焙背景、`AssetImage.tsx` 素材入画）
  - `src/scenes/` —— 9 种代码动画场景组件
  - `src/scenePlan.ts` —— 口播稿 -> 镜头 -> 场景的自动匹配
  - `scripts/tts.py` / `plan.mjs` / `render.mjs` / `qa.mjs` / `output_dir.py` —— 语音 / 分镜 / 渲染 / 抽帧检查 / 输出目录
  - `package.json` 等
- `template/final.mp4` —— 渲染产物成片（已在 .gitignore，勿提交）

## 项目目录规范（一条视频一个项目文件夹）
做一条视频前，先为它创建专属项目文件夹（例如 `D:\vedio\project\20260809-马斯克身价`）：
1. 项目文件夹 —— 该视频所有工作产物的根目录：模板副本、口播稿 `script.txt`、语音、字幕、工程文件都放这里。
2. `素材/` —— 为该视频查找/收集的参考素材与数据放在这里（参考图片、数据表、参考资料等）。
3. `publish_vedio/` —— 最终成片输出到这里，作为该视频的最终产物（默认文件名 `final.mp4`）。
4. 项目创建后，把 `publish_vedio/` 保存为默认输出目录：`py scripts/output_dir.py set "<项目文件夹>\publish_vedio"`，之后渲染直接输出到此文件夹。

## 成片输出目录（先问 → 记住 → 可指定）
生成视频前先确定成片放在哪，规则如下：
1. 用户请求里明确给了目录或完整 `.mp4` 路径 → 直接用它作为本次输出；只给目录时文件名默认 `final.mp4`，给完整路径时保留其文件名。随后把它保存为默认目录：`py scripts/output_dir.py set <目录>`。
2. 用户没给路径 → 读取已保存的默认目录：`py scripts/output_dir.py get`。
   - 有结果：生成到该目录（目录不存在则先创建）。
   - 没有结果：主动询问用户“生成的视频一般放在哪里？”，拿到目录后执行 `py scripts/output_dir.py set <目录>` 保存，并在本次使用。
3. 配置保存在 `~/.vibe-video-maker/config.json`，跨会话、跨工作目录长期生效；可用 `py scripts/output_dir.py clear` 清除。

## 使用步骤（Codex 按此执行）
0. 按“项目目录规范”创建本视频的项目文件夹（含 `素材/`、`publish_vedio/`），再按“成片输出目录”规则确定本次输出目录（新项目默认为 `<项目文件夹>\publish_vedio\`，并用 `output_dir.py set` 保存）。
1. 把 `template/` 整个复制到项目文件夹内的工作目录（例如 `D:\vedio\project\20260809-马斯克身价\workspace`）。
2. 在模板目录安装依赖：`npm.cmd install --registry=https://registry.npmmirror.com`（国内镜像，避免超时）。已装好依赖的模板目录直接复制即可复用 `node_modules`，无需重装。
3. 让用户把口播稿写入 `script.txt`（按句号/标点分段即可）。
4. 生成语音与字幕：`py scripts/tts.py`（产物：`public/voice.mp3`、`voice.srt`、`src/cues.json`）。
5. 渲染成片（镜头化管线，自动分镜 + 逐镜头渲染 + 拼接 + 音轨 mux）：
   - 迭代/QA 用草稿：`node scripts/render.mjs --draft`（0.5x 分辨率，单镜头约 30s 内出帧）
   - 终稿全分辨率：`node scripts/render.mjs`（默认输出 `final.mp4`）
   - 只重渲单个镜头再重拼：`node scripts/render.mjs --shot 2 --draft`（改一个镜头不触发其他镜头重渲）
   - 指定输出路径：`node scripts/render.mjs --out "<输出目录>\final.mp4"`
   - 自动探测本机 Edge 浏览器；也可用 `--browser <路径>` 指定
6. 用 ffprobe 校验成片：分辨率、帧率、有无音轨、时长与语音一致；确认成片位于 `<项目文件夹>\publish_vedio\`，然后把成片路径交付给用户。

## 场景系统（按口播稿内容自动匹配，全部代码生成动画）
`src/scenePlan.ts` 把 cues 合并成 4-8 个连续镜头（产物 `src/shots.json`），每个镜头匹配一种场景，`src/scenes/` 下每个场景都是确定性动画（无 Math.random）：

- `title`（TitleScene）：开场标题——打字机 kicker + 3D 深度标题 + 渐变进度 + Ticker3D 滚动 + 粒子。首句默认使用。
- `data`（DataScene）：数据指标——柱状/折线/K线/仪表/圆环图 + 大数字计数 + 趋势箭头。含数字、%、倍、万、亿等指标时使用。
- `flow`（FlowScene）：流程步骤——Pipeline 节点弹入 + 粒子连线 + 进度填充。含"第一/首先/然后/最后/步骤/分为"时使用。
- `list`（ListScene）：要点列表——玻璃卡片 + 描边图标 + 高亮进度。含"包括/分别是/主要有"或多个顿号分隔项时使用。
- `quote`（QuoteScene）：终端金句——TypewriterTerminal 终端黑窗（mac 红绿灯 + 3D 倾斜）逐字打出金句 + 粒子场。短句或含"记住/关键是/其实"时使用。
- `compare`（CompareScene）：A/B 对比——双图标 + CompareRace 竞速条 + delta 徽章。含"比/高于/低于/超过"等对比时使用。
- `metricrow`（MetricRowScene）：指标行——2-4 张玻璃指标卡 + 数字计数 + 迷你趋势线。
- `keyword`（KeywordScene）：关键词强调——描边图标 + 关键词放大 + 底部打字机。含 2-4 个短短语时使用。
- `spotlight`（SpotlightScene）：聚光灯——粒子 + 雨刷聚光 + 瞄准框 + 打字机。其余句子的默认兜底。

优先级：title > data > flow > list > quote > compare/metricrow > keyword > spotlight。可在 `src/scenePlan.ts` 中调整规则。

## 动效与演示组件（src/kit/demos.tsx）
所有演示画面都是确定性组件（无 `Math.random`，由 frame/seed 推导）：
- 图表：`BarRace` 条形竞速 / `LineChart` 折线 / `Candlestick` K线 / `Gauge` 仪表 / `Sparkline` 迷你趋势
- 动效：`ParticleField` 粒子场 / `Shockwave` 冲击波 / `Typewriter` 打字机 / `TypewriterTerminal` 终端打字窗（claude-typer 风格，3D 倾斜）/ `Ticker3D` 滚动牌 / `RulerProgress` 尺子进度 / `CompareRace` 对比竞速 / `Pipeline` 流程管线
- 图标：`DemoIcon` 描边图标库（mic/film/rocket/target/gear/chart/bulb/shield/check/clock/chat/pencil/play 等）
- 排版：`SceneShell` / `Kicker` / `GlassCard` / `Badge`（`sceneKit.tsx`）
- 转场：push / scale-swap / iris / diagonal / crossfade / glitch（`transitions.tsx`，按镜头序号轮换）

## vibe-motion 借鉴（claude-typer 设计原则）
从 vibe-motion/skills 的 claude-typer 提取的设计原则，新画面与组件必须遵循：

- **代码生成动画，不是素材贴图**：画面全部由组件代码逐帧渲染（图表/终端/粒子/图标），不依赖网络图片素材；素材只做点缀（AssetImage）。
- **确定性动画**：同一帧结果唯一，一切由 `frame`/`start`/`seed` 推导，禁止 `Math.random` 与实时交互；渲染可无限重试且逐帧一致。
- **终端黑窗 + 打字机**：`TypewriterTerminal` 组件——mac 红绿灯标题栏、等宽字体（Cascadia Mono/Consolas）、`$` 前缀提示行、逐字打印 + 光标闪烁（9 帧周期），是 claude-typer 的标志性画面。
- **3D 倾斜透视**：终端/卡片用 `tiltStartX/Y → tiltEndX/Y` 插值（默认 `startX:9.2 → endX:-2.2`、`startY:0 → endY:10.5`、`easeOutCubic`、`perspective:600`），开场从斜角"摆正"到位，比纯 2D 缩放更有质感。
- **动效要"有重量"**：入场用 easeOutBack（过冲回弹）、金句/图标用冲击波（Shockwave）与弹性缩放（BeatSlam），避免平铺直叙。
- **设计 token 统一**：颜色/字号/间距/圆角一律从 `theme`（design.json）取值，vibe-studio 暗色：底 `#0b0b18`、电紫 `#7c5cff`、青 `#00e5cc`、粉 `#ff4d9d`、绿 `#35e0a0`、橙 `#ffb35b`。
## 设计系统
- `src/design.json` + `src/kit/theme.ts`：vibe-studio 暗色方案（底 `#0b0b18`、电紫 `#7c5cff`、青 `#00e5cc`、粉 `#ff4d9d`、绿 `#35e0a0`、橙 `#ffb35b`）
- 组件一律从 token 取值，禁止硬编码颜色
- 背景为预烘焙渐变 PNG（`public/assets/gradients/vibe.png`）+ 呼吸/漂移动画，不做逐帧重绘渐变

## 常用参数（tts.py）
- `--voice zh-CN-YunjianNeural` 换音色（默认 zh-CN-XiaoxiaoNeural 女声温暖）
- `--rate +10%` 语速
- `--width 1920 --height 1080` 横屏（默认 1080x1920 竖屏）
- `--fps 30` 帧率

## 改动点
- `src/scenes/*.tsx` —— 各场景组件（标题/数据/流程/列表/金句/对比/指标/关键词/聚光灯）
- `src/kit/demos.tsx` —— 演示动画组件库
- `src/kit/theme.ts` + `src/design.json` —— 设计 token
- `src/scenePlan.ts` —— 口播稿 -> 镜头 -> 场景的自动匹配规则
- `src/Video.tsx` —— 主合成与镜头转场
- 画幅/帧率/时长由 `src/cues.json` 控制（tts.py 生成，勿手改）

## 规则
- 动画必须确定性：同一帧唯一确定，禁止 `Math.random`，一切由 frame 计算。
- 中文使用系统字体（Microsoft YaHei），不依赖网络字体。
- 遵守 `remotion-video-creation` skill 的 Remotion 最佳实践。
- 详细说明见 `template/README.md` 与 `template/AGENTS.md`。