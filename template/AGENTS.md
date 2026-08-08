# 口播视频流水线（Codex 工作指引）

本目录是一条「口播稿 -> 语音 -> Remotion 动画 -> 成片」的完整流水线。

## 出片流程（用户要求"做一条视频"时按此执行）

1. 读取并更新 `script.txt`（口播稿）。
2. 运行语音合成：`py scripts/tts.py`（生成 `public/voice.mp3` + `voice.srt` + `src/cues.json`）。
3. 渲染成片：`npx.cmd remotion render src/index.ts TalkVideo final.mp4 --browser-executable="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"`。
4. 检查 `final.mp4`：时长与语音一致、字幕同步，然后交付。

## 改动画

- 背景动画：`src/Background.tsx`
- 字幕样式：`src/Caption.tsx`
- 主合成与进度条：`src/Video.tsx`
- 画幅/帧率/时长：由 `src/cues.json` 控制（由 `tts.py` 生成，不要手改）

## 规则

- 动画必须确定性：同一帧唯一确定，禁止 `Math.random`，一切由 frame 计算。
- 中文使用系统字体（Microsoft YaHei），不依赖网络字体。
- 遵守 `remotion-video-creation` skill 的 Remotion 最佳实践。