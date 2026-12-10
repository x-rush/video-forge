# 双通道（fal / Replicate）使用说明

> fal 默认优先，**Replicate 为一等通道**（同标准接入）。模型可用性 5/8 同名 + 1 近似 + 2 fal 独占。
> 参数细节见 `params.md`；机器可读目录 `node scripts/gen-video.mjs --list`。

## 1. 模型可用性

| alias | fal | Replicate | 说明 |
|---|---|---|---|
| wan30 | `alibaba/wan-3.0/*` | `alibaba/wan-3` | Replicate 只覆盖 t2v/i2v；无首尾帧/参考/编辑 |
| seedance20 | `bytedance/seedance-2.0/*` | `bytedance/seedance-2.0` | 单 slug 覆盖 t2v/i2v/flf/ref；fast/mini 是独立 slug |
| seedance25 | `bytedance/seedance-2.5/*` | `bytedance/seedance-2.5` | 覆盖最全；**Replicate 无 1080p**；编辑必须 `aspect=adaptive, duration=-1` |
| h3 | `minimax/h3/*` | `minimax/h3` | 字段名不同：`ratio`/`first_frame_image`/`last_frame_image`；Replicate 无 seed |
| h3-max | 9 个编辑端点 | **不可用** | 最近似 `minimax/h3`；编辑全家桶仅 fal |
| h3-max-turbo | t2v/i2v/extend | **不可用** | 最近似 `minimax/h3-highspeed`（$0.03/s，无 resolution/seed） |
| omni-flash (v1) | `google/gemini-omni-flash*` | **不可用** | 用 `omni-flash-11` 对应 Replicate `google/gemini-omni-1.1` |
| omni-flash-11 | `…/v1.1/*` | `google/gemini-omni-1.1` | edit→`video`、ref→`reference_images`、尾帧→`last_frame`（同 slug） |

## 2. 字段名对照（`--param` 用通道字段名）

| 语义 | fal | Replicate |
|---|---|---|
| 首帧 | `image_url` / `start_image_url`（wan30） | `image`（wan/seedance/omni）；`first_frame_image`（h3） |
| 尾帧 | `end_image_url` | `last_frame_image`（seedance/h3）；`last_frame`（omni） |
| 参考图 | `reference_image_urls` / `image_urls` / `reference_image_url` | `reference_images`（seedance/omni）；`reference_image_urls`（h3） |
| 参考视频 | `reference_video_urls` / `video_urls` / `video_url` | `reference_videos`（seedance）；`reference_video_urls`（h3）；`video`（omni） |
| 参考音频 | `reference_audio_urls` / `audio_urls` | `reference_audios`（seedance）；`reference_audio_urls`（h3） |
| 画幅 | `aspect_ratio` | h3 系叫 **`ratio`**，其余 `aspect_ratio` |
| 时长 | seedance 字符串枚举 / wan,h3 int / h3-max 小数 | int（seedance25 `-1`=智能）；h3 枚举 4–15 |
| 音频开关 | `audio`（wan）/ `generate_audio`（seedance） | `generate_audio`（seedance）；wan-3 无音频开关 |
| 提示词扩写 | `enable_prompt_expansion`（wan）/ `prompt_expansion_mode`（h3 系） | wan `enable_prompt_expansion`；h3 **无** |
| 负面提示 | 无 | **`negative_prompt`（wan-3 独有）** |
| 水印/容器 | 无 | **`watermark`、`output_format` mp4/mov（seedance25 独有）** |

## 3. 价格（每输出秒，2026-11-26）

| 模型/档 | fal（2026-12-07 校准） | Replicate（2026-11-26） | 谁便宜 |
|---|---|---|---|
| wan30 480p/720p/1080p | $0.05 / $0.10 / $0.20 | $0.035 / $0.07 / $0.14 | Replicate |
| seedance20 720p | $0.3034 | $0.18（无视频输入）/ $0.22（有视频输入） | Replicate |
| seedance25 480p/720p | $0.2205 / $0.473 | $0.1028 / $0.2312（无视频输入） | Replicate |
| seedance25 720p（含视频输入） | $0.473 | **$0.9676** | fal |
| h3 480p/768p/2K/4K | $0.05 / $0.06 / $0.13 / $0.16 | $0.08(768P) / $0.13(2K) | fal |
| omni-1.1 360p→4k | $0.03 / $0.10 / $0.15 / $0.30 | $0.05 / $0.15 / $0.23 / $0.45 | fal |
| h3-highspeed / h3-lite | 无 | $0.03 / $0.0125@480P | 仅 Replicate（可另行登记） |

**h3-max / h3-max-turbo（fal）**：目录促销（35% off 至 2026-10-31，随后 30% off 至 11-15）均已结束，已按全价写入 registry：
- `h3-max`：$0.05 / $0.08 / $0.16 每秒（480P/768P/1080P）
- `h3-max-turbo`：$0.025 / $0.04 / $0.08 每秒（480P/768P/1080P）
- `seedance20`：目录仅给 720p $0.3034/s、1080p $0.682/s；**480p 为 token 计费（$0.014/1000 tokens）**，无法折算秒价，估价会退回最低档并需以账单为准。

**注意**：`video_in` 档会让 Replicate 价格翻 2–4 倍；CLI 预估价已按"操作是否含视频输入"自动选档。

**fal 价格时效**：以下 fal 档采集于 2026-10-10，其中 H3 系 40% 促销价 **2026-10-15 已到期**（h3-max/turbo 的 480P/768P/1080P 实扣约为标价 1.6–1.7 倍），待按控制台校准。

## 5. 实测结论（2026-11-30，见 `live-verified.md`）

- fal `h3-max-turbo` i2v 480P×6s：墙钟 26s，输出 480×480/6.58s/含音轨。
- Replicate `alibaba/wan-3` t2v 480p×5s：墙钟 103s，输出 854×480/5.04s/含音轨。
- 两条通道的 `--resume` 均零成本重取成功；实测期间修掉 3 个只在真实调用暴露的 bug。

## 4. 通道切换

- 默认 `--fallback`：只在**提交阶段**失败（401/403/404/429/5xx/缺 key）切另一通道；拿到任务 id 后失败不切，改 `--resume`（防双扣）。
- `--no-fallback` 关闭自动切换。
- 账本记实际通道；Replicate 输出 1 小时后失效，CLI 立即下载并重试 3 次。

## 6. 价格与 schema 校准（2026-12-07）

- **fal schema 重新采集**（`scripts/harvest-fal.mjs`，免 token）：38/38 端点成功，参数描述完整（不再 90 字符截断），`sync-registry.mjs` 已同步参数与 required。
- **价格**：目录价文本解析后写入 registry（`verified_at/source/confidence`）：
  - wan30、seedance25、h3、h3-max、h3-max-turbo、omni-1.1 → `confidence=high`
  - omni v1（token 计费）→ `confidence=low`（保留历史估算并标注）
  - 促销已按到期日期反推全价（h3-max/turbo）
- **漂移监控**：`node scripts/harvest-fal.mjs --check` 对比 path/required/参数集/价格文本；`node scripts/harvest-replicate.mjs --check reference/replicate-schemas.json` 对比 Replicate。
- **Replicate 错误码**：公开 OpenAPI 记录 400/404/413/500，429 见限流文档；402 未文档化但按余额不足处理。failover 只切 401/402/403/404/429/5xx/网络超时（submit 阶段），**413 不切**（改用 `--upload`/URL）。
- **failover 真实演练（可选，约 $0.14–0.175）**：
  ```bash
  FAL_KEY=bogus REPLICATE_API_TOKEN=r8_xxx node scripts/gen-video.mjs \
    --model wan30 --provider replicate --prompt "drill" --resolution 480p --duration 4 --out /tmp/drill
  ```
  预期：首选 fal 401 → 自动切 Replicate 成功，账本 `fallback_from=fal`。

## 7. ASR（字幕）与任务控制

- `gen-srt.mjs` 的端点/单价来自 `models.json` 的 `asr.fal`（当前 `fal-ai/whisper`，≈$0.005/min），成功会写 `purpose=asr` 账本条目；`budget.mjs` 报表与 `--check` 已把 ASR 计入 fal 月预算。
- 取消：`--cancel <id>`（fal `PUT .../cancel`；Replicate `POST /v1/predictions/{id}/cancel`），已完成任务返回"已完成/不可取消"而非报错。
- 恢复：`--resume <id>` 会自动从 `gen-log.jsonl` 反查 model/通道/操作（0 成本重取）。
- `--upload` 仅对 Replicate 生效：>1MB 首帧/视频/音频走 Files API；fal 通道忽略该旗标；dry-run 不联网。

## 8. 通道级时长约束（实测）

| 通道 / 模型 | 约束 |
|---|---|
| Replicate `alibaba/wan-3` | `duration ≥ 2`（实测 422；fal 侧同模型无此下限） |
| Replicate `seedance-2.x` | `duration` 整数，`-1` = 智能时长 |
| Replicate `minimax/h3` | `duration` 枚举 4–15 |
| fal seedance | 字符串枚举（如 `'5'`），上限见模型 |

CLI 会按 registry 的 `constraints.duration_min/max` 预检；跨通道切换前建议先用 `--dry-run` 在目标通道验证一次。
