# examples — 真实运行示例（2026-11-30 / 2026-12-10 实测）

> 视频本身未入库（体积大）；这里存**抽帧缩略图** + 命令 + 实测规格，便于对照选型。
> 价格以控制台为准（fal H3 促销已到期，registry 已按目录价校准）。

## 1. 图生视频 · fal（i2v 首选）

```bash
node scripts/gen-video.mjs --model h3-max-turbo --image 首帧.png \
  --prompt "镜头缓慢推进，光线渐暖，画面稳定" --resolution 480P --duration 6 --out ./out
```

| 项 | 实测 |
|---|---|
| 通道 / 操作 | fal · i2v（`minimax/h3-max-turbo/image-to-video`） |
| 墙钟 | 26s |
| 产物 | 480×480 · 6.58s · 含音轨 · 2.8MB |
| 估价 | $0.09（当时促销价；现价 $0.025/s@480P → 6s ≈ $0.15） |

| 首 | 中 | 尾 |
|---|---|---|
| ![](assets/01-fal-i2v-frame1.jpg) | ![](assets/01-fal-i2v-frame2.jpg) | ![](assets/01-fal-i2v-frame3.jpg) |

## 2. 文生视频 · Replicate（同族便宜档）

```bash
node scripts/gen-video.mjs --model wan30 --provider replicate \
  --prompt "雨夜霓虹街头，慢镜头，积水倒影" --resolution 480p --duration 5 --out ./out
```

| 项 | 实测 |
|---|---|
| 通道 | Replicate · `alibaba/wan-3`（t2v） |
| 墙钟 | 103s（首次）；复跑 4s 版本约同量级 |
| 产物 | 854×480 · 5.04s · 含音轨 · 4.9MB |
| 估价 | $0.175（$0.035/s × 5s） |

| 首 | 中 | 尾 |
|---|---|---|
| ![](assets/02-rep-t2v-frame1.jpg) | ![](assets/02-rep-t2v-frame2.jpg) | ![](assets/02-rep-t2v-frame3.jpg) |

## 3. 字幕（ASR，$0.0005 量级）

```bash
say -o speech.aiff "你好，这是 video forge 的字幕测试。"   # 任意 6s 语音
node scripts/gen-srt.mjs --input speech.mp3 --out out.srt --txt
```

实测：6.2s 中文语音 → 2 条字幕（识别语言 zh），账本 `purpose=asr / est_usd=0.0005`，`budget.mjs` 计入 fal 月预算。

## 4. 零成本操作

```bash
node scripts/gen-video.mjs --resume <request_id|prediction_id>   # 自动反查 model/通道/操作，est $0
node scripts/gen-video.mjs --cancel <request_id|prediction_id>   # fal / Replicate 都支持
node scripts/gen-video.mjs --model seedance25 --prompt "…" --resolution 480p --dry-run   # 不提交、无需 key
```

## 结论（选通道）

- **图生视频 → `h3-max-turbo` on fal**（26s + 首帧保真；Replicate 无对应模型）
- **要便宜 → Replicate**（wan30 480p $0.035/s vs fal $0.05/s；但 Replicate 无 h3-max 系）
- **带视频输入时**注意 Replicate 的 `video_in` 价档（可能贵 2–4 倍）——CLI 预估价已自动选档
