# 参数总表（`scripts/gen-params-doc.mjs` 生成，勿手改）

> 参数名=通道字段名；CLI 用 `--param k=v`，常用参数另有 `--resolution/--aspect/--duration/--seed/--no-audio`。
> 操作用 `--op`（默认按输入自动推导 t2v/i2v/flf/edit/ref）；`--list` 出机器可读目录。

## wan30 — Alibaba Wan 3.0

**适用**：【文生视频与视频编辑优先】用户指定主力：最低价大厂模型+reference-to-video 编辑；实测输出含音轨
**默认时长**：5s

### fal · t2v → `alibaba/wan-3.0/text-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `enable_prompt_expansion` | 端点参数 | boolean<br>默认 true |
| `duration` | 时长 | anyOf<br>默认 5 |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p"<br>默认 "1080p" |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `audio` | 音频 | boolean<br>默认 true |
| `enable_thinking` | 端点参数 | boolean<br>默认 false |
| `seed` | 种子 | anyOf |
| `aspect_ratio` | 画幅 | string<br>enum: "adaptive" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "adaptive" |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=480p $0.05/s · resolution=720p $0.1/s · resolution=1080p $0.2/s

### fal · i2v → `alibaba/wan-3.0/image-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `enable_prompt_expansion` | 端点参数 | boolean<br>默认 true |
| `duration` | 时长 | anyOf<br>默认 5 |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `audio` | 音频 | boolean<br>默认 true |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p"<br>默认 "1080p" |
| `enable_thinking` | 端点参数 | boolean<br>默认 false |
| `seed` | 种子 | anyOf |
| `aspect_ratio` | 画幅 | string<br>enum: "adaptive" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "adaptive" |

**输入槽位**：`prompt`→`prompt` · `images`→`start_image_url` · `last`→`end_image_url`

**价格**：resolution=480p $0.05/s · resolution=720p $0.1/s · resolution=1080p $0.2/s

### fal · edit → `alibaba/wan-3.0/reference-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `enable_prompt_expansion` | 端点参数 | boolean<br>默认 true |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p"<br>默认 "1080p" |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `file_url` | 端点参数 | anyOf |
| `duration` | 时长 | anyOf<br>默认 5 |
| `audio` | 音频 | boolean<br>默认 true |
| `enable_thinking` | 端点参数 | boolean<br>默认 false |
| `web_url` | 端点参数 | anyOf |
| `seed` | 种子 | anyOf |
| `aspect_ratio` | 画幅 | string<br>enum: "adaptive" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "adaptive" |

**输入槽位**：`prompt`→`prompt` · `video`→`reference_video_urls`(数组) · `audio`→`reference_audio_urls`(数组) · `refImages`→`reference_image_urls`(数组)

**价格**：resolution=480p $0.05/s · resolution=720p $0.1/s · resolution=1080p $0.2/s

### replicate · t2v → `alibaba/wan-3`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | integer |
| `image` | 媒体输入 | string |
| `duration` | 时长 | integer<br>默认 5 |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p"<br>默认 "1080p" |
| `aspect_ratio` | 画幅 | string<br>enum: "adaptive" / "16:9" / "9:16" / "1:1" / "4:3" / "3:4"<br>默认 "adaptive" |
| `negative_prompt` | 端点参数 | string<br>默认 "" |
| `enable_prompt_expansion` | 端点参数 | boolean<br>默认 true |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=480p $0.035/s · resolution=720p $0.07/s · resolution=1080p $0.14/s

### replicate · i2v → `alibaba/wan-3`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | integer |
| `duration` | 时长 | integer<br>默认 5 |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p"<br>默认 "1080p" |
| `aspect_ratio` | 画幅 | string<br>enum: "adaptive" / "16:9" / "9:16" / "1:1" / "4:3" / "3:4"<br>默认 "adaptive" |
| `negative_prompt` | 端点参数 | string<br>默认 "" |
| `enable_prompt_expansion` | 端点参数 | boolean<br>默认 true |

**输入槽位**：`prompt`→`prompt` · `images`→`image`

**价格**：resolution=480p $0.035/s · resolution=720p $0.07/s · resolution=1080p $0.14/s

## seedance20 — ByteDance Seedance 2.0

**适用**：高质感档：叙事与运镜强，时长 4-15s；同族 mini 档便宜 4 倍（seedance-2.0/mini，$0.0721/s@480p）要用加一行 JSON 即可
**默认时长**：5s

### fal · t2v → `bytedance/seedance-2.0/text-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `return_last_frame` | 媒体输入 | boolean<br>默认 false |
| `duration` | 时长 | string<br>enum: "auto" / "4" / "5" / "6" / "7" / "8" / "9" / "10" / "11" / "12" / "13" / "14" / "15"<br>默认 "auto" |
| `codec` | 端点参数 | string<br>enum: "auto" / "H264" / "H265"<br>默认 "auto" |
| `aspect_ratio` | 画幅 | string<br>enum: "auto" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "auto" |
| `end_user_id` | 端点参数 | anyOf |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `bitrate_mode` | 端点参数 | string<br>enum: "standard" / "high"<br>默认 "standard" |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=720p $0.3034/s · resolution=1080p $0.682/s

### fal · i2v → `bytedance/seedance-2.0/image-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `return_last_frame` | 媒体输入 | boolean<br>默认 false |
| `duration` | 时长 | string<br>enum: "auto" / "4" / "5" / "6" / "7" / "8" / "9" / "10" / "11" / "12" / "13" / "14" / "15"<br>默认 "auto" |
| `codec` | 端点参数 | string<br>enum: "auto" / "H264" / "H265"<br>默认 "auto" |
| `aspect_ratio` | 画幅 | string<br>enum: "auto" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "auto" |
| `end_user_id` | 端点参数 | anyOf |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `bitrate_mode` | 端点参数 | string<br>enum: "standard" / "high"<br>默认 "standard" |

**输入槽位**：`prompt`→`prompt` · `images`→`image_url` · `last`→`end_image_url`

**价格**：resolution=720p $0.3034/s · resolution=1080p $0.682/s

### fal · fast-t2v → `bytedance/seedance-2.0/fast/text-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `return_last_frame` | 媒体输入 | boolean<br>默认 false |
| `duration` | 时长 | string<br>enum: "auto" / "4" / "5" / "6" / "7" / "8" / "9" / "10" / "11" / "12" / "13" / "14" / "15"<br>默认 "auto" |
| `codec` | 端点参数 | string<br>enum: "auto" / "H264" / "H265"<br>默认 "auto" |
| `aspect_ratio` | 画幅 | string<br>enum: "auto" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "auto" |
| `end_user_id` | 端点参数 | anyOf |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p"<br>默认 "720p" |
| `bitrate_mode` | 端点参数 | string<br>enum: "standard" / "high"<br>默认 "standard" |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=720p $0.3034/s · resolution=1080p $0.682/s

### fal · fast-i2v → `bytedance/seedance-2.0/fast/image-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `return_last_frame` | 媒体输入 | boolean<br>默认 false |
| `duration` | 时长 | string<br>enum: "auto" / "4" / "5" / "6" / "7" / "8" / "9" / "10" / "11" / "12" / "13" / "14" / "15"<br>默认 "auto" |
| `codec` | 端点参数 | string<br>enum: "auto" / "H264" / "H265"<br>默认 "auto" |
| `aspect_ratio` | 画幅 | string<br>enum: "auto" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "auto" |
| `end_user_id` | 端点参数 | anyOf |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p"<br>默认 "720p" |
| `bitrate_mode` | 端点参数 | string<br>enum: "standard" / "high"<br>默认 "standard" |

**输入槽位**：`prompt`→`prompt` · `images`→`image_url` · `last`→`end_image_url`

**价格**：resolution=720p $0.3034/s · resolution=1080p $0.682/s

### fal · mini-t2v → `bytedance/seedance-2.0/mini/text-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `duration` | 时长 | string<br>enum: "auto" / "4" / "5" / "6" / "7" / "8" / "9" / "10" / "11" / "12" / "13" / "14" / "15"<br>默认 "auto" |
| `codec` | 端点参数 | string<br>enum: "auto" / "H264" / "H265"<br>默认 "auto" |
| `aspect_ratio` | 画幅 | string<br>enum: "auto" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "auto" |
| `end_user_id` | 端点参数 | anyOf |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p"<br>默认 "720p" |
| `return_last_frame` | 媒体输入 | boolean<br>默认 false |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=720p $0.3034/s · resolution=1080p $0.682/s

### fal · mini-i2v → `bytedance/seedance-2.0/mini/image-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `duration` | 时长 | string<br>enum: "auto" / "4" / "5" / "6" / "7" / "8" / "9" / "10" / "11" / "12" / "13" / "14" / "15"<br>默认 "auto" |
| `codec` | 端点参数 | string<br>enum: "auto" / "H264" / "H265"<br>默认 "auto" |
| `aspect_ratio` | 画幅 | string<br>enum: "auto" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "auto" |
| `end_user_id` | 端点参数 | anyOf |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p"<br>默认 "720p" |
| `return_last_frame` | 媒体输入 | boolean<br>默认 false |

**输入槽位**：`prompt`→`prompt` · `images`→`image_url` · `last`→`end_image_url`

**价格**：resolution=720p $0.3034/s · resolution=1080p $0.682/s

### fal · ref → `bytedance/seedance-2.0/reference-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `duration` | 时长 | string<br>enum: "auto" / "4" / "5" / "6" / "7" / "8" / "9" / "10" / "11" / "12" / "13" / "14" / "15"<br>默认 "auto" |
| `codec` | 端点参数 | string<br>enum: "auto" / "H264" / "H265"<br>默认 "auto" |
| `aspect_ratio` | 画幅 | string<br>enum: "auto" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "auto" |
| `end_user_id` | 端点参数 | anyOf |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `return_last_frame` | 媒体输入 | boolean<br>默认 false |
| `bitrate_mode` | 端点参数 | string<br>enum: "standard" / "high"<br>默认 "standard" |

**输入槽位**：`prompt`→`prompt` · `video`→`video_urls`(数组) · `audio`→`audio_urls`(数组) · `refImages`→`image_urls`(数组)

**价格**：resolution=720p $0.3034/s · resolution=1080p $0.682/s

### replicate · t2v → `bytedance/seedance-2.0`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | integer |
| `image` | 媒体输入 | string |
| `duration` | 时长 | integer<br>默认 5 |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "4:3" / "1:1" / "3:4" / "9:16" / "21:9" / "9:21" / "adaptive"<br>默认 "16:9" |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `last_frame_image` | 媒体输入 | string |
| `reference_audios` | 音频 | array<br>默认 [] |
| `reference_images` | 媒体输入 | array<br>默认 [] |
| `reference_videos` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt`

**价格**：video_in=true&resolution=480p $0.1/s · video_in=false&resolution=480p $0.08/s · video_in=true&resolution=720p $0.22/s · video_in=false&resolution=720p $0.18/s · video_in=true&resolution=1080p $0.55/s · video_in=false&resolution=1080p $0.45/s · video_in=true&resolution=4k $1.25/s · video_in=false&resolution=4k $1/s

### replicate · i2v → `bytedance/seedance-2.0`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | integer |
| `duration` | 时长 | integer<br>默认 5 |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "4:3" / "1:1" / "3:4" / "9:16" / "21:9" / "9:21" / "adaptive"<br>默认 "16:9" |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `last_frame_image` | 媒体输入 | string |
| `reference_audios` | 音频 | array<br>默认 [] |
| `reference_images` | 媒体输入 | array<br>默认 [] |
| `reference_videos` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt` · `images`→`image`

**价格**：video_in=true&resolution=480p $0.1/s · video_in=false&resolution=480p $0.08/s · video_in=true&resolution=720p $0.22/s · video_in=false&resolution=720p $0.18/s · video_in=true&resolution=1080p $0.55/s · video_in=false&resolution=1080p $0.45/s · video_in=true&resolution=4k $1.25/s · video_in=false&resolution=4k $1/s

### replicate · flf → `bytedance/seedance-2.0`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | integer |
| `duration` | 时长 | integer<br>默认 5 |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "4:3" / "1:1" / "3:4" / "9:16" / "21:9" / "9:21" / "adaptive"<br>默认 "16:9" |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `reference_audios` | 音频 | array<br>默认 [] |
| `reference_images` | 媒体输入 | array<br>默认 [] |
| `reference_videos` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt` · `images`→`image` · `last`→`last_frame_image`

**价格**：video_in=true&resolution=480p $0.1/s · video_in=false&resolution=480p $0.08/s · video_in=true&resolution=720p $0.22/s · video_in=false&resolution=720p $0.18/s · video_in=true&resolution=1080p $0.55/s · video_in=false&resolution=1080p $0.45/s · video_in=true&resolution=4k $1.25/s · video_in=false&resolution=4k $1/s

### replicate · ref → `bytedance/seedance-2.0`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | integer |
| `image` | 媒体输入 | string |
| `duration` | 时长 | integer<br>默认 5 |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "4:3" / "1:1" / "3:4" / "9:16" / "21:9" / "9:21" / "adaptive"<br>默认 "16:9" |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `last_frame_image` | 媒体输入 | string |

**输入槽位**：`prompt`→`prompt` · `refImages`→`reference_images`(数组) · `video`→`reference_videos`(数组) · `audio`→`reference_audios`(数组)

**价格**：video_in=true&resolution=480p $0.1/s · video_in=false&resolution=480p $0.08/s · video_in=true&resolution=720p $0.22/s · video_in=false&resolution=720p $0.18/s · video_in=true&resolution=1080p $0.55/s · video_in=false&resolution=1080p $0.45/s · video_in=true&resolution=4k $1.25/s · video_in=false&resolution=4k $1/s

## seedance25 — ByteDance Seedance 2.5

**适用**：顶配档：最长 30s 长镜头、复杂运镜与多主体叙事；无 mini 档，价格全场最贵，确认再上。⚠️ 2026-10-11 曾发生家族级路由故障（提交 200→COMPLETED 假象→response 404，小时级自愈）；first-last-frame 变体为 EA/B2B 未公开
**默认时长**：5s

### fal · t2v → `bytedance/seedance-2.5/text-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `bitrate_mode` | 端点参数 | string<br>enum: "standard" / "high"<br>默认 "standard" |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `end_user_id` | 端点参数 | anyOf |
| `aspect_ratio` | 画幅 | string<br>enum: "auto" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "auto" |
| `return_last_frame` | 媒体输入 | boolean<br>默认 false |
| `duration` | 时长 | string<br>enum: "auto" / "4" / "5" / "6" / "7" / "8" / "9" / "10" / "11" / "12" / "13" / "14" / "15" / "16" / "17" / "18" / "19" / "20" / "21" / "22" / "23" / "24" / "25" / "26" / "27" / "28" / "29" / "30"<br>默认 "auto" |
| `codec` | 端点参数 | string<br>enum: "auto" / "H264" / "H265"<br>默认 "auto" |
| `output_format` | 端点参数 | string<br>enum: "mp4" / "mov"<br>默认 "mp4" |
| `draft` | 端点参数 | boolean<br>默认 false |
| `generate_audio` | 音频 | boolean<br>默认 true |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=480p $0.2205/s · resolution=720p $0.473/s · resolution=1080p $1.164/s · resolution=4k $1.84/s

### fal · i2v → `bytedance/seedance-2.5/image-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `bitrate_mode` | 端点参数 | string<br>enum: "standard" / "high"<br>默认 "standard" |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `end_user_id` | 端点参数 | anyOf |
| `return_last_frame` | 媒体输入 | boolean<br>默认 false |
| `duration` | 时长 | string<br>enum: "auto" / "4" / "5" / "6" / "7" / "8" / "9" / "10" / "11" / "12" / "13" / "14" / "15" / "16" / "17" / "18" / "19" / "20" / "21" / "22" / "23" / "24" / "25" / "26" / "27" / "28" / "29" / "30"<br>默认 "auto" |
| `aspect_ratio` | 画幅 | string<br>默认 "auto" |
| `codec` | 端点参数 | string<br>enum: "auto" / "H264" / "H265"<br>默认 "auto" |
| `output_format` | 端点参数 | string<br>enum: "mp4" / "mov"<br>默认 "mp4" |
| `draft` | 端点参数 | boolean<br>默认 false |
| `generate_audio` | 音频 | boolean<br>默认 true |

**输入槽位**：`prompt`→`prompt` · `images`→`image_url` · `last`→`end_image_url`

**价格**：resolution=480p $0.2205/s · resolution=720p $0.473/s · resolution=1080p $1.164/s · resolution=4k $1.84/s

### fal · ref → `bytedance/seedance-2.5/reference-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "auto" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "auto" |
| `return_last_frame` | 媒体输入 | boolean<br>默认 false |
| `task` | 端点参数 | string<br>enum: "auto" / "reference" / "editing" / "extension"<br>默认 "reference" |
| `seed` | 种子 | anyOf |
| `bitrate_mode` | 端点参数 | string<br>enum: "standard" / "high"<br>默认 "standard" |
| `end_user_id` | 端点参数 | anyOf |
| `duration` | 时长 | string<br>enum: "auto" / "4" / "5" / "6" / "7" / "8" / "9" / "10" / "11" / "12" / "13" / "14" / "15" / "16" / "17" / "18" / "19" / "20" / "21" / "22" / "23" / "24" / "25" / "26" / "27" / "28" / "29" / "30"<br>默认 "auto" |
| `codec` | 端点参数 | string<br>enum: "auto" / "H264" / "H265"<br>默认 "auto" |
| `output_format` | 端点参数 | string<br>enum: "mp4" / "mov"<br>默认 "mp4" |
| `draft` | 端点参数 | boolean<br>默认 false |
| `generate_audio` | 音频 | boolean<br>默认 true |

**输入槽位**：`prompt`→`prompt` · `video`→`video_urls`(数组) · `audio`→`audio_urls`(数组) · `refImages`→`image_urls`(数组)

**价格**：resolution=480p $0.2205/s · resolution=720p $0.473/s · resolution=1080p $1.164/s · resolution=4k $1.84/s

### fal · draft-complete → `bytedance/seedance-2.5/draft/complete`

| 参数 | 语义 | 规格 |
|---|---|---|
| `codec` | 端点参数 | string<br>enum: "auto" / "H264" / "H265"<br>默认 "auto" |
| `output_format` | 端点参数 | string<br>enum: "mp4" / "mov"<br>默认 "mp4" |
| `draft_id` | 端点参数 | string<br>**必填** |
| `resolution` | 分辨率 | string<br>enum: "1080p" / "4k"<br>默认 "1080p" |

**价格**：resolution=480p $0.2205/s · resolution=720p $0.473/s · resolution=1080p $1.164/s · resolution=4k $1.84/s

### replicate · t2v → `bytedance/seedance-2.5`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | integer |
| `image` | 媒体输入 | string |
| `duration` | 时长 | integer<br>默认 5 |
| `watermark` | 端点参数 | boolean<br>默认 false |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "4:3" / "1:1" / "3:4" / "9:16" / "21:9" / "adaptive"<br>默认 "16:9" |
| `output_format` | 端点参数 | string<br>enum: "mp4" / "mov"<br>默认 "mp4" |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `last_frame_image` | 媒体输入 | string |
| `reference_audios` | 音频 | array<br>默认 [] |
| `reference_images` | 媒体输入 | array<br>默认 [] |
| `reference_videos` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt`

**价格**：video_in=false&resolution=480p $0.1028/s · video_in=true&resolution=480p $0.4304/s · video_in=false&resolution=720p $0.2312/s · video_in=true&resolution=720p $0.9676/s

### replicate · i2v → `bytedance/seedance-2.5`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | integer |
| `duration` | 时长 | integer<br>默认 5 |
| `watermark` | 端点参数 | boolean<br>默认 false |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "4:3" / "1:1" / "3:4" / "9:16" / "21:9" / "adaptive"<br>默认 "16:9" |
| `output_format` | 端点参数 | string<br>enum: "mp4" / "mov"<br>默认 "mp4" |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `last_frame_image` | 媒体输入 | string |
| `reference_audios` | 音频 | array<br>默认 [] |
| `reference_images` | 媒体输入 | array<br>默认 [] |
| `reference_videos` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt` · `images`→`image`

**价格**：video_in=false&resolution=480p $0.1028/s · video_in=true&resolution=480p $0.4304/s · video_in=false&resolution=720p $0.2312/s · video_in=true&resolution=720p $0.9676/s

### replicate · flf → `bytedance/seedance-2.5`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | integer |
| `duration` | 时长 | integer<br>默认 5 |
| `watermark` | 端点参数 | boolean<br>默认 false |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "4:3" / "1:1" / "3:4" / "9:16" / "21:9" / "adaptive"<br>默认 "16:9" |
| `output_format` | 端点参数 | string<br>enum: "mp4" / "mov"<br>默认 "mp4" |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `reference_audios` | 音频 | array<br>默认 [] |
| `reference_images` | 媒体输入 | array<br>默认 [] |
| `reference_videos` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt` · `images`→`image` · `last`→`last_frame_image`

**价格**：video_in=false&resolution=480p $0.1028/s · video_in=true&resolution=480p $0.4304/s · video_in=false&resolution=720p $0.2312/s · video_in=true&resolution=720p $0.9676/s

### replicate · ref → `bytedance/seedance-2.5`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | integer |
| `image` | 媒体输入 | string |
| `duration` | 时长 | integer<br>默认 5 |
| `watermark` | 端点参数 | boolean<br>默认 false |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "4:3" / "1:1" / "3:4" / "9:16" / "21:9" / "adaptive"<br>默认 "16:9" |
| `output_format` | 端点参数 | string<br>enum: "mp4" / "mov"<br>默认 "mp4" |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `last_frame_image` | 媒体输入 | string |

**输入槽位**：`prompt`→`prompt` · `refImages`→`reference_images`(数组) · `video`→`reference_videos`(数组) · `audio`→`reference_audios`(数组)

**价格**：video_in=false&resolution=480p $0.1028/s · video_in=true&resolution=480p $0.4304/s · video_in=false&resolution=720p $0.2312/s · video_in=true&resolution=720p $0.9676/s

### replicate · edit → `bytedance/seedance-2.5`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | integer |
| `image` | 媒体输入 | string |
| `duration` | 时长 | integer<br>默认 5 |
| `watermark` | 端点参数 | boolean<br>默认 false |
| `resolution` | 分辨率 | string<br>enum: "480p" / "720p"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "4:3" / "1:1" / "3:4" / "9:16" / "21:9" / "adaptive"<br>默认 "16:9" |
| `output_format` | 端点参数 | string<br>enum: "mp4" / "mov"<br>默认 "mp4" |
| `generate_audio` | 音频 | boolean<br>默认 true |
| `last_frame_image` | 媒体输入 | string |
| `reference_audios` | 音频 | array<br>默认 [] |
| `reference_images` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt` · `video`→`reference_videos`(数组)

**约束**：{"aspect_ratio":"adaptive","duration":-1}

**价格**：video_in=false&resolution=480p $0.1028/s · video_in=true&resolution=480p $0.4304/s · video_in=false&resolution=720p $0.2312/s · video_in=true&resolution=720p $0.9676/s

## h3 — MiniMax Hailuo H3

**适用**：H3 基础档：唯一支持 2K/4K 输出的 H3 档；t2v/i2v 均可
**默认时长**：6s

### fal · t2v → `minimax/h3/text-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | anyOf |
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "2K" / "4K"<br>默认 "2K" |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `aspect_ratio` | 画幅 | string<br>enum: "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "16:9" |
| `duration` | 时长 | integer<br>默认 5 |
| `prompt_expansion_mode` | 端点参数 | anyOf<br>默认 "balanced" |
| `target_audio_url` | 音频 | anyOf |
| `sync_mode` | 端点参数 | boolean<br>默认 false |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=480p $0.05/s · resolution=768p $0.06/s · resolution=2k $0.13/s · resolution=4k $0.16/s

### fal · i2v → `minimax/h3/image-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | anyOf |
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "2K" / "4K"<br>默认 "2K" |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `duration` | 时长 | integer<br>默认 5 |
| `target_audio_url` | 音频 | anyOf |
| `sync_mode` | 端点参数 | boolean<br>默认 false |
| `prompt_expansion_mode` | 端点参数 | anyOf<br>默认 "balanced" |

**输入槽位**：`prompt`→`prompt` · `images`→`image_url` · `last`→`end_image_url`

**价格**：resolution=480p $0.05/s · resolution=768p $0.06/s · resolution=2k $0.13/s · resolution=4k $0.16/s

### fal · ref → `minimax/h3/reference-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `seed` | 种子 | anyOf |
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "2K" / "4K"<br>默认 "2K" |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `aspect_ratio` | 画幅 | string<br>enum: "adaptive" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "adaptive" |
| `duration` | 时长 | integer<br>默认 5 |
| `target_audio_url` | 音频 | anyOf |
| `sync_mode` | 端点参数 | boolean<br>默认 false |
| `prompt_expansion_mode` | 端点参数 | anyOf<br>默认 "balanced" |

**输入槽位**：`prompt`→`prompt` · `video`→`reference_video_urls`(数组) · `audio`→`reference_audio_urls`(数组) · `refImages`→`reference_image_urls`(数组)

**价格**：resolution=480p $0.05/s · resolution=768p $0.06/s · resolution=2k $0.13/s · resolution=4k $0.16/s

### replicate · t2v → `minimax/h3`

| 参数 | 语义 | 规格 |
|---|---|---|
| `ratio` | 画幅 | string<br>enum: "adaptive" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "16:9" |
| `duration` | 时长 | integer<br>enum: 4 / 5 / 6 / 7 / 8 / 9 / 10 / 11 / 12 / 13 / 14 / 15<br>默认 5 |
| `resolution` | 分辨率 | string<br>enum: "768P" / "2K"<br>默认 "2K" |
| `last_frame_image` | 媒体输入 | string |
| `first_frame_image` | 媒体输入 | string |
| `reference_audio_urls` | 音频 | array<br>默认 [] |
| `reference_image_urls` | 媒体输入 | array<br>默认 [] |
| `reference_video_urls` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=768P $0.08/s · resolution=2K $0.13/s

### replicate · i2v → `minimax/h3`

| 参数 | 语义 | 规格 |
|---|---|---|
| `ratio` | 画幅 | string<br>enum: "adaptive" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "16:9" |
| `duration` | 时长 | integer<br>enum: 4 / 5 / 6 / 7 / 8 / 9 / 10 / 11 / 12 / 13 / 14 / 15<br>默认 5 |
| `resolution` | 分辨率 | string<br>enum: "768P" / "2K"<br>默认 "2K" |
| `last_frame_image` | 媒体输入 | string |
| `reference_audio_urls` | 音频 | array<br>默认 [] |
| `reference_image_urls` | 媒体输入 | array<br>默认 [] |
| `reference_video_urls` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt` · `images`→`first_frame_image`

**价格**：resolution=768P $0.08/s · resolution=2K $0.13/s

### replicate · flf → `minimax/h3`

| 参数 | 语义 | 规格 |
|---|---|---|
| `ratio` | 画幅 | string<br>enum: "adaptive" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "16:9" |
| `duration` | 时长 | integer<br>enum: 4 / 5 / 6 / 7 / 8 / 9 / 10 / 11 / 12 / 13 / 14 / 15<br>默认 5 |
| `resolution` | 分辨率 | string<br>enum: "768P" / "2K"<br>默认 "2K" |
| `reference_audio_urls` | 音频 | array<br>默认 [] |
| `reference_image_urls` | 媒体输入 | array<br>默认 [] |
| `reference_video_urls` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt` · `images`→`first_frame_image` · `last`→`last_frame_image`

**价格**：resolution=768P $0.08/s · resolution=2K $0.13/s

### replicate · ref → `minimax/h3`

| 参数 | 语义 | 规格 |
|---|---|---|
| `ratio` | 画幅 | string<br>enum: "adaptive" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "16:9" |
| `duration` | 时长 | integer<br>enum: 4 / 5 / 6 / 7 / 8 / 9 / 10 / 11 / 12 / 13 / 14 / 15<br>默认 5 |
| `resolution` | 分辨率 | string<br>enum: "768P" / "2K"<br>默认 "2K" |
| `last_frame_image` | 媒体输入 | string |
| `first_frame_image` | 媒体输入 | string |

**输入槽位**：`prompt`→`prompt` · `refImages`→`reference_image_urls`(数组) · `video`→`reference_video_urls`(数组) · `audio`→`reference_audio_urls`(数组)

**价格**：resolution=768P $0.08/s · resolution=2K $0.13/s

## h3-max — MiniMax Hailuo H3 Max

**适用**：H3 全能档：自带编辑全家桶（extend/relight/recast/insert/3d-to-video/camera-controls/director/lip-sync，advanced-json 可试）；最高 1080p
**默认时长**：6s

### fal · t2v → `minimax/h3-max/text-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `target_audio_url` | 音频 | anyOf |
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "1080P"<br>默认 "768P" |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `duration` | 时长 | number<br>默认 5 |
| `prompt_expansion_mode` | 端点参数 | string<br>默认 "balanced"<br>**必填** |
| `aspect_ratio` | 画幅 | string<br>enum: "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "16:9" |
| `sync_mode` | 端点参数 | boolean<br>默认 false |
| `seed` | 种子 | anyOf |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=480p $0.05/s · resolution=768p $0.08/s · resolution=1080p $0.16/s · resolution=2k $0.32/s

### fal · i2v → `minimax/h3-max/image-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `target_audio_url` | 音频 | anyOf |
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "1080P"<br>默认 "768P" |
| `duration` | 时长 | number<br>默认 5 |
| `prompt_expansion_mode` | 端点参数 | string<br>默认 "balanced"<br>**必填** |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `sync_mode` | 端点参数 | boolean<br>默认 false |
| `seed` | 种子 | anyOf |

**输入槽位**：`prompt`→`prompt` · `images`→`image_url` · `last`→`end_image_url`

**价格**：resolution=480p $0.05/s · resolution=768p $0.08/s · resolution=1080p $0.16/s · resolution=2k $0.32/s

### fal · ref → `minimax/h3-max/reference-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "1080P"<br>默认 "768P" |
| `reference_conditions` | 媒体输入 | array |
| `middle_frame_time` | 媒体输入 | anyOf |
| `prompt_expansion_mode` | 端点参数 | string<br>默认 "balanced"<br>**必填** |
| `seed` | 种子 | anyOf |
| `middle_image_url` | 媒体输入 | anyOf |
| `target_audio_url` | 音频 | anyOf |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `duration` | 时长 | number<br>默认 5 |
| `aspect_ratio` | 画幅 | string<br>enum: "adaptive" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "adaptive" |
| `sync_mode` | 端点参数 | boolean<br>默认 false |

**输入槽位**：`prompt`→`prompt` · `images`→`image_url` · `last`→`end_image_url` · `video`→`reference_video_urls`(数组) · `audio`→`reference_audio_urls`(数组) · `refImages`→`reference_image_urls`(数组)

**价格**：resolution=480p $0.05/s · resolution=768p $0.08/s · resolution=1080p $0.16/s · resolution=2k $0.32/s

### fal · extend → `minimax/h3-max/extend-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `enable_prompt_expansion` | 端点参数 | boolean<br>默认 true |
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "1080P" / "2K"<br>默认 "768P" |
| `output` | 端点参数 | string<br>enum: "extended" / "continuation"<br>默认 "extended" |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `duration` | 时长 | number<br>默认 5 |
| `aspect_ratio` | 画幅 | string<br>enum: "auto" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "auto" |
| `seed` | 种子 | anyOf |

**输入槽位**：`prompt`→`prompt` · `video`→`video_url` · `audio`→`reference_audio_urls`(数组)

**价格**：resolution=480p $0.05/s · resolution=768p $0.08/s · resolution=1080p $0.16/s · resolution=2k $0.32/s

### fal · relight → `minimax/h3-max/relight`

| 参数 | 语义 | 规格 |
|---|---|---|
| `reference_image_url` | 媒体输入 | string<br>**必填** |
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "1080P" / "2K"<br>默认 "768P" |
| `aspect_ratio` | 画幅 | string<br>enum: "adaptive" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "16:9" |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `sync_mode` | 端点参数 | boolean<br>默认 false |
| `seed` | 种子 | anyOf |

**输入槽位**：`video`→`video_url`

**价格**：resolution=480p $0.05/s · resolution=768p $0.08/s · resolution=1080p $0.16/s · resolution=2k $0.32/s

### fal · recast → `minimax/h3-max/recast`

| 参数 | 语义 | 规格 |
|---|---|---|
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `seed` | 种子 | anyOf |
| `resolution` | 分辨率 | string<br>enum: "768P" / "1080P"<br>默认 "1080P" |
| `enhance_realism` | 端点参数 | boolean<br>默认 false |

**输入槽位**：`prompt`→`prompt` · `video`→`video_url` · `refImages`→`reference_image_urls`(数组)

**价格**：resolution=480p $0.05/s · resolution=768p $0.08/s · resolution=1080p $0.16/s · resolution=2k $0.32/s

### fal · insert → `minimax/h3-max/insert-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `enable_prompt_expansion` | 端点参数 | boolean<br>默认 true |
| `start_time` | 端点参数 | number<br>**必填** |
| `resume_time` | 端点参数 | number<br>**必填** |
| `resolution` | 分辨率 | string<br>enum: "480p" / "768p"<br>默认 "768p" |
| `duration` | 时长 | number<br>默认 5 |
| `reference_video_urls` | 媒体输入 | array |
| `color_match` | 端点参数 | boolean<br>默认 true |
| `seed` | 种子 | anyOf |

**输入槽位**：`prompt`→`prompt` · `video`→`video_url` · `refImages`→`reference_image_urls`(数组)

**价格**：resolution=480p $0.05/s · resolution=768p $0.08/s · resolution=1080p $0.16/s · resolution=2k $0.32/s

### fal · 3d → `minimax/h3-max/3d-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "1080P"<br>默认 "768P" |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `max_generated_reference_images` | 媒体输入 | integer<br>默认 2 |

**输入槽位**：`prompt`→`prompt` · `video`→`video_url` · `refImages`→`reference_image_urls`(数组)

**价格**：resolution=480p $0.05/s · resolution=768p $0.08/s · resolution=1080p $0.16/s · resolution=2k $0.32/s

### fal · camera → `minimax/h3-max/camera-controls`

| 参数 | 语义 | 规格 |
|---|---|---|
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "1080P"<br>默认 "480P" |
| `free_camera_preset` | 端点参数 | anyOf |
| `camera_poses_scale` | 端点参数 | number<br>默认 1 |
| `camera_trajectory` | 端点参数 | array |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `duration` | 时长 | number<br>默认 5 |
| `camera_poses` | 端点参数 | anyOf |
| `prompt_expansion_mode` | 端点参数 | string<br>默认 "balanced"<br>**必填** |
| `sync_mode` | 端点参数 | boolean<br>默认 false |
| `seed` | 种子 | anyOf |

**输入槽位**：`prompt`→`prompt` · `images`→`image_url`

**价格**：resolution=480p $0.05/s · resolution=768p $0.08/s · resolution=1080p $0.16/s · resolution=2k $0.32/s

### fal · lipsync → `minimax/h3-max/lip-sync/image-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "1080P" / "2K"<br>默认 "768P" |
| `enable_transcription` | 端点参数 | boolean<br>默认 true |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `seed` | 种子 | anyOf |

**输入槽位**：`images`→`image_url` · `audio`→`audio_url`(数组)

**价格**：resolution=480p $0.05/s · resolution=768p $0.08/s · resolution=1080p $0.16/s · resolution=2k $0.32/s

### replicate — 不可用（Replicate 没有 minimax/h3-max（可用近似：minimax/h3 或 h3-highspeed））

## h3-max-turbo — MiniMax Hailuo H3 Max Turbo

**适用**：【图生视频优先·性价比之王】用户指定 i2v 首选：促销价 $0.015/s@480P 全场最低；实测 13s 出片、输出自带音轨、内置 prompt 扩写
**默认时长**：6s

### fal · t2v → `minimax/h3-max-turbo/text-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `target_audio_url` | 音频 | anyOf |
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "1080P"<br>默认 "768P" |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `duration` | 时长 | number<br>默认 5 |
| `prompt_expansion_mode` | 端点参数 | string<br>默认 "balanced"<br>**必填** |
| `aspect_ratio` | 画幅 | string<br>enum: "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "16:9" |
| `sync_mode` | 端点参数 | boolean<br>默认 false |
| `seed` | 种子 | anyOf |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=480p $0.025/s · resolution=768p $0.04/s · resolution=1080p $0.08/s · resolution=2k $0.16/s

### fal · i2v → `minimax/h3-max-turbo/image-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `target_audio_url` | 音频 | anyOf |
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "1080P"<br>默认 "768P" |
| `duration` | 时长 | number<br>默认 5 |
| `prompt_expansion_mode` | 端点参数 | string<br>默认 "balanced"<br>**必填** |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `sync_mode` | 端点参数 | boolean<br>默认 false |
| `seed` | 种子 | anyOf |

**输入槽位**：`prompt`→`prompt` · `images`→`image_url` · `last`→`end_image_url`

**价格**：resolution=480p $0.025/s · resolution=768p $0.04/s · resolution=1080p $0.08/s · resolution=2k $0.16/s

### fal · extend → `minimax/h3-max-turbo/extend-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `enable_prompt_expansion` | 端点参数 | boolean<br>默认 true |
| `resolution` | 分辨率 | string<br>enum: "480P" / "768P" / "1080P" / "2K"<br>默认 "768P" |
| `output` | 端点参数 | string<br>enum: "extended" / "continuation"<br>默认 "extended" |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `duration` | 时长 | number<br>默认 5 |
| `aspect_ratio` | 画幅 | string<br>enum: "auto" / "21:9" / "16:9" / "4:3" / "1:1" / "3:4" / "9:16"<br>默认 "auto" |
| `seed` | 种子 | anyOf |

**输入槽位**：`prompt`→`prompt` · `video`→`video_url` · `audio`→`reference_audio_urls`(数组)

**价格**：resolution=480p $0.025/s · resolution=768p $0.04/s · resolution=1080p $0.08/s · resolution=2k $0.16/s

### replicate — 不可用（Replicate 无同名模型；最近似 minimax/h3-highspeed（无 resolution/seed/extend））

## omni-flash — Google Gemini Omni Flash

**适用**：omni 多模态直出（画面+音频一体）；无 resolution 字段（token 计费自动档）；优先用 v1.1（计费更透明）
**默认时长**：5s

### fal · t2v → `google/gemini-omni-flash`

| 参数 | 语义 | 规格 |
|---|---|---|
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "9:16"<br>默认 "16:9" |
| `enable_safety_checker` | 端点参数 | boolean<br>默认 true |
| `duration` | 时长 | integer<br>默认 8 |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=720p $0.125/s

### fal · i2v → `google/gemini-omni-flash/image-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "9:16"<br>默认 "16:9" |
| `duration` | 时长 | integer<br>默认 8 |

**输入槽位**：`prompt`→`prompt` · `images`→`image_url`

**价格**：resolution=720p $0.125/s

### fal · edit → `google/gemini-omni-flash/edit`

| 参数 | 语义 | 规格 |
|---|---|---|

**输入槽位**：`prompt`→`prompt` · `video`→`video_url`

**价格**：resolution=720p $0.125/s

### fal · ref → `google/gemini-omni-flash/reference-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "9:16"<br>默认 "16:9" |
| `duration` | 时长 | integer<br>默认 8 |

**输入槽位**：`prompt`→`prompt` · `refImages`→`image_urls`(数组)

**价格**：resolution=720p $0.125/s

### replicate — 不可用（Replicate 无 omni v1；用 google/gemini-omni-1.1（=omni-flash-11））

## omni-flash-11 — Google Gemini Omni Flash 1.1

**适用**：omni 新版：按秒按分辨率透明计费，360p 低至 $0.03/s，自带音频；带 edit/reference 端点
**默认时长**：5s

### fal · t2v → `google/gemini-omni-flash/v1.1/text-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `duration` | 时长 | integer<br>默认 8 |
| `resolution` | 分辨率 | string<br>enum: "360p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "9:16"<br>默认 "16:9" |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=360p $0.03/s · resolution=720p $0.1/s · resolution=1080p $0.15/s · resolution=4k $0.3/s

### fal · i2v → `google/gemini-omni-flash/v1.1/image-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `duration` | 时长 | integer<br>默认 8 |
| `resolution` | 分辨率 | string<br>enum: "360p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "9:16"<br>默认 "16:9" |

**输入槽位**：`prompt`→`prompt` · `images`→`image_url` · `last`→`end_image_url`

**价格**：resolution=360p $0.03/s · resolution=720p $0.1/s · resolution=1080p $0.15/s · resolution=4k $0.3/s

### fal · edit → `google/gemini-omni-flash/v1.1/edit`

| 参数 | 语义 | 规格 |
|---|---|---|
| `resolution` | 分辨率 | string<br>enum: "360p" / "720p" / "1080p" / "4k"<br>默认 "720p" |

**输入槽位**：`prompt`→`prompt` · `video`→`video_url`

**价格**：resolution=360p $0.03/s · resolution=720p $0.1/s · resolution=1080p $0.15/s · resolution=4k $0.3/s

### fal · ref → `google/gemini-omni-flash/v1.1/reference-to-video`

| 参数 | 语义 | 规格 |
|---|---|---|
| `duration` | 时长 | integer<br>默认 8 |
| `resolution` | 分辨率 | string<br>enum: "360p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "9:16"<br>默认 "16:9" |

**输入槽位**：`prompt`→`prompt` · `video`→`reference_video_urls`(数组) · `refImages`→`image_urls`(数组)

**价格**：resolution=360p $0.03/s · resolution=720p $0.1/s · resolution=1080p $0.15/s · resolution=4k $0.3/s

### replicate · t2v → `google/gemini-omni-1.1`

| 参数 | 语义 | 规格 |
|---|---|---|
| `image` | 媒体输入 | string |
| `video` | 媒体输入 | string |
| `last_frame` | 媒体输入 | string |
| `resolution` | 分辨率 | string<br>enum: "360p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "9:16"<br>默认 "16:9" |
| `reference_images` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt`

**价格**：resolution=360p $0.05/s · resolution=720p $0.15/s · resolution=1080p $0.23/s · resolution=4k $0.45/s

### replicate · i2v → `google/gemini-omni-1.1`

| 参数 | 语义 | 规格 |
|---|---|---|
| `video` | 媒体输入 | string |
| `last_frame` | 媒体输入 | string |
| `resolution` | 分辨率 | string<br>enum: "360p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "9:16"<br>默认 "16:9" |
| `reference_images` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt` · `images`→`image`

**价格**：resolution=360p $0.05/s · resolution=720p $0.15/s · resolution=1080p $0.23/s · resolution=4k $0.45/s

### replicate · flf → `google/gemini-omni-1.1`

| 参数 | 语义 | 规格 |
|---|---|---|
| `video` | 媒体输入 | string |
| `resolution` | 分辨率 | string<br>enum: "360p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "9:16"<br>默认 "16:9" |
| `reference_images` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt` · `images`→`image` · `last`→`last_frame`

**价格**：resolution=360p $0.05/s · resolution=720p $0.15/s · resolution=1080p $0.23/s · resolution=4k $0.45/s

### replicate · ref → `google/gemini-omni-1.1`

| 参数 | 语义 | 规格 |
|---|---|---|
| `image` | 媒体输入 | string |
| `video` | 媒体输入 | string |
| `last_frame` | 媒体输入 | string |
| `resolution` | 分辨率 | string<br>enum: "360p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "9:16"<br>默认 "16:9" |

**输入槽位**：`prompt`→`prompt` · `refImages`→`reference_images`(数组)

**价格**：resolution=360p $0.05/s · resolution=720p $0.15/s · resolution=1080p $0.23/s · resolution=4k $0.45/s

### replicate · edit → `google/gemini-omni-1.1`

| 参数 | 语义 | 规格 |
|---|---|---|
| `image` | 媒体输入 | string |
| `last_frame` | 媒体输入 | string |
| `resolution` | 分辨率 | string<br>enum: "360p" / "720p" / "1080p" / "4k"<br>默认 "720p" |
| `aspect_ratio` | 画幅 | string<br>enum: "16:9" / "9:16"<br>默认 "16:9" |
| `reference_images` | 媒体输入 | array<br>默认 [] |

**输入槽位**：`prompt`→`prompt` · `video`→`video`

**价格**：resolution=360p $0.05/s · resolution=720p $0.15/s · resolution=1080p $0.23/s · resolution=4k $0.45/s

