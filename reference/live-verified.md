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
