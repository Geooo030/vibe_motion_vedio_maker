---
name: vibe-video-maker
description: 口播稿一键生成竖屏视频的工作流：口播稿 -> 语音（edge-tts）-> Remotion 动画（自动字幕 + 场景化动画）-> 成片。当用户要求"根据口播稿/文案生成视频""文案转视频""语音+动画合成成片""做一个口播视频"，或提到 vibe-video-maker、口播视频流水线、Remotion 出片时使用。前提：Node.js、FFmpeg、Python + edge-tts。
---

# Vibe Video Maker（口播稿 -> 语音 -> 动画 -> 成片）

## 它能做什么
把一段口播稿自动变成一条带语音、字幕和动态场景动画的竖屏视频：
1. edge-tts 合成中文语音（支持多音色、变速）
2. 自动生成与语音同步的 SRT 字幕和时间轴（src/cues.json）
3. Remotion 按口播稿内容自动匹配场景动画（标题/关键词/列表/数据/流程/金句/聚光灯）
4. 直接输出带音轨的 `final.mp4`（无需二次合成）

## 目录结构

- `template/` —— 可复制的完整工程模板（`src/` 动画代码、`src/scenes/` 场景组件、`src/scenePlan.ts` 自动匹配、`scripts/tts.py` 语音脚本、`scripts/output_dir.py` 输出目录配置、`package.json` 等）
- `assets/demo-frame.png` —— 演示效果帧

## 成片输出目录（先问 → 记住 → 可指定）
生成视频前先确定成片放在哪，规则如下：
1. 用户请求里明确给了目录或完整 `.mp4` 路径 → 直接用它作为本次输出；只给目录时文件名默认 `final.mp4`，给完整路径时保留其文件名。随后把它保存为默认目录：`py scripts/output_dir.py set <目录>`。
2. 用户没给路径 → 读取已保存的默认目录：`py scripts/output_dir.py get`。
   - 有结果：生成到该目录（目录不存在则先创建）。
   - 没有结果：主动询问用户“生成的视频一般放在哪里？”，拿到目录后执行 `py scripts/output_dir.py set <目录>` 保存，并在本次使用。
3. 配置保存在 `~/.vibe-video-maker/config.json`，跨会话、跨工作目录长期生效；可用 `py scripts/output_dir.py clear` 清除。

## 使用步骤（Codex 按此执行）
0. 按上面的“成片输出目录”规则确定本次输出目录。
1. 把 `template/` 整个复制到用户指定的工作目录（例如 `D:\agent\space\my_video`）。
2. 在模板目录安装依赖：`npm.cmd install --registry=https://registry.npmmirror.com`（国内镜像，避免超时）。
3. 让用户把口播稿写入 `script.txt`（按句号/标点分段即可）。
4. 生成语音与字幕：`py scripts/tts.py`（产物：`public/voice.mp3`、`voice.srt`、`src/cues.json`）。
5. 渲染成片（优先用本机 Edge，避免下载 Chrome），直接输出到目标路径：

   `npx.cmd remotion render src/index.ts TalkVideo "<输出目录>\final.mp4" --browser-executable="<Edge路径>"`

   - 目标目录不存在时先创建：`New-Item -ItemType Directory -Force -Path <输出目录>`
   - 本机常见 Edge 路径：`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`
   - 若找不到 Edge，去掉 `--browser-executable` 让 Remotion 自动下载 Chrome。
6. 用 ffprobe 校验成片：分辨率、帧率、有无音轨、时长与语音一致，然后把成片路径交付给用户。


## 场景系统（按口播稿内容自动匹配）
`src/scenePlan.ts` 逐句分析 cues，为每句选择一种场景，`src/scenes/` 下每个场景都是确定性动画（无 Math.random）：

- `title`（TitleScene）：开场标题，kicker + 大标题弹入 + 上浮。首句默认使用。
- `keyword`（KeywordScene）：关键词强调，标签逐个弹出 + 进度条。含 2-4 个短短语时使用。
- `list`（ListScene）：要点列表，编号逐项滑入 + 当前项高亮。含"包括/分别是/主要有"或多个顿号分隔项时使用。
- `data`（DataScene）：数据指标，环形进度 + 数字计数 + 标签。含数字、%、倍、万、亿等指标时使用。
- `flow`（FlowScene）：流程步骤，步骤胶囊链逐项点亮 + 连线填充。含"第一/首先/然后/最后/步骤/流程/分为"时使用。
- `quote`（QuoteScene）：金句引用，大字居中 + 引号 + 柔和光晕。短句或含"其实/记住/关键是"时使用。
- `spotlight`（SpotlightScene）：聚光灯扫词，光束横向扫过文字。其余句子的默认兜底。

优先级：title > data > flow > list > quote > keyword > spotlight。可在 `src/scenePlan.ts` 中调整规则。

## 常用参数（tts.py）
- `--voice zh-CN-YunjianNeural` 换音色（默认 zh-CN-XiaoxiaoNeural 女声温暖）
- `--rate +10%` 语速
- `--width 1920 --height 1080` 横屏（默认 1080x1920 竖屏）
- `--fps 30` 帧率

## 改动点
- `src/Background.tsx` —— 背景动画
- `src/scenes/*.tsx` —— 各场景组件（标题/关键词/列表/数据/流程/金句/聚光灯）
- `src/scenePlan.ts` —— 口播稿 -> 场景的自动匹配规则
- `src/Video.tsx` —— 主合成与进度条
- 画幅/帧率/时长由 `src/cues.json` 控制（tts.py 生成，勿手改）

## 规则
- 动画必须确定性：同一帧唯一确定，禁止 `Math.random`，一切由 frame 计算。
- 中文使用系统字体（Microsoft YaHei），不依赖网络字体。
- 遵守 `remotion-video-creation` skill 的 Remotion 最佳实践。
- 详细说明见 `template/README.md` 与 `template/AGENTS.md`。
