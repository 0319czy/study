#!/usr/bin/env node
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
const ROOT = process.cwd();
const DIR = join(ROOT, 'content/topics');
function routeToFile(route) {
  const clean = route.split('#')[0];
  if (clean === '/') return join(ROOT, 'index.html');
  if (clean.endsWith('/')) return join(ROOT, clean.slice(1), 'index.html');
  return join(ROOT, clean.slice(1));
}
let errors = 0, warnings = 0, topics = 0;
const files = (await readdir(DIR)).filter(f => f.endsWith('.json'));
for (const f of files) {
  const data = JSON.parse(await readFile(join(DIR, f), 'utf8'));
  const ids = new Set();
  for (const t of data.topics || []) {
    topics++;
    if (!t.topicId) { console.log('[ERR]', f, 'missing topicId'); errors++; continue; }
    if (ids.has(t.topicId)) { console.log('[ERR]', f, 'duplicate', t.topicId); errors++; }
    ids.add(t.topicId);
    for (const ref of t.sourceRefs || []) {
      const file = routeToFile(ref);
      if (!existsSync(file)) { console.log('[ERR]', f, t.topicId, 'sourceRef missing file:', ref); errors++; continue; }
      const frag = ref.includes('#') ? ref.split('#')[1] : '';
      if (frag) {
        const html = await readFile(file, 'utf8');
        if (!html.includes('id="' + frag + '"') && !html.includes("id='" + frag + "'")) {
          console.log('[WARN]', f, t.topicId, 'fragment not found in file:', ref); warnings++;
        }
      }
    }
  }
  const byId = new Map((data.topics || []).map(t => [t.topicId, t]));
  for (const t of data.topics || []) {
    for (const p of t.prereq || []) {
      if (!byId.has(p)) { console.log('[ERR]', f, t.topicId, 'prereq not defined:', p); errors++; }
    }
  }
  // 有向无环检查
  const state = new Map();
  const visit = (id, stack) => {
    if (state.get(id) === 1) { console.log('[ERR]', f, 'cycle:', stack.concat(id).join(' -> ')); errors++; return; }
    if (state.get(id) === 2) return;
    state.set(id, 1);
    for (const p of (byId.get(id)?.prereq || [])) visit(p, stack.concat(id));
    state.set(id, 2);
  };
  for (const id of byId.keys()) visit(id, []);
}
console.log(`topics: ${topics} files; errors: ${errors}; warnings: ${warnings}`);
process.exit(errors ? 1 : 0);
