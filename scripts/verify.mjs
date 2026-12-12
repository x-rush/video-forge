#!/usr/bin/env node
/** 离线校验（CI）：registry ↔ schema、每条 模型×通道×操作 dry-run、价格档合法、文档卫生 */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const REG = JSON.parse(readFileSync(join(ROOT, 'models.json'), 'utf8'));
const FAL = JSON.parse(readFileSync(join(ROOT, 'reference', 'endpoint-schemas.json'), 'utf8'));
const REP = JSON.parse(readFileSync(join(ROOT, 'reference', 'replicate-schemas.json'), 'utf8')).models;
const V = process.argv.includes('-v');
// 自建夹具（不依赖 /tmp 残留；缺 ffmpeg 时跳过需要媒体输入的 dry-run）
function ensureFixtures() {
  const dir = join(tmpdir(), 'video-forge-verify');
  const png = join(dir, 'input.png'), mp4 = join(dir, 'input.mp4'), mp3 = join(dir, 'input.mp3');
  if (existsSync(png) && existsSync(mp4) && existsSync(mp3)) return { png, mp4, mp3 };
  mkdirSync(dir, { recursive: true });
  const a = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'color=c=white:s=32x32', '-frames:v', '1', png], { encoding: 'utf8' });
  const b = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'testsrc=s=64x64:d=1', '-pix_fmt', 'yuv420p', mp4], { encoding: 'utf8' });
  const c = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=1', '-c:a', 'libmp3lame', mp3], { encoding: 'utf8' });
  return (a.status === 0 && b.status === 0 && c.status === 0) ? { png, mp4, mp3 } : null;
}
const FIX = ensureFixtures();
if (!FIX) console.error('ℹ️ 无 ffmpeg：跳过需要媒体输入的 dry-run（其余断言照常）');
let fails = 0, checks = 0;
const bad = (m) => { fails++; console.error('✗ ' + m); };
const good = (m) => { checks++; if (V) console.log('✓ ' + m); };

// 1) vendored core 完整性 + registry↔schema 一致性
import { createHash } from 'node:crypto';
import { checkRegistryAgainstSchemas } from '../lib/forge-core.mjs';
const CORE = join(ROOT, 'lib', 'forge-core.mjs');
const LOCK = join(ROOT, 'lib', 'forge-core.sha256');
if (!existsSync(CORE) || !existsSync(LOCK)) bad('缺少 lib/forge-core.mjs 或 sha256 锁（运行 scripts/sync-core.mjs）');
else {
  const sha = createHash('sha256').update(readFileSync(CORE)).digest('hex');
  const lock = readFileSync(LOCK, 'utf8').trim();
  if (sha !== lock) bad(`lib/forge-core.mjs 与 sha256 锁不一致（${sha.slice(0, 12)} ≠ ${lock.slice(0, 12)}）——运行 scripts/sync-core.mjs`);
  else good('vendored forge-core sha256 一致');
}
const chk = checkRegistryAgainstSchemas({ REG, FAL, REP, modelsKey: 'video_models', label: 'video-forge' });
for (const f of chk.fails) bad(f);
if (!chk.fails.length) { checks += chk.checked; good(`registry ↔ schema ↔ 价格档一致（${chk.checked} 个操作）`); }

function sample(opCfg, k) {
  const sp = opCfg.params[k] ?? {};
  if (Array.isArray(sp.enum)) return String(sp.enum[0]);
  if (sp.type === 'integer' || sp.type === 'number') return '1';
  if (sp.type === 'boolean') return 'false';
  return 'x';
}
for (const [alias, m] of Object.entries(REG.video_models)) {
  for (const [ch, cfg] of Object.entries(m.channels)) {
    if (!cfg.ops) continue;
    for (const [op, oc] of Object.entries(cfg.ops)) {
      const args = ['scripts/gen-video.mjs', '--model', alias, '--provider', ch, '--op', op, '--dry-run'];
      if (oc.inputs?.prompt) args.push('--prompt', 'verify prompt');
      const needsMedia = oc.inputs?.images || oc.inputs?.last || oc.inputs?.video || oc.inputs?.audio || oc.inputs?.refImages;
      if (needsMedia && !FIX) { good(`${alias}/${ch}/${op} dry-run(跳过媒体输入)`); continue; }
      if (oc.inputs?.images) args.push('--image', FIX.png);
      if (oc.inputs?.last) args.push('--last-image', FIX.png);
      if (oc.inputs?.video) args.push('--video-input', FIX.mp4);
      if (oc.inputs?.audio) args.push('--audio', FIX.mp3);
      if (oc.inputs?.refImages) args.push('--image', FIX.png);
      for (const [k, sp] of Object.entries(oc.params)) if (sp.required && sp.default === undefined) args.push('--param', `${k}=${sample(oc, k)}`);
      const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8' });
      if (r.status !== 0) bad(`${alias}/${ch}/${op} dry-run: ${(r.stderr || r.stdout).trim().split('\n').slice(0, 2).join(' | ')}`);
      else good(`${alias}/${ch}/${op} dry-run`);
    }
  }
}

// --check 体检（离线可测：无密钥应退出 2）
const NOKEY_ENV = { PATH: process.env.PATH, HOME: '/nonexistent-home-for-verify' };
const doctor = spawnSync(process.execPath, ['scripts/gen-video.mjs', '--check'], { cwd: ROOT, encoding: 'utf8', env: NOKEY_ENV });
if (doctor.status !== 2) bad(`--check 无生成渠道密钥时应退出 2（实际 ${doctor.status}）`);
else good('--check 无密钥退出 2');
for (const ch of ['fal', 'replicate']) {
  const r = spawnSync(process.execPath, ['scripts/gen-video.mjs', '--check', '--provider', ch], { cwd: ROOT, encoding: 'utf8', env: NOKEY_ENV });
  if (r.status !== 2 || !/未找到密钥/.test(r.stdout + r.stderr)) bad(`--check --provider ${ch} 未报缺密钥`);
}
good('--check 覆盖生成通道');

const docs = ['SKILL.md', 'README.md', 'README.zh.md'].filter((f) => existsSync(join(ROOT, f)));
const text = docs.map((f) => readFileSync(join(ROOT, f), 'utf8')).join('\n');
// 用词边界匹配：避免把 "budget.json" 误判成过期的 "budget.js"
for (const s of ['gen-video.js', 'gen-tts.js', 'assemble.js', 'inspect.js', 'gen-srt.js', 'budget.js', 'veo31-fast', 'klingv3']) {
  const re = new RegExp('(?<![\\w.])' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w])');
  if (re.test(text)) bad(`文档含过期引用 ${s}`); else good(`文档无过期引用 ${s}`);
}
for (const f of ['README.md', 'README.zh.md']) {
  if (!existsSync(join(ROOT, f))) continue;
  const t = readFileSync(join(ROOT, f), 'utf8');
  for (const m of t.matchAll(/src="(docs\/assets\/[^"]+)"/g)) {
    if (existsSync(join(ROOT, m[1]))) good(`${f} 资产 ${m[1]}`);
    else bad(`${f} 引用了不存在的资产 ${m[1]}`);
  }
}

console.log(`\n${fails ? '❌' : '✅'} verify: ${checks} 项通过, ${fails} 项失败`);
process.exit(fails ? 2 : 0);
