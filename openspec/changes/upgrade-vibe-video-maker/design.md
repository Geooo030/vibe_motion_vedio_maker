## 目标与约束

在不降低画面质量的前提下，把 60-90s 成片总耗时从 8-12 分钟压到 4-6 分钟（终稿渲染 ≤6 分钟），并把画面从"纯文字模板"升级到"每片有设计系统、有素材、有转场"的动效水平。保留硬约束：动画确定性、中文系统字体、统一画幅。

## 架构图

```
script.txt ──► tts.py ──► voice.mp3 + voice.srt + cues.json      (~20s)
                                │
                                ▼
                    分镜规划 (scenePlan v2)
                    语义合并为 4-8 镜头, 每镜头: 文案/时长/主题标签
                                │
                 ┌──────────────┴───────────────┐
                 ▼                              ▼
        设计系统 (per 视频)              素材层 (精制模式可选)
        色板/字体/背景装饰/构图规则       素材需求→搜索/生成→冻结→清单
                 │                              │
                 └──────────────┬───────────────┘
                                ▼
                    每镜头独立 Composition (shots/shot-N)
                    kit 组件 + 动效配方 + 转场
                                │
                     ┌──────────┴──────────┐
                     ▼                     ▼
              草稿渲染 scale=0.5      QA 抽帧 remotion still
              (迭代/预览)             (入场/中段/落点 3 帧)
                     │                     │
                     └──────────┬──────────┘
                                ▼
              终稿渲染 每镜头 1080x1920 concurrency=物理核
                                ▼
              ffmpeg concat + 音轨 mux ──► final.mp4
```

## 关键决策

### D1：镜头化渲染而不是单块渲染
- **理由**：单块合成每次微调全片重渲；镜头化后只重渲改动镜头，迭代成本降 5-10 倍；镜头独立也便于未来多机并行。
- **取舍**：首渲总时长与单块相近（拼接有少量开销），收益在迭代与可维护性。
- **规格统一**：所有镜头 1080x1920@30fps、无音轨、H.264；拼接前用 ffprobe 校验，规格不一致先转码。

### D2：并发数 = 物理核心数，禁止逻辑线程数
- **实测**（i5-1135G7 4核8线程）：`concurrency=8` 渲 60 帧 48s，`concurrency=4` 14.5s，快 3.3 倍。超线程争抢是陷阱。
- **实现**：`scripts/render.ts` 用 `os.cpus().length` 结合物理核探测（`wmic cpu get NumberOfCores` 或 `Get-CimInstance`），默认取物理核数。

### D3：草稿/终稿两遍制
- 草稿 `--scale=0.5 --jpeg-quality=70`（实测快 4 倍），QA、预览、调参全用草稿；终稿只在确认后渲一次。
- QA 用 `remotion still` 抽 3 帧（入场/中段/落点），比渲小视频更快。

### D4：效果预烘焙，动效走 transform/opacity
- 背景 radial-gradient 光斑、text-shadow 重阴影是逐帧重绘大户 → 改成静态渐变 PNG + transform/opacity 动画（GPU 合成）。
- 从 hyperframes-motion 移植的配方全部选 transform/opacity/计数/描边类（详见动效清单），避开 WebGL shader 转场（本机渲染慢）。

### D5：设计系统每片生成
- 借鉴 hyperframes-design 的 house-style + video-composition：开片先定 1 主色/背景/字体阶梯/装饰 2-5 个；每屏 8-10 个元素（背景纹理+中景内容+前景 mono 标注/数据条/边框）；锚定边缘而非居中；标题 64-120px、装饰透明度 12-25%。
- 实现为 `kit/theme.ts` 设计 token + 每片 `design.json`（Codex 生成，模板组件只读 token）。

### D6：素材层可降级
- 精制模式才启用：按镜头文案列 `asset_needs` → 用 skills.sh 图片下载器（unsplash/serp）或本地 imagegen 生成 → 冻结到 `素材/` 并写 `assets/index.md`。
- 不可用时降级为纯图形表达（对应 spec 场景），不阻塞。

### D7：SKILL 三层化
- `produce`：整片流程编排（判型→起手→分镜→装配→字幕→QA→渲染→交付）。
- `overlay`：单镜头画面怎么做（原生组件 vs 复用 kit）。
- `evolve`：成片后把新学到的动效/构图回写为规则，沉淀进 `kit/` 与 SKILL 文档。

## 动效配方清单（移植自 hyperframes-motion，均确定性且低成本）

- 文字：kinetic-beat-slam（打击感金句）、3d-text-depth-layers（3D 深度）、vertical-spring-ticker（老虎机滚动）、counting-dynamic-scale（数字放大计数）
- 数据：stat-bars-and-fills（条形/圆环/星级填充）
- 镜头：multi-phase-camera / viewport-change（wrapper transform 推拉摇移）
- 质感：svg-path-draw（描边绘制）、svg-icon-enrichment（图标动效）、press-release-spring（弹簧）、split-tilt-cards（倾斜卡片）、avatar-cloud-network（头像网络）
- 转场：push/slide、scale-swap、circle iris、diagonal split、crossfade、glitch（CSS 系；shader 系不用）

## 目录结构（目标态）

```
template/
  scripts/
    tts.py            # 语音+字幕（不变）
    render.ts         # 分镜渲染/拼接/并发/草稿终稿
    qa.ts             # 抽帧检查
    output_dir.py     # 输出目录（不变）
  src/
    kit/              # theme.ts / motion.tsx / SrtCaptions / Background / FullBleedBackdrop
    scenes/           # 场景注册表（由 7 类扩到 ~12 类）
    shots/            # 分镜规划产物（每镜头独立 Composition）
    scenePlan.ts      # v2: 语义合并 + 场景匹配
    Video.tsx         # 镜头级切换 + 转场
  assets/
    gradients/        # 预烘焙渐变/纹理 PNG
```

## 风险与对策

- **拼接规格不一致** → 拼接前 ffprobe 校验 + 统一转码。
- **素材版权/不可用** → 用户已豁免版权；检索失败降级，不阻塞。
- **改造破坏现有出片** → 快速模式（纯模板+提速项）与精制模式（素材+AI 增强）双轨，默认快速模式保底。
- **本机算力有限** → 草稿/终稿 + 预烘焙已覆盖主要提速；未来可把镜头渲染分发到更强机器。
