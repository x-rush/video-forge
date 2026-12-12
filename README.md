# video-forge

**Video generation, voiceover, subtitles and assembly for coding agents.**
fal.ai is the default channel, Replicate is a first-class one. Text-to-video, image-to-video, first/last-frame, multimodal reference, video editing, TTS (zh/en), ASR subtitles, and ffmpeg assembly. Models, operations, parameters and prices live in `models.json`: **a new model or a new parameter is a JSON edit, not a code change**.

[![check](https://github.com/x-rush/video-forge/actions/workflows/check.yml/badge.svg)](https://github.com/x-rush/video-forge/actions/workflows/check.yml)
[![license](https://img.shields.io/badge/license-MIT-5DEFFF)](LICENSE)

<p align="center">
  <img src="docs/assets/01-fal-vs-replicate.gif" alt="Same brief, both channels: fal H3 image-to-video vs Replicate Wan-3 text-to-video" width="760" />
</p>

<p align="center"><sub>Left: fal <code>h3-max-turbo</code> image-to-video — 26s wall clock, 480×480, 6.58s clip with audio. Right: Replicate <code>wan-3</code> text-to-video — 103s wall clock, 854×480, 5.04s clip with audio. Real runs, 2026-11-30.</sub></p>

## Install (Agent Skills channel)

```bash
npx skills add x-rush/video-forge -y        # installs into .agents/skills/ for Claude Code, Codex, Cursor, Copilot, Gemini CLI, Cline, …
```

Verify the CLI is installed and find the entry points before spending anything:

```bash
node .agents/skills/video-forge/scripts/verify.mjs   # offline, no API keys
node .agents/skills/video-forge/scripts/gen-video.mjs --check    # zero-cost credential probe
```


## Why this exists

Video generation is where an agent's happy path breaks down: the endpoints disagree about parameter names, some models exist on one channel only, prices depend on resolution *and* whether a video is fed in, and a 6-second clip can take two minutes. This engine treats the whole pipeline as one contract:

- **One registry, two channels, one set of verbs.** 8 models, **41 fal operations** and **16 Replicate operations** in one `models.json` (v2), with per-operation input slots (`images`, `last`, `video`, `audio`, `refImages`), typed parameter specs and price tiers.
- **Text→video, image→video, first/last frame, reference shots, video edit** are all the same CLI with `--op`; missing or unknown parameters fail loudly with the closest valid option, never silently.
- **Failover that only fires where it is safe.** A submit-phase failure (401/402/403/404/429/5xx/network) switches channel; once a task id exists it never resubmits — `--resume` re-reads it instead. The ledger records `fallback_from` so a drill or a real incident is auditable.
- **Honest money.** `--dry-run` (no key, no network), a monthly budget gate, per-run estimates with `video_in` tiers accounted for, `--check` for zero-cost credential probes, and `actual_usd` when a provider reports a real cost.
- **Post-production in the same tool.** `gen-tts` (Doubao zh / ElevenLabs en), `gen-srt` (fal whisper ASR, $0.005/min), `assemble` (voiceover + ducked BGM + burned subtitles), `inspect` (probe the finished clip).

## Install

```bash
git clone https://github.com/x-rush/video-forge ~/.agents/skills/video-forge

export FAL_KEY=...                 # fal.ai (default channel)
export REPLICATE_API_TOKEN=r8_...  # replicate.com (failover / cheaper drafts)
export VOLC_TTS_API_KEY=...        # optional: Chinese TTS
export ELEVENLABS_API_KEY=...      # optional: English TTS
```

Node ≥ 18, zero dependencies. `ffmpeg`/`ffprobe` required for assembly and verification.

## 60-second tour

```bash
GEN=~/.agents/skills/video-forge/scripts/gen-video.mjs

node $GEN --check                                                  # zero-cost credential probe
node $GEN --list                                                   # models × channels × ops × params × price
node $GEN --model h3-max-turbo --image first.png --prompt "slow push-in, warm light" \
  --resolution 480P --duration 6 --out ./out                       # image-to-video
node $GEN --model wan30 --prompt "rainy neon street, slow motion" \
  --resolution 480p --duration 5 --out ./out                       # text-to-video
node $GEN --model seedance25 --provider replicate \
  --image first.png --prompt "…" --resolution 720p --out ./out      # same brief, other channel
node $GEN --model wan30 --prompt "…" --dry-run                     # validate + price, no key
node $GEN --resume <request_id|prediction_id>                      # re-fetch the finished clip, $0
node $GEN --cancel <request_id|prediction_id>                      # both channels

node ~/.agents/skills/video-forge/scripts/gen-tts.mjs --text "…" --out vo.mp3
node ~/.agents/skills/video-forge/scripts/gen-srt.mjs --input vo.mp3 --out vo.srt
node ~/.agents/skills/video-forge/scripts/assemble.mjs --video out/video.mp4 --voiceover vo.mp3 --bgm bgm.mp3 --duck
node ~/.agents/skills/video-forge/scripts/inspect.mjs --input out/video.mp4
```

## Measured numbers

| Run | Channel / model | Wall clock | Output | Cost |
|---|---|---|---|---|
| image→video | fal `h3-max-turbo` | **26s** | 480×480, 6.58s, with audio | $0.09 (promo) → ~$0.15 list |
| text→video | Replicate `wan-3` | **103s** | 854×480, 5.04s, with audio | $0.175 |
| failover drill | fal 401 → Replicate `wan-3` | 76s + 151s | 854×480, 4.0s / 2.0s | $0.14 / $0.07 |
| subtitles | fal whisper | 6.2s audio → 2 cues | SRT + text | $0.0005 |

Failover is not a diagram here: the drill used a deliberately invalid `FAL_KEY` with a valid Replicate token and recorded `channel=replicate, fallback_from=fal` in the ledger. The drill also exposed two real defects (a missing ledger field and Replicate's `wan-3` rejecting `duration < 2`), both fixed in [PR #6](https://github.com/x-rush/video-forge/pull/6).

## Channel reality check

| | fal | Replicate |
|---|---|---|
| Models | wan30, seedance 2.0/2.5, h3, h3-max, h3-max-turbo, Gemini Omni | wan30, seedance 2.0/2.5, h3, Gemini Omni 1.1 |
| Cheapest draft | `h3-max-turbo` $0.025/s @480P | `wan-3` $0.035/s @480p |
| Exclusive | h3-max family, omni-flash v1 | — |
| gotchas | promo prices expire (calibrated from listing text) | `video_in` tier can raise price 2–4× (the CLI prices it); `wan-3` needs `duration ≥ 2` |

## Part of a family

[image-forge](https://github.com/x-rush/image-forge) · [music-forge](https://github.com/x-rush/music-forge) · [forge-core](https://github.com/x-rush/forge-core) (shared zero-dep core) · [photo-retouch](https://github.com/x-rush/photo-retouch)

By [@xrushai](https://x.com/xrushai) · [x-rush.ai](https://x-rush.ai) · [中文 README](README.zh.md)

## Security and trust

Skills run with the permissions of your agent, so here is exactly what this skill does and does not do:

- **Network**: only the generation providers (fal, Replicate, and the music/ASR providers), over HTTPS. No analytics, no telemetry, no third-party endpoints.
- **Files**: writes only to the output directory you pass with `--out`, plus the ledger `scripts/gen-log.jsonl` and budget file `scripts/budget.json`.
- **Credentials**: read from environment variables, a gitignored token file, or `~/.dsh/keys/<channel>`. They are never logged, never written into artifacts, and never sent anywhere except the provider they belong to.
- **Money**: every paid call is preceded by an estimate; `--dry-run` and `--check` are free and offline; a monthly budget can hard-block (exit 2).
- **No shell-out beyond `ffmpeg`/`ffprobe`** for local media work, invoked with argument arrays (never string concatenation).

Audit the code before installing: it is a few hundred lines of plain ESM per script, no dependencies, no build step.


## Notes

- Prices are catalog-calibrated estimates; the console is authoritative.
- Verification runs without API keys: `node scripts/verify.mjs` (120 checks).
- Secrets go in env vars, a gitignored token file, or `~/.dsh/keys/<channel>`.
- License: MIT
