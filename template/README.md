# 口播视频流水线（Codex + Remotion）

一条命令流程：口播稿 -> 语音（edge-tts）-> 动画（Remotion）-> 成片（含语音与字幕）。

## 快速开始

```powershell
# 1. 写口播稿（默认 script.txt）
# 2. 生成语音 + 字幕 + 时间轴
py scripts/tts.py

# 3. 渲染成片
npx.cmd remotion render src/index.ts TalkVideo final.mp4 --browser-executable="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
```

产物：`public/voice.mp3`（语音）、`voice.srt`（字幕）、`final.mp4`（成片）。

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

## 改动画

- 背景动画：`src/Background.tsx`
- 字幕样式：`src/Caption.tsx`
- 主合成：`src/Video.tsx`