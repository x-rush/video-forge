# 真实链路实测（2026-11-30）

> 账号：Replicate `x-rush`；fal 普通 key。产物/日志在验收时的工作区 `replicate-parity/live-out/`（不入库）。

| 操作 | 通道 | 端点/模型 | 墙钟 | 输出 | 估算 |
|---|---|---|---|---|---|
| h3-max-turbo i2v 480P×6s | fal | `minimax/h3-max-turbo/image-to-video` | 26s | 480×480 / 6.58s / 含音轨 2.8MB | $0.09（旧促销价，见下） |
| wan30 t2v 480p×5s | Replicate | `alibaba/wan-3` | 103s | 854×480 / 5.04s / 含音轨 4.9MB | $0.175 |

## 结论

- 两条通道的视频链路全部跑通：提交 → 轮询 → 下载 → ffprobe 校验 → 记账。
- Replicate 的 `t2v` 字段映射（`prompt/resolution/aspect_ratio/duration`）与 `alibaba/wan-3` 匹配；`video_in` 价档未误用（本发无视频输入）。
- **`--resume` 零成本**：fal 视频 request、Replicate prediction 均成功重取（记账 $0）。
- 离线矩阵同步全绿（`scripts/verify.mjs` 119 项）。

## 实测期间发现并修复的 bug

1. Replicate 视频 provider 原返回 `{images:[…]}` 而非 `video_url` → 首次预测成功（已扣费）但下载失败；已修复并重跑，账本补记 $0.175。
2. `--resume` 分支因 `plan.body` 为空崩溃；已修。
3. `--resume` 计时错误；已修。

## 价格口径

- fal H3 促销价（40% off）2026-10-15 已到期，`models.json` 中 `$0.015/$0.024/$0.048` **待按控制台校准**（实际可能约为标价的 1.6–1.7 倍）。
- Replicate 价格来自公开模型页 `billingConfig`（2026-11-26 采集），见 `reference/replicate-schemas.json`。
- 视频两次调用账面合计 **≈$0.44**（含一次失败已扣费并补记）。

## 追加：schema / 价格校准（2026-12-07，无新增调用）

- 新增 `scripts/harvest-fal.mjs`（免 token）：38/38 个 fal 端点全部重新采集成功，参数描述完整；`sync-registry.mjs` 已同步参数/required/schema 状态；`harvest-fal --check` 实测"无漂移"。
- 价格按目录文本校准（促销均按到期日反推全价）：
  - `h3-max` 全价 $0.05/$0.08/$0.16（480P/768P/1080P）；`h3-max-turbo` 全价 $0.025/$0.04/$0.08
  - `h3` $0.05/$0.06/$0.13/$0.16（480p/768p/2K/4K）；wan30 $0.05/$0.10/$0.20；seedance25 $0.2205/$0.473/$1.164（+4K $1.84 仅在支持 4K 的端点）
  - `omni-flash`（v1）token 计费 → `confidence=low`；`seedance20` 480p 为 token 计费（仅 720p/1080p 有秒价）
- 价格档已带 `verified_at/source/confidence`；CLI 估价对 `confidence=low` 打 ⚠️。

## 追加：failover 说明（2026-12-07）

- image-forge 已用"无效 FAL_KEY + 有效 Replicate"完成真实演练（$0.02，自动切换成功）。
- video-forge 使用同一失败判定（submit 阶段 401/402/403/404/429/5xx/无 key 才切换；持有 request_id/prediction id 后只 `--resume`），已离线单测；如需真实演练，命令见 channels.md，成本约 $0.14–0.175（wan30 480p×4–5s）。

## 追加：P1 任务控制 + ASR 入账（2026-12-10）

- **`--resume` 账本推断**：fal 图生视频 request 在不传 `--model/--provider/--op` 时自动反查为 `fal:i2v`，重取成功（est $0）。
- **`--cancel` 双通道**：Replicate 已完成 prediction 取消请求被接受；fal 已完成 request 走 404 分支（不误报成功）。
- **`--upload` + `--dry-run` 不联网**：4.9MB 视频输入 dry-run 打印"跳过上传"。
- **`gen-srt` 接入 registry + 记账**：6.2s 中文语音 → 2 条字幕；账本 `purpose=asr / est_usd=0.0005`；`budget.mjs` 显示 `ASR 本月 $0.0005` 且计入 fal 月预算门。
- **`gen-tts` 缺 key 话术修复**：不再出现"写入 undefined"。
- **`--n` 死旗标移除**；`--timeout` 暴露（默认 900s）。

## 追加：failover 真实演练（2026-12-10，$0.21）

条件：`FAL_KEY` 置为无效值、`REPLICATE_API_TOKEN` 有效，走默认 fal 优先。

| 轮次 | 结果 |
|---|---|
| 1（4s，$0.14） | `📤 fal:t2v` → 提交 **401** → 自动切换 `replicate:t2v`（`alibaba/wan-3`）→ 76s 出片 854×480/4.0s/含音轨 |
| 2（2s，$0.07） | 同上流程，验证账本字段 `fallback_from=fal`（第一次演练暴露该字段缺失，已补） |

### 演练暴露并修复的两个问题

1. **账本缺 `fallback_from`**：image-forge 有、video-forge 没有 → 已补（`finish()` 记录 primary 通道差异）。
2. **Replicate `alibaba/wan-3` 的 duration 下限是 2s**（`--duration 1` 返回 422 `Must be greater than or equal to 2`，$0；fal 侧无此限制）：
   - registry 给 replicate wan30 的 t2v/i2v 加 `constraints.duration_min = 2`
   - CLI 增加通道级时长上下限校验，低于下限直接报错并提示"fal 侧可能允许更短"

### 结论

**视频侧 failover 在真实 API 上成立且只扣一次费**（fal 401 未产生任何费用；Replicate 正常计费一次）。与此前 image-forge 的演练（$0.02）判定逻辑一致。
