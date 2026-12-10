# Changelog

## v2.0.0 — 2026-12

**破坏性升级：registry v2 + Replicate 一等通道。**

- `models.json` → `schema_version: 2`：fal 8 模型 → 41 个操作；Replicate 5 模型 → 16 个操作（flf/ref/edit 字段映射）
- CLI：`--op` / `--param` / `--advanced-json` / `--dry-run` / `--list` / `--provider` / `--fallback` / `--upload` / `--resume` / `--cancel` / `--timeout`
- 修复 fal 主路由：wan30 i2v `start_image_url`、wan30 编辑 `reference_video_urls`、`--use`/`--video-input` 死锁、prompt 误注入、`prompt_expansion_mode` 必填、duration 小数
- `--upload` 实现 Replicate Files API（>1MB 媒体输入）；`--resume`/`--cancel` 按账本反推
- `gen-srt` 纳入 registry（`asr` 段）+ 账本（`purpose=asr`）+ 临时目录清理；`budget.mjs` 汇总 ASR
- 价格按目录文本校准（H3 促销到期反推全价、`video_in` 档区分）；`harvest-fal` 38 端点免 token 采集
- 共享层：[forge-core](https://github.com/x-rush/forge-core) vendored

## v1.x — 2026-10
初版（fal 单通道）。
