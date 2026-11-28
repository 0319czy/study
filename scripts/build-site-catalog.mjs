#!/usr/bin/env node
/**
 * build-site-catalog.mjs — 从 shared/site-catalog.json 生成工作台与知识库的学科卡片
 * 用法:node scripts/build-site-catalog.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(await readFile(join(ROOT, 'shared/site-catalog.json'), 'utf8'));
const sites = catalog.sites || [];
const groups = catalog.groups || [...new Set(sites.map((s) => s.group))];

const ICONS = {
  code: '<path d="M8 7l-4 5 4 5"/><path d="M16 7l4 5-4 5"/><path d="M13 5l-2 14"/>',
  'wave-square': '<path d="M3 14V9h5v6h5V9h5v6h3"/>',
  sine: '<path d="M3 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0"/>',
  terminal: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10l3 2-3 2"/><path d="M13 14h4"/>',
  chip: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  network: '<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 11l8-4M8 13l8 4"/>',
  bars: '<path d="M4 7h10M4 12h16M4 17h7"/>',
  orbit: '<circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-25 12 12)"/>',
  window: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/><path d="M7 13h4"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  loop: '<circle cx="12" cy="12" r="7"/><path d="M12 5v3M19 12h-3M12 19v-3M5 12h3"/><path d="M9 9l6 6"/>',
  trace: '<path d="M4 18h4l3-6 3 6h6"/><circle cx="4" cy="18" r="1.6"/><circle cx="20" cy="18" r="1.6"/>',
  brain: '<path d="M9 4a3 3 0 00-3 3v1a3 3 0 00-1 5.8V16a3 3 0 003 3h1"/><path d="M15 4a3 3 0 013 3v1a3 3 0 011 5.8V16a3 3 0 01-3 3h-1"/><path d="M12 5v14"/>',
  dot: '<circle cx="12" cy="12" r="8"/><path d="M8 12h8M12 8v8"/>'
};
function iconSvg(name){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(ICONS[name]||ICONS.dot)+'</svg>'; }

const homeCards = [];
let idx = 0;
for (const g of groups) {
  const list = sites.filter((s) => s.group === g);
  if (!list.length) continue;
  homeCards.push('        <div class="cat-group" style="grid-column:1/-1;font-size:12px;letter-spacing:.12em;color:#8b9bb0;text-transform:uppercase;margin:14px 0 2px">' + g + '</div>');
  for (const s of list) {
    idx += 1;
    const tags = (s.tags || []).map((t) => '<span class="tag">' + t + '</span>').join('');
    homeCards.push(
      '        <a class="card" href="' + s.href + '">\n' +
      '          <div class="card-top"><div class="icon">' + iconSvg(s.icon) + '</div><span class="idx">' + String(idx).padStart(2, '0') + '</span></div>\n' +
      '          <h2>' + s.name + '</h2>\n' +
      '          <p>' + s.summary + '</p>\n' +
      '          <div class="tags">' + tags + '</div>\n' +
      '          <span class="go">进入 →</span>\n' +
      '        </a>'
    );
  }
}

const knowCards = [];
for (const g of groups) {
  const list = sites.filter((s) => s.group === g);
  if (!list.length) continue;
  knowCards.push('        <div class="cat-group" style="grid-column:1/-1;font-size:12px;letter-spacing:.12em;color:#8b9bb0;text-transform:uppercase;margin:14px 0 2px">' + g + '</div>');
  for (const s of list) {
    knowCards.push(
      '        <a class="card" href="' + s.href + '">\n' +
      '          <div class="t">' + s.name + '</div>\n' +
      '          <div class="d">' + s.summary + '</div>\n' +
      '          <div class="tagline">进入学科首页 →</div>\n' +
      '        </a>'
    );
  }
}

const count = sites.length;
async function patch(file, fn) {
  const p = join(ROOT, file);
  const before = await readFile(p, 'utf8');
  const after = fn(before);
  if (after !== before) { await writeFile(p, after, 'utf8'); return true; }
  return false;
}

const a = await patch('index.html', (h) => {
  let s = h.replace(/<div class="cards" id="cards">[\s\S]*?\n      <\/div>\n    <\/main>/, '<div class="cards" id="cards">\n' + homeCards.join('\n') + '\n      </div>\n    </main>');
  s = s.replace(/六个中文交互式教学站/g, count + ' 个中文交互式教学站');
  s = s.replace(/六个可看、可玩、可练的中文交互式教学站/g, count + ' 个可看、可玩、可练的中文交互式教学站');
  return s;
});
const b = await patch('knowledge/index.html', (h) => {
  let s = h.replace(/<div class="section">\s*<div class="grid">[\s\S]*?<\/div>\s*<\/div>/, '<div class="section">\n      <div class="grid">\n' + knowCards.join('\n') + '\n      </div>\n    </div>');
  s = s.replace(/知识库:[^<]*(?:\d+) 个\)/g, '知识库:全部学科站的内容入口(共 ' + count + ' 个)');
  s = s.replace(/六个站继续保留在知识库中/g, '各学科站继续保留在知识库中');
  s = s.replace(/知识库:六个中文教学站的知识入口与覆盖范围/g, '知识库:全部中文教学站的知识入口与覆盖范围');
  return s;
});
console.log('✓ 学科目录已生成:共 ' + count + ' 站;index.html ' + (a ? '已更新' : '未变化') + ';knowledge/index.html ' + (b ? '已更新' : '未变化'));
