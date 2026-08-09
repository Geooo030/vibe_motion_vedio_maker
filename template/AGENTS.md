# 口播视频流水线（Codex 工作指引，vibe 风格代码动画）
本目录是一条「口播稿 -> 语音 -> 分镜 -> Remotion 代码动画 -> 成片」的完整流水线。画面全部由代码生成动画，暗色霓虹 vibe 审美。

## 出片流程（用户要求"做一条视频"时按此执行）
0. 按"项目目录规范"创建本视频的项目文件夹（如 `D:\vedio\project\20260809-马斯克身价`，含 `素材/`、`publish_vedio/` 子目录），素材与数据放进 `素材/`。
1. 确定成片输出目录：项目默认输出到 `<项目文件夹>\publish_vedio\`；先 `py scripts/output_dir.py get` 读取历史，用户请求里有明确路径则直接用它，都没有则询问并 `py scripts/output_dir.py set <目录>` 保存（新项目保存 `publish_vedio/`）。规则详见根目录 `SKILL.md` 的"成片输出目录"与"项目目录规范"两节。
2. 读取并更新 `script.txt`（口播稿）。
3. 运行语音合成：`py scripts/tts.py`（生成 `public/voice.mp3` + `voice.srt` + `src/cues.json`）。
4. 迭代阶段用草稿渲染：`node scripts/render.mjs --draft`（0.5x 分辨率，快）；改单个镜头可 `node scripts/render.mjs --shot <N> --draft`，只重渲该镜头再重拼。需要人工看画面时抽帧：`node scripts/qa.mjs --shot <N>`。
5. 画面确认后终稿渲染（`publish_vedio/` 不存在先创建），输出到上面确定的目录：
   `node scripts/render.mjs --out "<输出目录>\final.mp4"`（全分辨率，自动逐镜头渲染 + 拼接 + 音轨 mux）。
6. 检查成片：`ffprobe` 验证分辨率/帧率/音轨/时长与语音一致，然后把成片路径交付给用户。

## 场景动画
- `src/scenes/*.tsx` 是 9 种确定性场景组件：title / data / flow / list / quote / compare / metricrow / keyword / spotlight（见 `README.md` 列表）。
- `src/scenePlan.ts` 负责把 `cues.json` 的句子合并为 4-8 个连续镜头（写入 `src/shots.json`），并为每个镜头匹配场景与 props（如 data 的 number/unit、list 的 items、compare 的 aValue/bValue）。
- 镜头之间由 `ShotTransition`（`src/kit/transitions.tsx`）按序号轮换 6 种转场。
- 修改匹配规则或新增场景时：先在 `scenes/types.ts` 注册场景名，再在 `scenePlan.ts` 加规则，最后在 `SceneStage.tsx` 的 REGISTRY 注册组件。
- 演示动画组件统一放 `src/kit/demos.tsx`（BarRace/LineChart/Candlestick/Gauge/Pipeline/ParticleField/Shockwave/Typewriter/Ticker3D/RulerProgress/CompareRace/Sparkline/DemoIcon），新场景优先复用；所有组件必须确定性。

## 渲染脚本
- `scripts/plan.mjs`：分镜生成（cues.json -> shots.json），render.mjs 检测到 cues 更新会自动调用。
- `scripts/render.mjs`：逐镜头渲染 + ffmpeg concat + 音轨 mux；自动探测物理核心数（--concurrency 覆盖）与本机 Edge（--browser 覆盖）。
- `scripts/qa.mjs`：按镜头抽 3 帧 PNG 供检查。

## 改动点
- 背景：`src/kit/Background.tsx` + `public/assets/gradients/*.png`（预烘焙，勿逐帧重绘渐变）
- 场景组件：`src/scenes/*.tsx`
- 演示组件库：`src/kit/demos.tsx`
- 设计 token：`src/kit/theme.ts` + `src/design.json`
- 分镜匹配：`src/scenePlan.ts`
- 主合成与转场：`src/Video.tsx`
- 画幅/帧率/时长：由 `src/cues.json` 控制（由 `tts.py` 生成，不要手改）

## 规则
- 动画必须确定性：同一帧唯一确定，禁止 `Math.random`，一切由 frame/seed 推导。
- 颜色一律从 `src/kit/theme.ts` / `design.json` 取 token，禁止硬编码色值。
- 中文使用系统字体（Microsoft YaHei），不依赖网络字体。
- 遵守 `remotion-video-creation` skill 的 Remotion 最佳实践。