#!/usr/bin/env node
/** 24 教程根第二层检查:至少两个真实子课链接;列出正文文本量用于人工复核。 */
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const SPA = new Set(['analog','mcu','rtos','linux','ros','ml']);
const roots = ['embedded','terminal','c','python','electrotech','digital','analog','ds','mcu','rtos','linux-user','linux-build','linux','network','pcb','control','motion-control','robot-sensors','ros','cv','ml','deep-learning','edge-ai','embodied-ai'];
const rows = [];
for (const slug of roots) {
  const file = join(slug, 'index.html');
  if (!existsSync(file)) { rows.push({ slug, ok: false, reason: 'missing root' }); continue; }
  const html = await readFile(file, 'utf8');
  const links = [...new Set([...html.matchAll(/href="(\/[^"#?]+)"/g)].map(m => m[1]))]
    .filter(h => h.startsWith('/' + slug + '/') && h !== '/' + slug + '/' && !h.includes('/assets/') && !h.includes('favicon'));
  const text = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const missing = links.filter(h => !existsSync(join(h.slice(1), 'index.html')));
  rows.push({ slug, ok: (SPA.has(slug) ? true : links.length >= 2) && missing.length === 0, children: links.length, textChars: text.length, missing, spa: SPA.has(slug) });
}
const failures = rows.filter(r => !r.ok);
console.log(JSON.stringify({ rows, failures, ok: failures.length === 0 }, null, 2));
if (failures.length) process.exit(1);
