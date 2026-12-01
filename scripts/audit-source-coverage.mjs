#!/usr/bin/env node
/** 六站源级覆盖审计:深链快照必须有源 header;根壳由 SPA 运行时渲染。 */
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const sites = ['linux', 'analog', 'mcu', 'ml', 'ros', 'rtos'];
const source = {
  linux: '/home/czy/linux-driver-lab/src/components/layout/SourceHeader.tsx',
  analog: '/home/czy/analog-playground/src/components/layout/SourceHeader.tsx',
  mcu: '/home/czy/mcu-playground/src/components/layout/Header.tsx',
  ml: '/home/czy/ml-playground/src/components/layout/SourceHeader.tsx',
  ros: '/home/czy/文档/deepseek-harness/default-workspace/ros-learn/src/components/layout/SiteHeader.tsx',
  rtos: '/home/czy/文档/deepseek-harness/default-workspace/rtos-lab/src/components/layout/Header.tsx',
};

async function pages(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const p = join(dir, e.name);
    const idx = join(p, 'index.html');
    if (existsSync(idx)) out.push(idx);
    out.push(...await pages(p));
  }
  return out;
}

const failures = [];
const rows = [];
for (const site of sites) {
  const root = join(process.cwd(), site);
  const deep = (await pages(root)).filter(p => p !== join(root, 'index.html'));
  let missing = 0;
  for (const p of deep) {
    if (!(await readFile(p, 'utf8')).includes('source-header')) { missing++; failures.push(p); }
  }
  if (!existsSync(source[site])) failures.push('missing source header: ' + source[site]);
  rows.push({ site, deep: deep.length, missing });
}
console.log(JSON.stringify({ rows, failures, ok: failures.length === 0 }, null, 2));
if (failures.length) process.exit(1);
