## 1. 渲染提速（不依赖画面升级，先行落地）
- [x] 1.1 新增 `scripts/render.mjs`：自动探测物理核心数并注入 `--concurrency`（默认物理核数，禁止超过逻辑线程数）；渲染命令统一走该脚本
- [x] 1.2 在 SKILL 与脚本中固化"草稿/终稿"两遍制：草稿 `--scale=0.5 --jpeg-quality=70`，终稿全分辨率；QA/迭代默认草稿
- [x] 1.3 新增 `scripts/qa.mjs`：对指定镜头抽 3 帧（入场/中段/落点）`remotion still` 输出 PNG 供人工检查
- [x] 1.4 依赖缓存：模板安装完成后保留 `node_modules`，新项目复制缓存或复用即可，跳过全量安装；SKILL 步骤同步更新
- [x] 1.5 实测验收：36.77s 测试成片草稿/终稿渲染通过，单镜头增量重渲可用（`--shot`），耗时记录见渲染日志

## 2. 镜头化渲染管线
- [x] 2.1 `scenePlan.ts` v2：按语义把 cues 合并为 4-8 个连续镜头（含合并规则：同主题/因果关系），每镜头输出文案、时长、主题标签；`scripts/plan.mjs` 校验并写入 `src/shots.json`
- [x] 2.2 每镜头生成独立 Composition（`src/shots/shot-N.tsx`，按主题标签映射到场景注册表），输出无音轨 MP4（1080x1920@30fps）
- [x] 2.3 `scripts/render.mjs` 增加逐镜头渲染 + ffmpeg concat + 音轨 mux；拼接前 ffprobe 校验规格
- [x] 2.4 增量重渲：支持 `--shot <id>` 按镜头号重渲并重新拼接，验证修改单镜头不触发其他镜头重渲
- [x] 2.5 SKILL 使用步骤更新为镜头化流程（产物 `shots/` + `final.mp4`），README/AGENTS 同步

## 3. 设计系统与背景升级
- [x] 3.1 新增 `src/kit/theme.ts` 设计 token（色板/字体阶梯/间距/圆角/阴影/卡片配方），组件一律从 token 取值，禁止硬编码颜色
- [x] 3.2 新增开片设计系统生成步骤：按口播稿内容生成 `design.json`（主色/辅助色/背景装饰/构图规则），写进 SKILL 流程
- [x] 3.3 背景预烘焙：把背景改为静态渐变 PNG（`public/assets/gradients/vibe.png`）+ transform 呼吸/漂移动画；删除逐帧重绘的渐变与重阴影
- [x] 3.4 升级 9 个场景组件构图：按 vibe-motion 审美全部重写为代码动画演示画面（图表/流程/竞速/粒子/冲击波/3D 标题/玻璃卡片），每屏高元素密度

## 4. 动效配方与转场库
- [x] 4.1 `src/kit/motion.tsx`：FadeIn/SlideIn/Pop 弹簧入场原语（spring + interpolate + clamp）
- [x] 4.2 移植动效配方：数字计数放大、条形/圆环填充、描边绘制、文字 3D 深度、打击感金句（BeatSlam）、滚动牌（Ticker3D）——落地为 `src/kit/demos.tsx`（BarRace/LineChart/Candlestick/Gauge/Pipeline/ParticleField/Shockwave/Typewriter/Ticker3D/RulerProgress/CompareRace/Sparkline/DemoIcon）
- [x] 4.3 新增转场目录：push/slide、scale-swap、circle iris、diagonal split、crossfade、glitch（CSS/transform 系）；接入 `Video.tsx` 镜头切换（`transitions.tsx` 按镜头序号轮换）
- [x] 4.4 每镜头主题化装饰：`ThemeDecor.tsx` 按主题标签生成背景装饰元素（幽灵文字/轨道环/网格/几何图形），带慢速呼吸动画

## 5. 素材层（精制模式，本次按用户取舍降级为可选）
- [ ] 5.1 素材需求分析：分镜后按镜头文案生成 `asset_needs`（图片/logo/图标 + 检索词）
- [ ] 5.2 接入素材获取：调用图片下载技能或本地 imagegen 生成，冻结到项目 `素材/` 并写 `assets/index.md` 清单
- [ ] 5.3 降级策略：检索/生成失败时该镜头降级为纯图形表达并标注，不阻塞渲染
- [x] 5.4 素材入画组件：`src/kit/AssetImage.tsx` 支持外部图片/logo 素材（裁切/遮罩/描边高亮），`render.mjs` 自动同步 `素材/` -> `public/素材`；当前未接入默认场景（精制模式可接）

## 6. SKILL 分层与文档
- [x] 6.1 根 `SKILL.md` 重写：vibe 审美代码动画流程 + 镜头化渲染管线 + 草稿/终稿两遍制 + 场景/动效组件清单
- [x] 6.2 `template/AGENTS.md` 与 `template/README.md` 同步更新（新目录结构、渲染脚本用法、QA 闸门步骤）
- [ ] 6.3 端到端验收：已用一段 36.77s 口播稿跑通快速模式并产出成片（`template/final.mp4`，1080x1920@30fps 带音轨）；精制模式待跑

## 追加：vibe 审美动画演示改造（用户方向调整）
- [x] 去除旧"背景+文字+字幕"模式，画面主体改为代码生成动画演示（9 场景全部重写）
- [x] 新增确定性演示组件库 `src/kit/demos.tsx`（无 `Math.random`，frame/seed 推导）
- [x] 新增 `src/scenes/CompareScene.tsx`（A/B 竞速对比）与 `MetricRowScene.tsx`（指标卡行）
- [x] 分镜引擎升级：流程步骤提取（去"第X步"前缀）、要点清洗、多数字/趋势/图表识别、compare a/bValue、标题 ticker
- [x] 成片验证：`tsc --noEmit` 0 错误；`plan.mjs` 7 镜头；`qa.mjs` 全镜头抽帧目检正常；`render.mjs` 草稿/终稿成片 36.77s 与语音一致