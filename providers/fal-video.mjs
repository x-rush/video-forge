#!/usr/bin/env node
/**
 * fal.ai 视频通道 — 传输实现见 lib/forge-core.mjs（createFal）
 * 契约：generate({endpoint, params,...}) / resume({request_id, endpoint,...}) / cancel({request_id, endpoint, apiKey})
 * 返回 { task_id, video_url, videos, raw }；错误带 phase/status/retryable。
 */
import { createFal } from '../lib/forge-core.mjs';

const transport = createFal();

export async function generate({ endpoint, params, apiKey, onLog = () => {}, timeoutMs = 900_000 }) {
  const r = await transport.generate({ endpoint, body: params, apiKey, onLog, timeoutMs });
  return { task_id: r.task_id, video_url: r.urls[0], videos: r.urls, actual_cost_usd: r.actual_cost_usd ?? null, raw: r.raw };
}

export async function resume({ request_id, endpoint, apiKey, onLog = () => {}, timeoutMs = 900_000 }) {
  const r = await transport.resume({ request_id, endpoint, apiKey, onLog, timeoutMs });
  return { task_id: r.task_id, video_url: r.urls[0], videos: r.urls, actual_cost_usd: r.actual_cost_usd ?? null, raw: r.raw };
}

export const cancel = transport.cancel;
export const authHint = () => '设置环境变量 FAL_KEY（https://fal.ai/dashboard/keys）';
