#!/usr/bin/env node
/**
 * video-forge 生成入口 v2 — 单命令出片：提交 → 轮询 → 下载 → 校验 → 记账
 * 多通道：fal 默认优先，Replicate 一等通道（5/8 模型可用，1 个近似，2 个 fal 独占）
 * registry v2 驱动：操作(ops) × 参数规格(params) × 价格(price)；加模型/参数=改 models.json
 *
 * 用法：
 *   node gen-video.mjs --model wan30 --prompt "雨夜霓虹街头，慢镜头" --resolution 480p --duration 5
 *   node gen-video.mjs --model h3-max-turbo --image 首帧.png --prompt "镜头缓缓推进"
 *   node gen-video.mjs --model h3-max-turbo --image 首帧.png --last-image 尾帧.png --prompt "…"
 *   node gen-video.mjs --model wan30 --video-input clip.mp4 --prompt "改成赛博朋克色调"   # edit/reference 操作
 *   node gen-video.mjs --model wan30 --op relight?   # 扩展端点用 --op extend/relight/recast/insert/3d/camera/lipsync
 *   node gen-video.mjs --model seedance25 --provider replicate --prompt "…" --duration 5
 *   node gen-video.mjs --list                # 机器可读目录（模型×通道×操作×参数×价格）
 *   node gen-video.mjs --dry-run             # 只校验+估价（不需要 key）
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, extname } from 'node:path';
import { homedir } from 'node:os';
import { probeFalAuth, probeReplicateAuth } from '../lib/forge-core.mjs';
import { execFileSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL = dirname(HERE);
const REG = JSON.parse(readFileSync(join(SKILL, 'models.json'), 'utf8'));
const BUDGET = join(HERE, 'budget.json');
const LOG = join(HERE, 'gen-log.jsonl');
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4' };

const die = (msg, code = 2) => { console.error(`❌ ${msg}`); process.exit(code); };
const usageDie = (msg) => die(msg, 1);
const ok = (m) => console.log(m);
const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const hasFlag = (n) => process.argv.includes('--' + n);
function parseVal(v) { if (v === 'true') return true; if (v === 'false') return false; if (/^-?\d+$/.test(v)) return Number(v); if (/^-?\d+\.\d+$/.test(v)) return Number(v); return v; }

// ---------------- 参数解析 ----------------
function parseArgs() {
  const a = { model: null, prompt: null, images: [], last: null, videos: [], audios: [], op: null, provider: null,
    params: {}, out: null, n: 1, dryRun: false, list: false, report: false, check: false, resume: null, fallback: true,
    allowUnknown: false, upload: false, force: false, timeout: 900000, resolution: null, aspect: null, duration: null, seed: null,
    noAudio: false, advanced: null, given: new Set() };
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i]; const next = () => argv[++i] ?? usageDie(`${k} 缺少值`);
    if (k === '--model') a.model = next();
    else if (k === '--prompt') a.prompt = next();
    else if (k === '--image') { a.images.push(next()); a.given.add('image'); }
    else if (k === '--last-image') { a.last = next(); a.given.add('last'); }
    else if (k === '--video-input' || k === '--video') { a.videos.push(next()); a.given.add('video'); }
    else if (k === '--audio') { a.audios.push(next()); a.given.add('audio'); }
    else if (k === '--op' || k === '--use') { a.op = next(); a.given.add('op'); }
    else if (k === '--provider') { a.provider = next(); a.given.add('provider'); }
    else if (k === '--param') { const kv = next(); const j = kv.indexOf('='); if (j < 0) usageDie(`--param 需要 k=v`); a.params[kv.slice(0, j)] = parseVal(kv.slice(j + 1)); }
    else if (k === '--advanced-json') a.advanced = next();
    else if (k === '--out') a.out = next();
    else if (k === '--resolution') { a.resolution = next(); a.given.add('resolution'); }
    else if (k === '--aspect') { a.aspect = next(); a.given.add('aspect'); }
    else if (k === '--duration') { a.duration = Number(next()); a.given.add('duration'); }
    else if (k === '--seed') { a.seed = Number(next()); a.given.add('seed'); }
    else if (k === '--no-audio') a.noAudio = true;
    else if (k === '--dry-run') a.dryRun = true;
    else if (k === '--list' || k === '--intent') a.list = true;
    else if (k === '--report') a.report = true;
    else if (k === '--check') a.check = true;
    else if (k === '--resume') a.resume = next();
    else if (k === '--cancel') a.cancel = next();
    else if (k === '--no-fallback') a.fallback = false;
    else if (k === '--allow-unknown') a.allowUnknown = true;
    else if (k === '--upload') a.upload = true;
    else if (k === '--force') a.force = true;
    else if (k === '--timeout') a.timeout = Number(next());
    else if (k === '--help' || k === '-h') a.help = true;
    else usageDie(`未知参数 ${k}（--help 查看用法）`);
  }
  return a;
}

// ---------------- registry 访问 ----------------
const MODELS = REG.video_models;
function modelOf(alias) { const m = MODELS[alias]; if (!m) usageDie(`未知模型 "${alias}"，可选：${Object.keys(MODELS).join(', ')}`); return m; }
function channelsOf(m) { return Object.keys(m.channels).filter((c) => m.channels[c].ops); }
function opsOf(m, ch) { return Object.keys(m.channels[ch]?.ops ?? {}); }
function planOp(a, m) {
  let op = a.op;
  if (!op) {
    if (a.videos.length) op = opsOf(m, 'fal').includes('edit') ? 'edit' : ['ref'].find((x) => opsOf(m, 'fal').includes(x) || opsOf(m, 'replicate').includes(x)) ?? 'edit';
    else if (a.images.length || a.last) {
      if (a.last && a.provider && opsOf(m, a.provider).includes('flf')) op = 'flf';
      else if (opsOf(m, 'fal').includes('i2v')) op = 'i2v';
      else op = 'flf';
    }
    else op = 't2v';
  }
  return op;
}
function candidatesFor(a, m, op) {
  const chans = channelsOf(m);
  if (a.provider) {
    if (!m.channels[a.provider]?.ops?.[op]) usageDie(`模型 ${a.model} 的 ${a.provider} 通道没有操作 "${op}"（可用：${opsOf(m, a.provider).join(', ') || '无'}）`);
    return [a.provider];
  }
  const preferred = m.pick?.default ?? REG.default_provider;
  const primary = chans.includes(preferred) && m.channels[preferred].ops[op] ? preferred : chans.find((c) => m.channels[c].ops[op]);
  if (!primary) usageDie(`模型 ${a.model} 没有任何通道支持操作 "${op}"（各通道操作：${chans.map((c) => `${c}: ${opsOf(m, c).join('/')}`).join('；')}）`);
  const out = [primary];
  if (a.fallback) for (const c of chans) if (c !== primary && m.channels[c].ops[op]) out.push(c);
  return out;
}

// ---------------- 校验工具 ----------------
function suggest(key, keys) {
  let best = null, bd = Infinity;
  for (const k of keys) { const d = lev(key, k); if (d < bd) { bd = d; best = k; } }
  return bd <= Math.max(2, Math.floor(key.length / 3)) ? best : null;
}
function lev(a, b) { const m = a.length, n = b.length; const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) dp[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = Math.min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1] + (a[i-1]===b[j-1]?0:1)); return dp[m][n]; }
function typeOk(sp, v) { if (!sp.type) return true; if (sp.type === 'integer') return Number.isInteger(Number(v)) && String(v).trim() !== ''; if (sp.type === 'number') return Number.isFinite(Number(v)); if (sp.type === 'boolean') return typeof v === 'boolean'; return true; }
function enumHit(sp, v) { if (!sp.enum) return v; const hit = sp.enum.find((e) => String(e).toLowerCase() === String(v).toLowerCase()); return hit === undefined ? null : hit; }

// ---------------- 构建计划 ----------------
function fileEntry(p, kinds) {
  const mime = MIME[extname(resolve(p)).toLowerCase()];
  if (!mime || !kinds.some((k) => mime.startsWith(k))) usageDie(`不支持的输入文件 ${p}（需要 ${kinds.join('/')}）`);
  const buf = readFileSync(resolve(p));
  return { uri: `data:${mime};base64,${buf.toString('base64')}`, path: resolve(p), mime, size: buf.length };
}
async function maybeUpload(entry, channel, a) {
  if (!entry || channel !== 'replicate' || !a.upload) return entry;
  if (a.dryRun) { console.error(`ℹ️ dry-run 跳过上传（${entry.path} ${(entry.size / 1024).toFixed(0)}KB）`); return entry; }
  if (entry.size <= 1_000_000) return entry;
  const key = resolveKey('replicate');
  if (!key) { console.error('⚠️ --upload 需要 REPLICATE_API_TOKEN，已回退 data URI'); return entry; }
  const { uploadFile } = await loadProvider('replicate');
  const url = await uploadFile({ path: entry.path, mime: entry.mime, apiKey: key });
  if (!url) { console.error(`⚠️ 上传失败，已回退 data URI：${entry.path}`); return entry; }
  return { ...entry, uri: url };
}
async function buildPlan({ a, model, channel, op }) {
  const chCfg = model.channels[channel];
  const opCfg = chCfg.ops[op];
  if (!opCfg) usageDie(`通道 ${channel} 无操作 ${op}`);
  const spec = opCfg.params ?? {};
  const label = `${channel}:${op} (${opCfg.path ?? opCfg.slug})`;
  const body = {};
  const inputs = opCfg.inputs ?? {};

  // 输入：prompt
  if (inputs.prompt) {
    if (!a.prompt && !a.resume) usageDie('缺少 --prompt');
    body[inputs.prompt.field] = a.prompt;
  } else if (a.prompt && 'prompt' in spec) body.prompt = a.prompt;

  if (channel === 'fal' && a.upload) console.error('ℹ️ --upload 仅用于 Replicate 通道；fal 忽略该旗标');
  // 输入：首帧 / 尾帧 / 视频 / 音频 / 参考图（Replicate 支持 --upload 走 Files API）
  const ent = async (p, kinds) => maybeUpload(fileEntry(p, kinds), channel, a);
  if (inputs.images && a.images.length) {
    if (inputs.images.list) body[inputs.images.field] = (await Promise.all(a.images.map((p) => ent(p, ['image/'])))).map((x) => x.uri);
    else body[inputs.images.field] = (await ent(a.images[0], ['image/'])).uri;
  }
  if (a.last) {
    if (!inputs.last) usageDie(`操作 ${op} 不接受 --last-image；该模型可选操作：${opsOf(model, channel).join(', ')}（尾帧请用 --op flf）`);
    body[inputs.last.field] = (await ent(a.last, ['image/'])).uri;
  }
  if (inputs.video && a.videos.length) {
    if (inputs.video.list) body[inputs.video.field] = (await Promise.all(a.videos.map((p) => ent(p, ['video/'])))).map((x) => x.uri);
    else body[inputs.video.field] = (await ent(a.videos[0], ['video/'])).uri;
  }
  if (inputs.audio && a.audios.length) {
    if (inputs.audio.list) body[inputs.audio.field] = (await Promise.all(a.audios.map((p) => ent(p, ['audio/'])))).map((x) => x.uri);
    else body[inputs.audio.field] = (await ent(a.audios[0], ['audio/'])).uri;
  }
  if (inputs.refImages && a.images.length && !inputs.images) body[inputs.refImages.field] = (await Promise.all(a.images.map((p) => ent(p, ['image/'])))).map((x) => x.uri);
  // 槽位必填
  for (const [slot, def] of Object.entries(inputs)) {
    if (!def?.required) continue;
    const provided = slot === 'images' ? a.images.length : slot === 'last' ? !!a.last : slot === 'video' ? a.videos.length : slot === 'audio' ? a.audios.length : slot === 'refImages' ? a.images.length : true;
    if (!provided) usageDie(`操作 ${op} 需要输入 ${slot}（${def.field}）`);
  }

  // 参数
  const p = { ...a.params };
  const has = (k) => k in spec;
  const setCanonical = (key, value, flagName) => {
    if (!has(key)) return false;
    const hit = enumHit(spec[key], value);
    if (hit === null) die(`参数 ${key}=${JSON.stringify(value)} 不在 ${label} 的枚举 ${JSON.stringify(spec[key].enum)} 内（--${flagName}）`);
    p[key] = hit; return true;
  };
  // 分辨率：未给时取最便宜（注册表枚举第一档），并显式下发避免 worker 默认高档
  if (a.resolution) { if (!has('resolution')) usageDie(`该端点无 resolution 参数（可用：${Object.keys(spec).join(', ')})`); p.resolution = enumHit(spec.resolution, a.resolution) ?? die(`--resolution ${a.resolution} 不在 ${JSON.stringify(spec.resolution.enum)} 内`); }
  else if (Array.isArray(spec.resolution?.enum)) p.resolution = spec.resolution.enum[0];
  // 画幅
  if (a.aspect) {
    const key = has('aspect_ratio') ? 'aspect_ratio' : has('ratio') ? 'ratio' : null;
    if (!key) usageDie('该端点无画幅参数');
    setCanonical(key, a.aspect, 'aspect');
  } else if (Array.isArray(spec.aspect_ratio?.enum) && spec.aspect_ratio.enum.includes('16:9')) p.aspect_ratio = '16:9';
  else if (Array.isArray(spec.ratio?.enum) && spec.ratio.enum.includes('16:9')) p.ratio = '16:9';
  // 时长：按通道形态转换
  const durSpec = spec.duration;
  if (a.duration != null) {
    if (!durSpec) usageDie('该端点无 duration 参数');
    p.duration = coerceDuration(durSpec, a.duration, label);
  } else if (durSpec) {
    const d = opCfg.constraints?.duration ?? model.default_duration ?? 5;
    p.duration = coerceDuration(durSpec, d, label);
  }
  // 种子
  if (a.seed != null) { if (!has('seed')) usageDie('该端点无 seed 参数'); p.seed = a.seed; }
  // 音频
  if (a.noAudio) {
    if (has('generate_audio')) p.generate_audio = false;
    else if (has('audio')) p.audio = false;
    else usageDie(`该端点无音频开关（可用：${Object.keys(spec).join(', ')})`);
  }
  // 约束（如 Replicate seedance25 编辑必须 aspect adaptive / duration -1）
  for (const [k, v] of Object.entries(opCfg.constraints ?? {})) {
    if (k === 'duration') { if (a.given.has('duration') && a.duration !== v) console.error(`⚠️ 该操作要求 duration=${v}（已按约束下发）`); p.duration = coerceDuration(durSpec, v, label); }
    else if (k === 'aspect_ratio') p.aspect_ratio = v;
  }
  // 通道级时长约束（实测约束，如 Replicate wan-3 duration ≥ 2）
  if (p.duration != null && !Array.isArray(spec.duration?.enum)) {
    const num = Number(p.duration);
    if (Number.isFinite(num)) {
      if (opCfg.constraints?.duration_min != null && num < opCfg.constraints.duration_min) {
        die(`--duration ${num} 低于 ${label} 的下限 ${opCfg.constraints.duration_min}s（该通道实测要求；fal 侧可能允许更短）`);
      }
      if (opCfg.constraints?.duration_max != null && num > opCfg.constraints.duration_max) {
        die(`--duration ${num} 超过 ${label} 的上限 ${opCfg.constraints.duration_max}s`);
      }
    }
  }

  // --advanced-json
  if (a.advanced) Object.assign(p, JSON.parse(readFileSync(resolve(a.advanced), 'utf8')));
  for (const [k, v] of Object.entries(body)) {
    if (typeof v === 'string' && v.startsWith('data:') && v.length > 8 * 1024 * 1024) console.error(`⚠️ 输入 ${k} 的 data URI 约 ${(v.length / 1048576).toFixed(1)}MB——超大文件请改用公网 URL（fal/Replicate 都更稳）`);
  }

  // 校验
  const keys = Object.keys(spec);
  for (const k of Object.keys(p)) {
    if (!has(k)) { if (a.allowUnknown) { console.error(`⚠️ ${k} 不在规格里（已放行）`); continue; } const s = suggest(k, keys); die(`参数 ${k} 不在 ${label} 的参数表里${s ? `（是不是想写 ${s}？）` : ''}\n   可用参数: ${keys.join(', ')}`); }
    if (spec[k].enum && enumHit(spec[k], p[k]) === null) die(`参数 ${k}=${JSON.stringify(p[k])} 不在 ${JSON.stringify(spec[k].enum)} 内（${label}）`);
    if (!typeOk(spec[k], p[k])) die(`参数 ${k} 类型应为 ${spec[k].type}`);
  }
  const missing = keys.filter((k) => spec[k].required && spec[k].default === undefined && !(k in p));
  if (missing.length) die(`缺少必填参数: ${missing.join(', ')}（${label}；用 --param k=v 传）`);
  // 提示 proc 默认：与价格相关，打印时说明
  const est = estimate(chCfg, p, op, model, a.n, { ...body, ...p });
  return { channel, op, opCfg, endpoint: opCfg.path ?? opCfg.slug, official: opCfg.official, version: opCfg.version, body: { ...body, ...p }, params: p, est, label };
}
function coerceDuration(spec, seconds, label) {
  if (!spec) return seconds;
  if (Array.isArray(spec.enum)) {
    const s = String(seconds);
    if (spec.enum.includes(s)) return s;
    if (spec.enum.includes(`${seconds}s`)) return `${seconds}s`;
    if (spec.enum.includes(seconds)) return seconds;
    die(`--duration ${seconds} 不在 ${label} 的时长枚举 ${JSON.stringify(spec.enum)} 内`);
  }
  if (spec.type === 'integer') return Math.round(seconds);
  return seconds; // int/float/无类型
}
function matchVal(c, v) { return String(c).toLowerCase() === String(v ?? '').toLowerCase(); }
function estimate(chCfg, params, op, model, n, fullBody = params) {
  const price = chCfg.price; if (!price) return null;
  const rawDur = Number(params.duration ?? model.default_duration ?? 5);
  const dur = Number.isFinite(rawDur) && rawDur > 0 ? rawDur : Number(model.default_duration ?? 5);
  const videoIn = !!(chCfg.ops[op].inputs?.video && fullBody[chCfg.ops[op].inputs.video.field] !== undefined);
  let usd = null, best = -1;
  for (const tier of price.tiers ?? []) {
    const crit = tier.criteria ?? {}; const ks = Object.keys(crit);
    const eff = (k) => k === 'video_in' ? videoIn : (params[k] ?? chCfg.ops[op].params?.[k]?.default);
    if (ks.every((k) => matchVal(crit[k], eff(k)))) { if (ks.length > best) { usd = tier.usd; best = ks.length; } }
  }
  if (usd == null) usd = Math.min(...(price.tiers ?? []).map((t) => t.usd ?? 0));
  return Math.round(usd * dur * n * 1000) / 1000;
}

// ---------------- 鉴权 / provider ----------------
function keyPaths(channel) {
  const cfg = REG.providers[channel] ?? {};
  const paths = [];
  if (cfg.auth_file) paths.push(join(SKILL, cfg.auth_file));
  paths.push(join(homedir(), '.dsh', 'keys', channel));
  return paths;
}
function resolveKey(channel) {
  const cfg = REG.providers[channel] ?? {};
  const names = Array.isArray(cfg.auth_env) ? cfg.auth_env : [cfg.auth_env].filter(Boolean);
  for (const n of names) if (process.env[n]) return process.env[n];
  for (const f of keyPaths(channel)) if (existsSync(f)) { const t = readFileSync(f, 'utf8').trim().split(/\r?\n/)[0].trim(); if (t) return t; }
  return null;
}
function keySource(channel) {
  const cfg = REG.providers[channel] ?? {};
  const names = Array.isArray(cfg.auth_env) ? cfg.auth_env : [cfg.auth_env].filter(Boolean);
  for (const n of names) if (process.env[n]) return `env:${n}`;
  for (const f of keyPaths(channel)) if (existsSync(f) && readFileSync(f, 'utf8').trim()) return `file:${f}`;
  return 'none';
}
function loadProvider(channel) { const file = { fal: 'fal-video', replicate: 'replicate-video' }[channel] ?? channel; return import(new URL(`../providers/${file}.mjs`, import.meta.url)); }
function authText(channel) { const c = REG.providers[channel] ?? {}; const n = Array.isArray(c.auth_env) ? c.auth_env.join(' / ') : c.auth_env; return n + (c.auth_file ? `（或 ${c.auth_file}）` : ''); }

function findLogById(id) {
  if (!id || !existsSync(LOG)) return null;
  const rows = readFileSync(LOG, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const hits = rows.filter((r) => r.task_id === id);
  if (!hits.length) return null;
  // 优先取原始生成条目（est_usd>0 或没有 resume 备注），避免拿到后来的 resume 副本
  return hits.find((r) => (r.est_usd ?? 0) > 0) ?? hits.find((r) => !String(r.note ?? '').includes('resume')) ?? hits[hits.length - 1];
}

function budgetBlocked(est) {
  if (!est) return null;
  const conf = existsSync(BUDGET) ? JSON.parse(readFileSync(BUDGET, 'utf8')) : null;
  if (!conf?.monthly_usd) return null;
  let spent = 0;
  if (existsSync(LOG)) { const now = new Date(); spent = readFileSync(LOG, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter((e) => e && (e.purpose === 'video' || e.purpose === 'asr') && ((d) => d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth())(new Date(e.ts))).reduce((s, e) => s + (e.est_usd ?? 0), 0); }
  return spent + est > conf.monthly_usd ? { spent, limit: conf.monthly_usd } : null;
}

// ---------------- 下载 / 校验 / 记账 ----------------
function probeVideo(file) { try { const j = JSON.parse(execFileSync('ffprobe', ['-v','error','-print_format','json','-show_format','-show_streams', file], { encoding: 'utf8' })); return { duration_s: Number(j.format?.duration) || undefined, width: j.streams?.find((s) => s.codec_type === 'video')?.width, height: j.streams?.find((s) => s.codec_type === 'video')?.height, has_audio: !!j.streams?.some((s) => s.codec_type === 'audio') }; } catch { return {}; } }

// ---------------- 输出 ----------------
function printPlan(p, a) {
  ok(`📤 ${p.channel}:${p.op} → ${p.endpoint}`);
  ok(`   参数: ${Object.keys(p.body).join(', ')}`);
  if (p.est != null) {
    const pr = p.chCfg?.price ?? {};
    const warn = pr.confidence === 'low' ? ` · ⚠️ 价格待校准（${pr.note ?? ''}）` : '';
    ok(`💳 本发估算 $${p.est.toFixed(3)}（账面口径；实扣以控制台为准）${warn}`);
  }
  if (a.dryRun) ok('🧪 DRY RUN 请求体:\n' + JSON.stringify({ channel: p.channel, op: p.op, endpoint: p.endpoint, params: p.body }, (k, v) => (typeof v === 'string' && v.startsWith('data:') ? v.slice(0, 40) + `…(${v.length}b)` : v), 1));
}
function printHelp() {
  const lines = [];
  for (const [alias, m] of Object.entries(MODELS)) lines.push(`  ${alias.padEnd(15)} ${channelsOf(m).map((c) => `${c}:${opsOf(m, c).join('/')}`).join('  ')}`);
  console.log(`video-forge gen-video v2 — 多通道视频生成

模型（通道:操作）:
${lines.join('\n')}

必选:
  --model <alias>
  --prompt "<文本>"            画面描述（无 prompt 字段的操作除外，如 draft-complete）

输入:
  --image <path>               首帧/参考图（可重复）
  --last-image <path>          尾帧（自动选 flf/i2v）
  --video-input <path>         参考视频（可重复；自动选 edit/ref 操作）
  --audio <path>               参考音频（可重复）

参数（按端点自动路由，不支持会报错并列出可用参数）:
  --resolution <档>  --aspect <比例>  --duration <秒>  --seed N  --no-audio
  --param k=v（可重复；键名用 --list 查）  --advanced-json <文件>
  --op <操作>（默认 t2v/i2v/edit/flf 自动推导；扩展端点用 --op extend/relight/...）

通道:
  --provider fal|replicate（默认 fal；提交阶段失败可 --fallback 切通道）
  --no-fallback
  --upload         Replicate >1MB 媒体输入走 Files API（dry-run 不联网；fal 忽略）
  --cancel <id>    取消任务（fal request_id / replicate prediction_id；ID 可从账本推断）
  --timeout <秒>   轮询超时（默认 900）

其他:
  --dry-run        只组装+校验+估价，不提交、不需要 key
  --list           机器可读目录
  --report         账本报表
  --check          渠道体检（零成本密钥探测，不提交任务）
  --resume <id>    重取任务（fal request_id / replicate prediction_id）
  --force          忽略本地月预算拦截

鉴权: ${Object.entries(REG.providers).filter(([k,v]) => k==='fal'||k==='replicate').map(([k,v]) => `${k} → ${Array.isArray(v.auth_env)?v.auth_env.join('/'):v.auth_env}`).join('；')}`);
}
function printCatalog() {
  const out = Object.fromEntries(Object.entries(MODELS).map(([alias, m]) => [alias, {
    vendor: m.vendor, model: m.model, best_for: m.best_for, default_duration: m.default_duration,
    channels: Object.fromEntries(Object.entries(m.channels).map(([ch, c]) => [ch, c.ops ? {
      priority: c.priority, price: c.price, version: c.version ?? null,
      ops: Object.fromEntries(Object.entries(c.ops).map(([op, oc]) => [op, { endpoint: oc.path ?? oc.slug, official: oc.official ?? null, inputs: oc.inputs, params: oc.params, constraints: oc.constraints }])),
    } : { unavailable: c.unavailable }])),
  }]));
  console.log(JSON.stringify({ generated_from: 'models.json', default_provider: REG.default_provider, howto: 'params[*].enum 是合法值；required 且无 default 的必须用 --param 传。参数名=通道字段名。', models: out }, null, 1));
}

// ---------------- 主流程 ----------------
const a = parseArgs();
if (a.help) { printHelp(); process.exit(0); }
if (a.list) { printCatalog(); process.exit(0); }
if (a.report) { execFileSync(process.execPath, [join(HERE, 'budget.mjs')], { stdio: 'inherit' }); process.exit(0); }
if (a.check) { process.exit(await runCheck(a)); }

async function runCheck(a) {
  const GENERATION = new Set(['fal', 'replicate']);   // 生成通道：缺 key / key 无效 = 失败
  const channels = a.provider ? [a.provider] : Object.keys(REG.providers ?? {});
  console.log('🔍 渠道体检（零成本：只读探测，不提交任何任务）');
  let bad = 0, optionalMissing = 0;
  for (const ch of channels) {
    const cfg = REG.providers?.[ch];
    if (!cfg) { console.log(`  ✗ ${ch}: 未在 models.json providers 注册`); bad++; continue; }
    const key = resolveKey(ch);
    const src = keySource(ch);
    if (!key) {
      if (GENERATION.has(ch)) { bad++; console.log(`  ✗ ${ch}: 未找到密钥（${authText(ch)}；也可放 ~/.dsh/keys/${ch}）`); }
      else { optionalMissing++; console.log(`  - ${ch}: 未配置（可选通道，TTS 相关功能不可用）`); }
      continue;
    }
    if (!GENERATION.has(ch)) { console.log(`  · ${ch}: 已配置（未做网络探测，TTS 通道无只读校验端点）  (${src})`); continue; }
    try {
      const probe = ch === 'fal' ? await probeFalAuth({ apiKey: key }) : await probeReplicateAuth({ apiKey: key });
      if (probe.ok) console.log(`  ✓ ${ch}: ${probe.detail}  (${src})`);
      else { bad++; console.log(`  ✗ ${ch}: ${probe.reason === 'invalid_key' ? '密钥无效' : probe.reason}${probe.detail ? ' — ' + probe.detail : ''}  (${src})`); }
    } catch (e) { bad++; console.log(`  ✗ ${ch}: 探测失败（可能是网络）— ${e.message.slice(0, 120)}  (${src})`); }
  }
  if (bad) console.log(`\n❌ ${bad} 个生成渠道不可用${optionalMissing ? `（另有 ${optionalMissing} 个可选通道未配置）` : ''}`);
  else console.log(`\n✅ 生成渠道全部可用${optionalMissing ? `（${optionalMissing} 个可选 TTS 通道未配置，不影响出片）` : '（可以放心批量生成）'}`);
  return bad ? 2 : 0;
}

async function main() {
  // --resume/--cancel 可凭账本 task_id 反查 model/通道/操作
  if (a.resume || a.cancel) {
    const rec = findLogById(a.resume ?? a.cancel);
    if (rec) {
      if (!a.model && rec.model) a.model = rec.model;
      if (!a.provider && rec.channel) a.provider = rec.channel;
      if (!a.op && rec.op) a.op = rec.op;
    }
  }
  if (!a.model) usageDie('缺少 --model（或提供账本中存在的 task_id 以便 --resume/--cancel 自动推断）');
  const model = modelOf(a.model);
  const op = planOp(a, model);
  const candidates = candidatesFor(a, model, op);
  if (a.cancel) {
    const channel = a.provider ?? candidates[0];
    const chCfg = model.channels[channel];
    if (!chCfg?.ops) usageDie(`模型 ${a.model} 未接入通道 ${channel}`);
    const opKey = (a.op && chCfg.ops[a.op]) ? a.op : Object.keys(chCfg.ops)[0];
    const oc = chCfg.ops[opKey];
    const key = resolveKey(channel);
    if (!key) die(`缺少鉴权：${authText(channel)}`);
    const provider = await loadProvider(channel);
    const res = channel === 'fal'
      ? await provider.cancel({ request_id: a.cancel, endpoint: oc.path, apiKey: key })
      : await provider.cancel(a.cancel, key);
    if (res?.already_completed) ok(`ℹ️ ${a.cancel} 已完成/不可取消（${channel}，HTTP ${res.status}）`);
    else ok(`✅ 已请求取消 ${a.cancel}（${channel}:${opKey}）`);
    return;
  }
  if (a.resume) {
    const channel = a.provider ?? candidates[0];
    const opCfg = model.channels[channel].ops[op];
    const key = resolveKey(channel); if (!key) die(`缺少鉴权：${authText(channel)}`);
    const provider = await loadProvider(channel);
    const result = channel === 'fal'
      ? await provider.resume({ request_id: a.resume, endpoint: opCfg.path, apiKey: key, onLog: (m) => console.log('  ' + m) })
      : await provider.resume({ prediction_id: a.resume, apiKey: key, onLog: (m) => console.log('  ' + m) });
    return finish(result, { channel, op, opCfg, endpoint: opCfg.path ?? opCfg.slug, body: {}, params: {}, est: 0 }, a, Date.now(), channel);
  }

  const primaryPlan = await buildPlan({ a, model, channel: candidates[0], op });
  const blocked = budgetBlocked(primaryPlan.est);
  if (blocked && !a.force) die(`[BLOCKED:BUDGET] ⛔ 本月已花 $${blocked.spent.toFixed(2)} / $${blocked.limit}，这一发估算 $${primaryPlan.est.toFixed(2)} 会超预算——继续须用户明示同意（或 --force）`);
  if (a.dryRun) { printPlan(primaryPlan, a); return; }

  const started = Date.now();
  let plan = primaryPlan, result = null, lastErr = null;
  for (let i = 0; i < candidates.length; i++) {
    const ch = candidates[i];
    try {
      plan = ch === candidates[0] ? primaryPlan : await buildPlan({ a, model, channel: ch, op });
      const key = resolveKey(ch);
      if (!key) { const e = new Error(`缺少鉴权：${authText(ch)}`); e.phase = 'submit'; e.retryable = true; e.status = 401; throw e; }
      printPlan(plan, a);
      const provider = await loadProvider(ch);
      result = ch === 'fal'
        ? await provider.generate({ endpoint: plan.endpoint, params: plan.body, apiKey: key, timeoutMs: a.timeout, onLog: (m) => console.log('  ' + m) })
        : await provider.generate({ slug: plan.endpoint, official: plan.official, version: plan.version, input: plan.body, apiKey: key, timeoutMs: a.timeout, onLog: (m) => console.log('  ' + m) });
      if (result && !result.task_id) result.task_id = result.prediction_id;
      lastErr = null; break;
    } catch (e) {
      lastErr = e;
      if (a.fallback && e.retryable && i < candidates.length - 1) { console.error(`⚠️ ${ch} 提交失败（${e.status ?? '?'}）：${String(e.message).split('\n')[0]} → 切换通道 ${candidates[i + 1]}`); continue; }
      break;
    }
  }
  if (!result) die(`生成失败（${plan.channel}:${plan.op}）：\n${lastErr?.message ?? '未知错误'}`);
  await finish(result, plan, a, started, candidates[0]);
}

async function finish(result, plan, a, started, primaryChannel) {
  const startedAt = started || Date.now();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const outDir = resolve(a.out || `video-output/${stamp}-${a.model}`);
  mkdirSync(outDir, { recursive: true });
  const dest = join(outDir, 'video.mp4');
  let buf = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try { const r = await fetch(result.video_url, { signal: AbortSignal.timeout(180000) }); if (!r.ok) throw new Error(`HTTP ${r.status}`); buf = Buffer.from(await r.arrayBuffer()); break; }
    catch (e) { if (attempt >= 3) die(`视频下载连续失败 3 次：${e.message}（Replicate 输出 1 小时后失效，请尽快重试）`); console.log(`⚠️ 下载瞬时错误（${attempt}/3）: ${e.message}`); await new Promise((r2) => setTimeout(r2, 10000)); }
  }
  writeFileSync(dest, buf);
  const probe = probeVideo(dest);
  console.log(`✅ 成片 ${plan.channel}:${plan.op} → ${dest}（${(buf.length / 1048576).toFixed(1)}MB${probe.duration_s ? `，${probe.duration_s.toFixed(1)}s` : ''}${probe.width ? `，${probe.width}x${probe.height}` : ''}${probe.has_audio ? '，含音轨' : '，无音轨'}）`);
  writeFileSync(join(outDir, 'meta.json'), JSON.stringify({ skill: 'video-forge', channel: plan.channel, op: plan.op, endpoint: plan.endpoint, task_id: result.task_id, requested: plan.body, video_url: result.video_url, file: dest, bytes: buf.length, probe, finished_at: new Date().toISOString() }, null, 2));
  appendFileSync(LOG, JSON.stringify({ ts: new Date().toISOString(), skill: 'video-forge', purpose: 'video', channel: plan.channel, fallback_from: plan.channel !== primaryChannel ? primaryChannel : undefined, model: a.model, op: plan.op, task_id: result.task_id, est_usd: a.resume ? 0 : plan.est ?? 0,
    actual_usd: a.resume ? null : (result.actual_cost_usd ?? null), seconds: Math.round((Date.now() - startedAt) / 1000), endpoint: plan.endpoint, param_keys: Object.keys(plan.body), video_seconds: probe.duration_s ?? null, resolution: probe.width ? `${probe.width}x${probe.height}` : null, prompt: (a.prompt ?? '').slice(0, 80), out_dir: outDir }) + '\n');
  const actual = a.resume ? null : result.actual_cost_usd;
  console.log(`📒 记账：${plan.channel}/${a.model}${actual != null ? ` · 实扣 $${actual.toFixed(4)}` : plan.est ? ` · 估算 $${plan.est.toFixed(2)}` : ''} · 报表：node scripts/budget.mjs`);
}

main().catch((e) => { console.error(`❌ ${String(e?.message ?? e)}`); process.exit(3); });
