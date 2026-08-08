# 口播视频流水线（Codex 工作指引）
本目录是一条「口播稿 -> 语音 -> Remotion 动画 -> 成片」的完整流水线。

## 出片流程（用户要求"做一条视频"时按此执行）
0. 按"项目目录规范"创建本视频的项目文件夹（如 `D:\vedio\project\20260809-马斯克身价`，含 `素材/`、`publish_vedio/` 子目录），素材与数据放进 `素材/`。
1. 确定成片输出目录：项目默认输出到 `<项目文件夹>\publish_vedio\`；先 `py scripts/output_dir.py get` 读取历史，用户请求里有明确路径则直接用它，都没有则询问并 `py scripts/output_dir.py set <目录>` 保存（新项目保存 `publish_vedio/`）。规则详见根目录 `SKILL.md` 的"成片输出目录"与"项目目录规范"两节。
1. 读取并更新 `script.txt`（口播稿）。
2. 运行语音合成：`py scripts/tts.py`（生成 `public/voice.mp3` + `voice.srt` + `src/cues.json`）。
3. 渲染成片（`publish_vedio/` 不存在先创建），输出到上面确定的目录：
   `npx.cmd remotion render src/index.ts TalkVideo "<输出目录>\final.mp4" --browser-executable="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"`。
4. 检查成片：时长与语音一致、字幕同步，然后把成片路径交付给用户。

## 场景动画
- `src/scenes/*.tsx` 是 7 种确定性场景组件：title / keyword / list / data / flow / quote / spotlight。
- `src/scenePlan.ts` 负责把 `cues.json` 的每句口播稿自动匹配到一种场景并生成 props（如 data 的 number/unit、list 的 items、keyword 的 keywords）。
- 场景之间由 `SceneStage` 统一淡入淡出 + 轻微缩放。
- 修改匹配规则或新增场景时：先在 `scenes/types.ts` 注册场景名，再在 `scenePlan.ts` 加规则，最后在 `SceneStage.tsx` 注册组件。

## 改动点
- 背景动画：`src/Background.tsx`
- 场景组件：`src/scenes/*.tsx`
- 场景匹配：`src/scenePlan.ts`
- 主合成与进度条：`src/Video.tsx`
- 画幅/帧率/时长：由 `src/cues.json` 控制（由 `tts.py` 生成，不要手改）

## 规则
- 动画必须确定性：同一帧唯一确定，禁止 `Math.random`，一切由 frame 计算。
- 中文使用系统字体（Microsoft YaHei），不依赖网络字体。
- 遵守 `remotion-video-creation` skill 的 Remotion 最佳实践。
