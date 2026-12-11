# Changelog

## v2.1.1 — 2026-12-11

- `--check` 体检（fal / Replicate 零成本探测；TTS 通道为可选，缺 key 只提示）
- 密钥目录回退：`~/.dsh/keys/<channel>`；`budget --balance` 读密钥文件
- SKILL 修正重复的 `# 7)` 小节编号
- vendored forge-core 对齐（probe + falActualCost）

## v2.1.0 — 2026-12-11

- **failover 实测修复**：账本补 `fallback_from`；Replicate `alibaba/wan-3` 时长下限 2s 写入 registry 并由 CLI 预检
- **实扣透传**：provider 返回 `actual_cost_usd` 时账本记 `actual_usd`（fal 视频通常无 usage，属前向兼容）
- **examples/**：fal i2v 26s（480×480/6.58s/含音轨）、Replicate t2v 103s（854×480/5.04s/含音轨）、ASR 6.2s→2 条字幕
- 任务控制：`--cancel`（fal/Replicate）、`--resume` 账本反推、`--timeout` 暴露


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
