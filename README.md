# video-forge

多通道 AI 视频生成 + 配音合成引擎（fal 默认优先、Replicate 一等通道）。文生视频、图生视频、首尾帧、多模态参考、视频编辑、TTS 配音（中/英）与 ffmpeg 合成。模型/操作/参数/价格在 `models.json` —— **加模型或参数是改 JSON，不改代码**。

## 通道与模型（2026-11-26）

| 通道 | 模型 | 鉴权 | 计费 | 状态 |
|---|---|---|---|---|
| fal.ai（队列） | wan30 / seedance20 / seedance25 / h3 / h3-max / h3-max-turbo / omni-flash / omni-flash-11（41 端点） | `FAL_KEY` | 按秒×分辨率 | 全端点 schema 已归档；主要链路实测 |
| Replicate（predictions） | wan30→`alibaba/wan-3`、seedance20/25、h3、omni-flash-11→`google/gemini-omni-1.1` | `REPLICATE_API_TOKEN` | 按秒×分辨率×是否含视频输入 | schema/价格公开页采集；h3-max 系与 omni v1 无对应 |
| ElevenLabs（TTS 英文） | flash/turbo/multilingual v2.5 | `ELEVENLABS_API_KEY` | 免费档 10k 字符/月 | 实测 |
| 火山豆包（TTS 中文） | seed-tts-2.0 | `VOLC_TTS_API_KEY` | 按字符 | 实测 |

## 安装

```bash
git clone https://github.com/x-rush/video-forge.git ~/.agents/skills/video-forge
export FAL_KEY=...                 # 必需
export REPLICATE_API_TOKEN=...     # 可选：Replicate 通道/自动切换
export ELEVENLABS_API_KEY=...      # 可选：英文配音
export VOLC_TTS_API_KEY=...        # 可选：中文配音
```

Node ≥ 18；`ffmpeg`/`ffprobe` 用于合成与校验。

## 用法

```bash
GEN=~/.agents/skills/video-forge/scripts/gen-video.mjs

node $GEN --list                                           # 目录：模型×通道×操作×参数×价格
node $GEN --model wan30 --prompt "雨夜霓虹" --resolution 480p --duration 5 --out ./out
node $GEN --model h3-max-turbo --image first.png --prompt "镜头推进"
node $GEN --model wan30 --video-input clip.mp4 --prompt "改成赛博朋克色调"
node $GEN --model seedance25 --provider replicate --prompt "…" --resolution 480p --duration 5
node $GEN --model seedance25 --prompt "…" --dry-run      # 只校验+估价（无需 key）
node $GEN --resume <request_id/prediction_id>             # 重取，不重复扣费（自动反查通道/操作）
node $GEN --cancel <request_id/prediction_id>             # 取消任务（fal queue / Replicate prediction）
node $GEN --model wan30 --provider replicate --video-input clip.mp4 --upload --dry-run   # 大文件走 Files API（dry-run 不联网）

node ~/.agents/skills/video-forge/scripts/gen-tts.mjs --text "…" --out vo.mp3
node ~/.agents/skills/video-forge/scripts/assemble.mjs --video video.mp4 --voiceover vo.mp3 --duck
node ~/.agents/skills/video-forge/scripts/inspect.mjs --input video.mp4
node ~/.agents/skills/video-forge/scripts/budget.mjs --check
```

细节：`--help`、`reference/params.md`（参数总表）、`reference/channels.md`（双通道选型与价格）。

## 结构

```
video-forge/
├── SKILL.md
├── models.json                  # registry v2：channels[ch].ops[op] = path/slug + inputs + params + price；asr 段（whisper 端点/单价）
├── providers/                   # fal-video.mjs / replicate-video.mjs（薄封装）/ tts-*
├── lib/                         # vendored forge-core（sha256 锁）
├── reference/
│   ├── channels.md              # 双通道：可用性/字段名对照/价格/切换语义
│   ├── params.md                # 参数总表（生成物）
│   ├── endpoint-schemas.json    # fal 41 端点 schema 归档
│   ├── replicate-schemas.json   # Replicate 公开页 schema+价格（免 token）
│   ├── endpoints.md / prompting.md / lessons.md / quality-matrix.md
└── scripts/
    ├── gen-video.mjs            # 视频 CLI
    ├── gen-tts.mjs / assemble.mjs / inspect.mjs / gen-srt.mjs / budget.mjs
    ├── harvest-replicate.mjs    # Replicate 采集/漂移检查
    node scripts/harvest-fal.mjs --check                        # fal schema/价格漂移检查（免 token）
    node scripts/sync-registry.mjs                             # 采集结果同步回 registry
    ├── gen-params-doc.mjs       # registry → params.md
    └── verify.mjs               # 离线校验矩阵
```

## 示例

`examples/` 是真实运行记录（命令 + 实测墙钟/规格/估价 + 抽帧缩略图）：fal i2v 26s、Replicate t2v 103s、ASR 6.2s 出 2 条字幕。

## 校验

```bash
node scripts/verify.mjs                                    # registry↔schema + 全操作 dry-run + 文档卫生
node scripts/gen-params-doc.mjs                            # 刷新 params.md
node scripts/harvest-replicate.mjs --check reference/replicate-schemas.json
```

## 说明

- 价格为估算（fal 按秒×分辨率；Replicate 按秒×分辨率×video_in），实际以控制台为准。
- H3 促销价如已变动，请更新 `models.json` 的价格档。
- License: MIT
