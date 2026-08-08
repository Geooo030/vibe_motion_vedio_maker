# 口播视频流水线（Codex + Remotion）
一条命令流程：口播稿 -> 语音（edge-tts）-> 动画（Remotion + 场景系统）-> 成片（含语音与字幕）。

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

# 3. 渲染成片（输出到上面确定的目录，默认文件名 final.mp4）
py scripts/output_dir.py get
npx.cmd remotion render src/index.ts TalkVideo "<上面的目录>\final.mp4" --browser-executable="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
```

产物：`public/voice.mp3`（语音）、`voice.srt`（字幕）、成片 `final.mp4`（输出目录由 `output_dir.py` 配置决定，默认配置保存在 `~/.vibe-video-maker/config.json`）。

## 场景系统
`src/scenePlan.ts` 按口播稿内容自动为每句选择动画场景（首句 -> title；数字/百分比 -> data；第一/然后/步骤 -> flow；包括/顿号列举 -> list；短句/金句词 -> quote；2-4 个短短语 -> keyword；其余 -> spotlight 兜底）。每句在 `src/scenes/` 对应一个确定性组件：

- `TitleScene` 开场大标题
- `KeywordScene` 关键词标签 + 进度条
- `ListScene` 编号要点列表
- `DataScene` 环形数据指标
- `FlowScene` 流程步骤链
- `QuoteScene` 金句引用
- `SpotlightScene` 聚光灯扫词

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
- 背景动画：`src/Background.tsx`
- 场景组件：`src/scenes/*.tsx`
- 场景匹配规则：`src/scenePlan.ts`
- 主合成：`src/Video.tsx`
