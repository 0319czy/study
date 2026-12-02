#!/usr/bin/env node
/**
 * build-sitemap.mjs — 生成 sitemap.xml 与 robots.txt(纯静态,无依赖)
 * 用法:node scripts/build-sitemap.mjs
 */
import { existsSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOMAIN = 'https://1kni4r.top';

const PAGES = [
  '/', '/pending/', '/start/', '/knowledge/', '/labs/', '/terminal/', '/languages/', '/electronics/', '/linux-track/',
  '/tools/', '/search/', '/archive/', '/workbench/', '/announcements/', '/updates/',
  '/foundations/', '/foundations/analog/',
  '/c/', '/c/struct/', '/c/pointers/', '/c/syntax/', '/c/syntax/variables/', '/c/syntax/expressions/', '/c/syntax/if/', '/c/syntax/while/', '/c/syntax/break-continue/', '/c/syntax/arrays/', '/c/syntax/functions/', '/c/syntax/for/', '/python/syntax/for/', '/c/quickstart/', '/c/glossary/', '/c/start/', '/c/memory-debug/', '/python/', '/python/py-project/', '/python/py-cli/', '/python/py-tests/', '/python/py-oop/', '/python/py-data/', '/python/py-files/', '/python/py-modules/', '/python/py-control/', '/python/py-types/', '/python/py-basics/', '/python/start/', '/python/scripting/', '/ds/', '/ds/overview/', '/ds/ch01/', '/ds/ch02/', '/ds/ch03/', '/ds/ch04/', '/ds/ch05/', '/ds/ch06/', '/ds/ch07/', '/ds/ch08/', '/ds/ch09/', '/ds/seq-list/', '/ds/seq-list/insert/', '/ds/seq-list/delete/', '/ds/linked-list/', '/ds/linked-list/insert/', '/ds/linked-list/delete/', '/ds/stack/', '/ds/queue/', '/ds/string/kmp/', '/ds/bst/', '/ds/graph/', '/ds/graph/dijkstra/', '/ds/graph/topo/', '/ds/sort/', '/ds/search/', '/ds/search/binary/', '/ds/hash/', '/ds/avl/', '/network/', '/network/overview/', '/network/basics/', '/network/frame/', '/network/http-local/', '/robot-sensors/', '/robot-sensors/overview/', '/robot-sensors/basics/', '/robot-sensors/calibration/', '/robot-sensors/encoder-speed/', '/electrotech/', '/emc-test-cases/', '/emc-risk/', '/rf-high-frequency/', '/motor-drive/', '/power-electronics/', '/signals-systems/', '/electrotech/overview/', '/electrotech/foundations/', '/electrotech/ac-circuits/', '/electrotech/loaded-divider/', '/cv/', '/cv/overview/', '/cv/pixels/', '/cv/image-processing/', '/cv/threshold-blur/', '/deep-learning/', '/deep-learning/overview/', '/deep-learning/network-basics/', '/deep-learning/forward-backward/', '/deep-learning/sgd-step/', '/motion-control/', '/motion-control/overview/', '/motion-control/actuators/', '/motion-control/loops/', '/motion-control/pid-step/', '/embodied-ai/', '/embodied-ai/overview/', '/embodied-ai/system-loop/', '/embodied-ai/sensor-fusion/', '/embodied-ai/kalman-1d/', '/embedded/', '/embedded/knowledge-graph/', '/embedded/electronics/', '/embedded/embodied-ai/', '/embedded/hardware/', '/embedded/software/', '/embedded/overview/', '/embedded/device-chain/', '/embedded/platforms/', '/embedded/learning-paths/', '/embedded/m0-m5/', '/c/struct-bit/', '/c/files-build/', '/c/embedded/',
  '/digital/', '/digital/overview/', '/digital/start/', '/digital/sampling-debounce/',
  '/linux-user/', '/linux-user/start/', '/linux-user/serial-pty/',
  '/linux-build/', '/linux-build/start/', '/linux-build/buildroot/',
  '/directions/', '/directions/ros/',
  '/terminal/linux/', '/terminal/windows/', '/terminal/cmd/', '/terminal/overview/', '/knowledge/graph/',
  '/control/', '/control/feedback/', '/control/modeling/', '/control/stability/',
  '/control/pid/', '/control/digital/', '/control/state-space/', '/control/state-feedback/',
  '/control/lqr/', '/control/labs/', '/control/estimation/', '/control/mpc/',
  '/control/nonlinear/', '/control/robustness/', '/control/cases/',
  '/pcb/', '/pcb/overview/', '/pcb/audit/', '/pcb/start/', '/pcb/check/',
  '/edge-ai/', '/edge-ai/overview/', '/edge-ai/deployment/', '/edge-ai/quantize/', '/edge-ai/budget/',
  '/linux/', '/mcu/', '/analog/', '/ml/', '/ros/', '/rtos/',
  '/curriculum/', '/directions/edge-ai/', '/directions/linux-build-deep/', '/directions/linux-build/', '/directions/pcb/', '/foundations/c-advanced/', '/foundations/c/', '/foundations/circuits-practice/', '/foundations/circuits/', '/foundations/linux-user/', '/python/syntax/', '/python/syntax/variables/', '/python/syntax/if/', '/python/syntax/lists/', '/python/syntax/functions/',
];

function mtime(page) {
  const clean = page.replace(/^\//, '').replace(/\/$/, '');
  const candidates = clean === '' ? [join(ROOT, 'index.html')] : [join(ROOT, clean, 'index.html')];
  for (const c of candidates) {
    try {
      const st = statSync(c);
      if (st.isFile()) return st.mtime.toISOString();
    } catch {}
  }
  return null;
}

const found = [];
for (const page of PAGES) {
  const last = mtime(page);
  if (last) found.push({ loc: DOMAIN + page, last });
}

function walkIndexes(dir, relPrefix, out) {
  for (const name of readdirSync(dir)) {
    if (name === 'assets') continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      walkIndexes(full, relPrefix + '/' + name, out);
    } else if (name === 'index.html' && relPrefix !== '') {
      out.push({ loc: DOMAIN + relPrefix + '/', last: st.mtime.toISOString() });
    }
  }
}
const SLUGS = ['linux', 'mcu', 'analog', 'ml', 'ros', 'rtos'];
for (const slug of SLUGS) {
  const slugDir = join(ROOT, slug);
  if (!existsSync(slugDir)) continue;
  walkIndexes(slugDir, '/' + slug, found);
}

const seen = new Set();
const unique = [];
for (const e of found) {
  if (seen.has(e.loc)) continue;
  seen.add(e.loc);
  unique.push(e);
}
unique.sort((a, b) => a.loc.localeCompare(b.loc));

const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
for (const e of unique) {
  lines.push('  <url><loc>' + e.loc + '</loc><lastmod>' + e.last.slice(0, 10) + '</lastmod></url>');
}
lines.push('</urlset>', '');
writeFileSync(join(ROOT, 'sitemap.xml'), lines.join('\n'));
writeFileSync(join(ROOT, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + DOMAIN + '/sitemap.xml\n');
console.log('✓ sitemap.xml 已生成:' + unique.length + ' 条');
console.log('✓ robots.txt 已生成');
