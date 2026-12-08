#!/usr/bin/env node
// models.json -> reference/params.md
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const HERE = dirname(fileURLToPath(import.meta.url));
const REG = JSON.parse(readFileSync(join(HERE, '..', 'models.json'), 'utf8'));
const fam = (k) => (/^(prompt)$/.test(k) ? '提示词' : /^(resolution)$/.test(k) ? '分辨率' : /^(aspect_ratio|ratio)$/.test(k) ? '画幅' : /^(quality)$/.test(k) ? '质量' : /duration/.test(k) ? '时长' : /seed/.test(k) ? '种子' : /audio/.test(k) ? '音频' : /image|frame|video|reference/.test(k) ? '媒体输入' : '端点参数');
const cell = (sp) => [sp.type, sp.enum ? 'enum: ' + sp.enum.map((x) => JSON.stringify(x)).join(' / ') : '', sp.default !== undefined ? '默认 ' + JSON.stringify(sp.default) : '', sp.required ? '**必填**' : ''].filter(Boolean).join('<br>') || '—';
let md = `# 参数总表（\`scripts/gen-params-doc.mjs\` 生成，勿手改）\n\n> 参数名=通道字段名；CLI 用 \`--param k=v\`，常用参数另有 \`--resolution/--aspect/--duration/--seed/--no-audio\`。\n> 操作用 \`--op\`（默认按输入自动推导 t2v/i2v/flf/edit/ref）；\`--list\` 出机器可读目录。\n\n`;
for (const [alias, m] of Object.entries(REG.video_models)) {
  md += `## ${alias} — ${m.vendor} ${m.model}\n\n**适用**：${m.best_for}\n**默认时长**：${m.default_duration}s${m.duration_max ? ` · 上限 ${m.duration_max}s` : ''}\n\n`;
  for (const [ch, cfg] of Object.entries(m.channels)) {
    if (!cfg.ops) { md += `### ${ch} — 不可用（${cfg.unavailable}）\n\n`; continue; }
    for (const [op, oc] of Object.entries(cfg.ops)) {
      md += `### ${ch} · ${op} → \`${oc.path ?? oc.slug}\`\n\n| 参数 | 语义 | 规格 |\n|---|---|---|\n`;
      for (const [k, sp] of Object.entries(oc.params)) md += `| \`${k}\` | ${fam(k)} | ${cell(sp)} |\n`;
      if (oc.inputs && Object.keys(oc.inputs).length) md += `\n**输入槽位**：${Object.entries(oc.inputs).map(([s, d]) => `\`${s}\`→\`${d.field}\`${d.list ? '(数组)' : ''}`).join(' · ')}\n`;
      if (oc.constraints) md += `\n**约束**：${JSON.stringify(oc.constraints)}\n`;
      if (cfg.price?.tiers) md += `\n**价格**：${cfg.price.tiers.map((t) => `${Object.entries(t.criteria ?? {}).map(([k, v]) => `${k}=${v}`).join('&') || '基础'} $${t.usd}/s`).join(' · ')}\n`;
      md += `\n`;
    }
  }
}
writeFileSync(join(HERE, '..', 'reference', 'params.md'), md);
console.log('写出 reference/params.md');
