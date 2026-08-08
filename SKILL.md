---
name: vibe-video-maker
description: 口播稿一键生成竖屏视频的工作流：口播稿 -> 语音（edge-tts）-> Remotion 动画（含自动字幕）-> 成片。当用户要求"根据口播稿/文案生成视频""文案转视频""语音+动画合成成片""做一个口播视频"，或提到 vibe-video-maker、口播视频流水线、Remotion 出片时使用。前提：Node.js、FFmpeg、Python + edge-tts。
---

# Vibe Video Maker（口播稿 -> 语音 -> 动画 -> 成片）

## 它能做什么

把一段口播稿自动变成一条带语音、字幕和动态背景的竖屏视频：

1. edge-tts 合成中文语音（支持多音色、变速）
2. 自动生成与语音同步的 SRT 字幕和时间轴
3. Remotion 渲染动态背景 + 逐句字幕动画
4. 直接产出带音轨的 `final.mp4`（无需二次合成）

## 目录结构

- `template/` —— 可复制的完整工程模板（`src/` 动画代码、`scripts/tts.py` 语音脚本、`package.json` 等）
- `assets/demo-frame.png` —— 演示效果帧

## 使用步骤（Codex 按此执行）

1. 把 `template/` 整个复制到用户指定的工作目录（例如 `D:\agent\space\my_video`）。
2. 在模板目录安装依赖：`npm.cmd install --registry=https://registry.npmmirror.com`（国内镜像，避免超时）。
3. 让用户把口播稿写入 `script.txt`（按句号/标点分段即可）。
4. 生成语音与字幕：`py scripts/tts.py`（产物：`public/voice.mp3`、`voice.srt`、`src/cues.json`）。
5. 渲染成片（优先用本机 Edge，避免下载 Chrome）：

   `npx.cmd remotion render src/index.ts TalkVideo final.mp4 --browser-executable="<Edge路径>"`

   - 本机常见 Edge 路径：`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`
   - 若找不到 Edge，去掉 `--browser-executable` 让 Remotion 自动下载 Chrome。

6. 用 ffprobe 校验 `final.mp4`：分辨率、帧率、有无音轨、时长与语音一致，然后交付。

## 常用参数（tts.py）

- `--voice zh-CN-YunjianNeural` 换音色（默认 zh-CN-XiaoxiaoNeural 女声温暖）
- `--rate +10%` 语速
- `--width 1920 --height 1080` 横屏（默认 1080x1920 竖屏）
- `--fps 30` 帧率

## 改动画

- `src/Background.tsx` —— 背景动画
- `src/Caption.tsx` —— 字幕样式
- `src/Video.tsx` —— 主合成与进度条
- 画幅/帧率/时长由 `src/cues.json` 控制（tts.py 生成，勿手改）

## 规则

- 动画必须确定性：同一帧唯一确定，禁止 `Math.random`，一切由 frame 计算。
- 中文使用系统字体（Microsoft YaHei），不依赖网络字体。
- 遵守 `remotion-video-creation` skill 的 Remotion 最佳实践。
- 详细说明见 `template/README.md` 与 `template/AGENTS.md`。