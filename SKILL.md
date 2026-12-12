---
name: video-forge
description: Generate video and finish it: text/image-to-video across 41 fal and 16 Replicate operations, TTS voiceover, ASR subtitles, ffmpeg assembly; safe channel failover and a measured cost ledger. 多通道 AI 视频生成 + 配音合成引擎（fal 默认 + Replicate 一等通道：Wan 3 / Seedance 2.0+2.5 / MiniMax H3 / Gemini Omni；TTS 用 ElevenLabs 英文 + 火山豆包中文；ffmpeg 合成）。当用户要求生成视频、文生视频、图生视频、视频编辑、配音、TTS、口播、短视频、BGM 混音，或提到 视频、视频配乐、视频号、抖音视频、短片、video clip、voiceover 时使用——即使没有说"生成"。需要 FAL_KEY；可选 REPLICATE_API_TOKEN / ELEVENLABS_API_KEY / VOLC_…
---

# video-forge — 多通道视频生成 + 配音合成引擎

fal.ai（默认优先）与 Replicate（一等通道：5/8 同名模型可用）生成视频，TTS + ffmpeg 合成配音视频。
模型、操作（t2v/i2v/flf/ref/edit/extend…）、参数规格、价格全在 `models.json`（registry v2）——**加模型/参数=改 JSON，不改代码**。

## 安装与鉴权

```bash
git clone https://github.com/x-rush/video-forge ~/.agents/skills/video-forge
export FAL_KEY=...                 # 视频必需
export REPLICATE_API_TOKEN=r8_...  # 可选；配了才能走 Replicate 通道/切换
export ELEVENLABS_API_KEY=...      # 英文配音
export VOLC_TTS_API_KEY=...        # 中文配音（豆包 seed-tts V3）
```

密钥只放环境变量或被 gitignore 的 token 文件，**永不写进文件/提交/日志**。

## 入口

- `<skill>/scripts/gen-video.mjs` — 视频 CLI（提交→轮询→下载→校验→记账）
- `<skill>/scripts/gen-tts.mjs` — 配音（ElevenLabs / 火山豆包，字符记账 + 余量）
- `<skill>/scripts/assemble.mjs` — ffmpeg 合成（视频+配音+BGM 闪避；`--srt` 烧字幕）
- `<skill>/scripts/inspect.mjs` — 交付前审看（ffprobe 摘要 + 均匀抽帧）
- `<skill>/scripts/gen-srt.mjs` — whisper 语音识别生成字幕（端点/单价来自 `models.json` 的 `asr` 段，成功入账本）
- `<skill>/scripts/budget.mjs` — 双轴预算报表（视频美元 / TTS 字符）
- `<skill>/scripts/harvest-replicate.mjs` — Replicate schema/价格采集与漂移检查（**免 token**）
- `<skill>/scripts/harvest-fal.mjs` — fal 38 个 fal 端点 的 schema/价格文本采集与漂移检查（**免 token**）
- `<skill>/scripts/sync-registry.mjs` — 把采集结果同步回 `models.json`（参数/required/schema/价格）
- `<skill>/scripts/gen-params-doc.mjs` — registry → `reference/params.md`
- `<skill>/scripts/verify.mjs` — 离线校验（registry↔schema、41+16 操作 dry-run、vendored core 哈希、文档卫生）
- `<skill>/lib/forge-core.mjs` — vendored 共享层（fal/Replicate 传输、价格解析、采集、校验）；见 `lib/README.md`
- `<skill>/reference/` — `channels.md`（双通道选型）、`params.md`（参数总表）、`prompting.md`、`endpoints.md`、`lessons.md`、`quality-matrix.md`

## 快速开始

```bash
GEN=<skill>/scripts/gen-video.mjs

# 0) 目录（模型×通道×操作×参数×价格）
node $GEN --list

# 1) 最便宜文生视频（wan30 480p×5s ≈ $0.25）
node $GEN --model wan30 --prompt "雨夜霓虹街头，慢镜头" --resolution 480p --duration 5 --out ./out

# 2) 图生视频首选（h3-max-turbo 480P×6s ≈ $0.09）
node $GEN --model h3-max-turbo --image 首帧.png --prompt "镜头缓缓推进"

# 3) 首尾帧（h3 系 i2v 原生支持 end_image_url）
node $GEN --model h3-max-turbo --image 首帧.png --last-image 尾帧.png --prompt "…"

# 4) 视频编辑/参考（自动选 edit/ref 操作；扩展端点用 --op）
node $GEN --model wan30 --video-input clip.mp4 --prompt "改成赛博朋克色调"
node $GEN --model h3-max --op relight --video-input clip.mp4 --param reference_image_url=...

# 5) 切通道（fal 失败可自动切；也可以显式）
node $GEN --model seedance25 --provider replicate --prompt "…" --resolution 480p --duration 5

# 6) 预检（不提交、不需要 key）
node $GEN --model seedance25 --prompt "…" --resolution 480p --dry-run

# 6b) 体检：确认生成通道密钥可用（零成本，不提交任务；批量前先跑）
node $GEN --check

# 7) 取消 / 恢复（ID 可从账本自动反查 model/通道/操作）
node $GEN --cancel <request_id/prediction_id>
node $GEN --resume <request_id/prediction_id>

# 8) 配音 + 合成 + 看片
node <skill>/scripts/gen-tts.mjs --text "大家好，欢迎收看本期节目。" --out vo.mp3
node <skill>/scripts/assemble.mjs --video out/video.mp4 --voiceover vo.mp3 --bgm bgm.mp3 --duck
node <skill>/scripts/inspect.mjs --input out/video.mp4
node <skill>/scripts/budget.mjs --check
```

## 工作流

1. **预算**：会话首次前 `budget.mjs --check`；CLI 提交前也有本地预算硬拦（`[BLOCKED:BUDGET]` exit 2）。
2. **确认意图**：画面内容/画幅、时长、是否需要原生音频/配音、用途平台。
3. **选模型/通道/操作**：选型按 `--list` 的 `best_for` + `reference/channels.md`：
   - 文生视频/编辑 → `wan30`（fal）；图生视频 → `h3-max-turbo`（fal，i2v 性价比）；高质感叙事 → `seedance20/25`；原生音频 → `omni-flash-11`；2K/4K → `h3`。
   - 想便宜 → 对照 `channels.md` 价格表；`h3-max` 系与 `omni-flash v1` 在 Replicate 无对应。
4. **参数**：`reference/params.md` 或 `--list`。分辨率未传时 CLI 取**枚举第一档（最便宜）**并显式下发——避免 worker 默认 1080p 多花钱。
5. **`--dry-run` 预检**：确认端点/请求体/估价；校验不过会指出参数不在表/枚举不符/缺必填。`--upload` 在 dry-run 下不联网。
5b. **取消/恢复**：`--cancel <id>` / `--resume <id>` 会从账本反查通道与操作，无需手记 `--provider/--op`；`--timeout` 可调轮询上限（默认 900s）。
6. **一次生成 → ffprobe 校验（时长/分辨率/音轨）→ 交付前 `inspect.mjs` 抽帧审看**，让用户确认再迭代（每次迭代告知成本）。
7. **合成**：默认丢弃原片音轨；`--clip-volume` 保留原生；`--srt` 烧字幕（口播标配）。
8. **配音分工**：中文 → `--channel volc`；英文 → `--channel elevenlabs`。

## 关键规则

- **fal 队列提交不预校验 body**：字段齐全的提交必然出片扣费。禁止"试探请求"；只能用故意非法值（缺必填/非法枚举）探测，且立即 cancel。
- **参数名必须查表**（`params.md`/`--list`）：Hailuo/fal/Replicate 三套命名不同，凭记忆写会静默忽略→烧钱出废片。
- **时长/分辨率/价格**：seedance 时长是字符串枚举、h3-max 是小数、wan/h3 是整数；Replicate 带视频输入时价格档更高（CLI 已自动选档）。
- **Replicate 输出 1 小时后失效**：CLI 立即下载并重试 3 次；别把 URL 存起来过夜。
- 内容合规：真人肖像/版权素材/商标需授权；AI 生成标识由使用方负责。
- 预算双轴独立：fal 按美元、TTS 按字符，超支 exit 2。

## 注册表与扩展

- **加模型/操作**：在 `models.json` 的 `channels.<ch>.ops` 加条目（path/slug + inputs 槽位 + params 规格 + price）→ `--dry-run` 校验 → smoke → 回填 `verified`/价格。
- **加参数**：只需在对应 `params` 加一行（`--param`/校验/`params.md` 自动接管）。
- **Replicate 数据**：`node scripts/harvest-replicate.mjs --check reference/replicate-schemas.json` 做漂移监控。

## 边界

- 仅用于内容生产——不要把密钥或渠道调用接进交付产品代码。
- 商用发布注意各模型厂商授权条款；AI 视频平台合规标识由使用方负责。
- BGM 生成属于 music-forge；封面图属于 image-forge。
