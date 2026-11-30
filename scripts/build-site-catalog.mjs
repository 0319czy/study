#!/usr/bin/env node
/**
 * build-site-catalog.mjs — 从 shared/site-catalog.json 生成「嵌入式学习工坊」四个平台页
 *
 * 数据契约(version 2):
 *   - 18 张主题卡,分「工程基础 / 嵌入式工程 / 方向专题」三阶段
 *   - 24 个学科模块(23 个既有子站 + 新增终端命令行),每个模块只属于一张卡
 *   - 4 个可多选筛选标签:硬件 / 嵌入式底层 / 嵌入式软件 / 具身智能
 *
 * 生成落点(每页用 CATALOG 标记包裹,重复运行幂等):
 *   index.html            CARDS(18 卡) + PROGRESS(24 模块进度下拉)
 *   start/index.html      START(18 卡 / 24 模块从零起点)
 *   route/index.html      ROUTE(三阶段路线,同一数据)
 *   knowledge/index.html  KNOWLEDGE(24 模块目录) + GUIDE(适合谁/先修/第一个任务)
 *
 * 用法:node scripts/build-site-catalog.mjs
 * 校验失败或标记缺失时 exit 1,并打印具体原因。
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EXPECTED_CARDS = 18;
const EXPECTED_MODULES = 24;

const catalog = JSON.parse(await readFile(join(ROOT, 'shared/site-catalog.json'), 'utf8'));
const phases = catalog.phases || [];
const tags = catalog.tags || [];
const modules = catalog.modules || [];
const cards = catalog.cards || [];

const failures = [];
function fail(msg) { failures.push(msg); }
function esc(s) {
  return String(s == null ? '' : s)
    .split('&').join('&amp;')
    .split('<').join('&lt;')
    .split('>').join('&gt;')
    .split('"').join('&quot;');
}
function pad(n) { return String(n).padStart(2, '0'); }
function icon(phaseId) {
  if (phaseId === 'foundations') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7l-4 5 4 5"/><path d="M16 7l4 5-4 5"/><path d="M13 5l-2 14"/></svg>';
  if (phaseId === 'engineering') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/></svg>';
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-25 12 12)"/></svg>';
}

// ---------------------------------------------------------------- 数据校验
if (!catalog.siteName) fail('缺少 siteName');
if (!Array.isArray(tags) || tags.length !== 4) fail('标签应为 4 个,实际 ' + tags.length);
if (new Set(tags).size !== tags.length) fail('标签有重复');
if (phases.length !== 3) fail('阶段应为 3 个,实际 ' + phases.length);
if (new Set(phases.map(function (p) { return p.id; })).size !== phases.length) fail('阶段 id 重复');
if (cards.length !== EXPECTED_CARDS) fail('主题卡应为 ' + EXPECTED_CARDS + ' 张,实际 ' + cards.length);
if (modules.length !== EXPECTED_MODULES) fail('学科模块应为 ' + EXPECTED_MODULES + ' 个,实际 ' + modules.length);

const phaseIds = new Set(phases.map(function (p) { return p.id; }));
const tagSet = new Set(tags);
const moduleBySlug = new Map();
const moduleHrefs = new Set();
for (const m of modules) {
  ['slug', 'name', 'href', 'phase', 'summary', 'audience', 'prerequisites'].forEach(function (key) {
    if (!m[key]) fail('模块 ' + (m.slug || '?') + ' 缺少 ' + key);
  });
  if (moduleBySlug.has(m.slug)) fail('模块 slug 重复:' + m.slug);
  if (moduleHrefs.has(m.href)) fail('模块 href 重复:' + m.href);
  moduleBySlug.set(m.slug, m);
  moduleHrefs.add(m.href);
  if (!phaseIds.has(m.phase)) fail('模块 ' + m.slug + ' 的 phase 无效:' + m.phase);
  if (!Array.isArray(m.tags) || m.tags.length === 0) fail('模块 ' + m.slug + ' 没有标签');
  (m.tags || []).forEach(function (t) { if (!tagSet.has(t)) fail('模块 ' + m.slug + ' 的标签不在四标签中:' + t); });
  if (!String(m.href).startsWith('/')) fail('模块 ' + m.slug + ' 的 href 不是站内绝对路径:' + m.href);
  if (!m.firstTask || !m.firstTask.label || !m.firstTask.href) fail('模块 ' + m.slug + ' 缺少 firstTask');
  else if (!String(m.firstTask.href).startsWith('/')) fail('模块 ' + m.slug + ' 的第一个任务不是站内路径:' + m.firstTask.href);
}

const cardIds = new Set();
const cardHrefs = new Set();
const usedModules = new Map();
for (const c of cards) {
  ['id', 'name', 'href', 'phase', 'summary', 'prerequisites'].forEach(function (key) {
    if (!c[key]) fail('主题卡 ' + (c.id || '?') + ' 缺少 ' + key);
  });
  if (cardIds.has(c.id)) fail('主题卡 id 重复:' + c.id);
  if (cardHrefs.has(c.href)) fail('主题卡 href 重复:' + c.href);
  cardIds.add(c.id);
  cardHrefs.add(c.href);
  if (!phaseIds.has(c.phase)) fail('主题卡 ' + c.id + ' 的 phase 无效:' + c.phase);
  if (!Array.isArray(c.tags) || c.tags.length === 0) fail('主题卡 ' + c.id + ' 没有标签');
  (c.tags || []).forEach(function (t) { if (!tagSet.has(t)) fail('主题卡 ' + c.id + ' 的标签不在四标签中:' + t); });
  if (!Array.isArray(c.modules) || c.modules.length === 0) fail('主题卡 ' + c.id + ' 没有列出可进入模块');
  (c.modules || []).forEach(function (slug) {
    if (!moduleBySlug.has(slug)) fail('主题卡 ' + c.id + ' 引用了不存在的模块:' + slug);
    if (usedModules.has(slug)) fail('模块 ' + slug + ' 同时出现在卡 ' + usedModules.get(slug) + ' 与 ' + c.id + ' 中');
    usedModules.set(slug, c.id);
  });
  if (typeof c.order !== 'number') fail('主题卡 ' + c.id + ' 缺少 order');
}
modules.forEach(function (m) { if (!usedModules.has(m.slug)) fail('模块 ' + m.slug + ' 没有被任何主题卡收录'); });
const orders = cards.map(function (c) { return c.order; }).sort(function (a, b) { return a - b; });
if (orders.some(function (o, i) { return o !== i + 1; })) fail('主题卡 order 应为 1..18 连续,实际 ' + orders.join(','));

// ---------------------------------------------------------------- 渲染工具
function sortedCards(phaseId) {
  return cards.filter(function (c) { return c.phase === phaseId; }).sort(function (a, b) { return a.order - b.order; });
}
function moduleCountByPhase(phaseId) {
  return sortedCards(phaseId).reduce(function (n, c) { return n + c.modules.length; }, 0);
}
function cardModuleLinks(c) {
  return c.modules.map(function (slug) {
    const m = moduleBySlug.get(slug);
    return '<a href="' + esc(m.href) + '">' + esc(m.name) + '</a>';
  }).join('');
}

// ---------------------------------------------------------------- index 卡片
function renderIndexCards() {
  const out = [];
  for (const phase of phases) {
    const list = sortedCards(phase.id);
    if (!list.length) continue;
    out.push('        <div class="cat-group" id="group-' + phase.id + '"><span>' + esc(phase.name) + '</span><em>' + esc(phase.goal) + '</em></div>');
    for (const c of list) {
      const first = moduleBySlug.get(c.modules[0]);
      const mods = c.modules.map(function (slug) {
        const m = moduleBySlug.get(slug);
        return '<li><a href="' + esc(m.href) + '">' + esc(m.name) + '</a></li>';
      }).join('');
      const cardTags = c.tags.map(function (t) {
        return '<span class="tag">' + esc(t) + '</span>';
      }).join('');
      out.push('        <article class="card" data-card="' + esc(c.id) + '" data-tags="' + esc(c.tags.join('|')) + '">');
      out.push('          <a class="card-hit" href="' + esc(c.href) + '" aria-label="进入「' + esc(c.name) + '」"></a>');
      out.push('          <h3 id="card-' + esc(c.id) + '">' + esc(c.name) + '</h3>');
      out.push('          <p class="card-desc">' + esc(c.summary) + '</p>');
      out.push('          <p class="card-first">首个任务:<a href="' + esc(first.firstTask.href) + '">' + esc(first.firstTask.label) + '</a></p>');
      out.push('          <ul class="card-mods">' + mods + '</ul>');
      out.push('          <div class="tags">' + cardTags + '</div>');
      out.push('        </article>');
    }
  }
  return out.join('\n');
}

function renderModuleOptions() {
  const out = [];
  for (const phase of phases) {
    const list = sortedCards(phase.id);
    const mods = [];
    for (const c of list) {
      for (const slug of c.modules) mods.push({ c: c, m: moduleBySlug.get(slug) });
    }
    if (!mods.length) continue;
    out.push('          <optgroup label="' + esc(phase.name) + '">');
    for (const item of mods) {
      const label = item.m.name === item.c.name ? item.m.name : item.m.name + ' · ' + item.c.name;
      out.push('            <option value="' + esc(item.m.slug) + '" data-href="' + esc(item.m.href) + '" data-first-href="' + esc(item.m.firstTask.href) + '" data-first-label="' + esc(item.m.firstTask.label) + '">' + esc(label) + '</option>');
    }
    out.push('          </optgroup>');
  }
  return out.join('\n');
}

// ---------------------------------------------------------------- start 页
function renderStart() {
  const out = [];
  out.push('      <p class="lead">不知道先学哪个就从这里开始。每张卡列出它包含的模块、先修与第一个任务;所有入口都是本仓库的真实页面,做完第一个任务再回工作台按阶段学。</p>');
  out.push('      <p class="muted" style="margin-top:8px">四个入口都是真实课节;先做一个,再回工作台按阶段继续。</p>');
  for (const phase of phases) {
    const list = sortedCards(phase.id);
    if (!list.length) continue;
    out.push('      <div class="section" id="phase-' + phase.id + '">');
    out.push('        <h2>' + esc(phase.name) + ' <span class="muted" style="font-size:13px;font-weight:400">' + list.length + ' 张卡 / ' + moduleCountByPhase(phase.id) + ' 个模块 · ' + esc(phase.goal) + '</span></h2>');
    for (const c of list) {
      const rows = c.modules.map(function (slug) {
        const m = moduleBySlug.get(slug);
        return '<tr><td><a href="' + esc(m.href) + '">' + esc(m.name) + '</a></td>'
          + '<td><a href="' + esc(m.firstTask.href) + '">' + esc(m.firstTask.label) + '</a></td>'
          + '<td>' + esc(m.firstTask.note) + '</td>'
          + '<td class="muted">' + esc(m.prerequisites) + '</td></tr>';
      }).join('');
      out.push('        <div class="card-block ui-card">');
      out.push('          <h3><span class="no">' + pad(c.order) + '</span> <a href="' + esc(c.href) + '">' + esc(c.name) + '</a></h3>');
      out.push('          <p class="muted">' + esc(c.summary) + '</p>');
      out.push('          <p class="meta">先修:' + esc(c.prerequisites) + ' · 进入卡:<a href="' + esc(c.href) + '">' + esc(c.name) + '</a></p>');
      out.push('          <div style="overflow-x:auto"><table>');
      out.push('            <tr><th>模块</th><th>从零入口(第一个任务)</th><th>完成判据</th><th>先修</th></tr>');
      out.push('            ' + rows);
      out.push('          </table></div>');
      out.push('        </div>');
    }
    out.push('      </div>');
  }
  return out.join('\n');
}

// ---------------------------------------------------------------- route 页
function renderRoute() {
  const out = [];
  out.push('      <p class="lead">18 张卡按依赖排成三个阶段:先打工程基础,再做嵌入式工程,最后按项目需要选方向。每张卡都能看到它包含的模块、先修与第一个任务;可从其他入口进入的卡在备注里写明。</p>');
  for (const phase of phases) {
    const list = sortedCards(phase.id);
    if (!list.length) continue;
    out.push('      <div class="stage-group" id="stage-' + phase.id + '">');
    out.push('        <h2 class="stage-title"><span class="no">' + pad(phase.order) + '</span>' + esc(phase.name) + '</h2>');
    out.push('        <p class="goal">' + esc(phase.goal) + '</p>');
    out.push('        <p class="muted note">' + esc(phase.note) + '</p>');
    for (const c of list) {
      const first = moduleBySlug.get(c.modules[0]);
      out.push('        <div class="stage" id="card-' + esc(c.id) + '">');
      out.push('          <div class="no">' + pad(c.order) + '</div>');
      out.push('          <div>');
      out.push('            <h3><a href="' + esc(c.href) + '">' + esc(c.name) + '</a> <span class="pill">' + esc(c.tags.join(' / ')) + '</span></h3>');
      out.push('            <div class="goal">' + esc(c.summary) + '</div>');
      out.push('            <div class="out"><b>先修:</b>' + esc(c.prerequisites) + '</div>');
      out.push('            <div class="out"><b>第一个任务:</b><a href="' + esc(first.firstTask.href) + '">' + esc(first.firstTask.label) + '</a> — ' + esc(first.firstTask.note) + '</div>');
      out.push('            <div class="links">' + cardModuleLinks(c) + '</div>');
      out.push('            <div class="muted note">' + esc(c.note) + '</div>');
      out.push('          </div>');
      out.push('        </div>');
    }
    out.push('      </div>');
  }
  return out.join('\n');
}

// ---------------------------------------------------------------- knowledge 页
function renderKnowledge() {
  const out = [];
  out.push('      <p class="lead">知识库按 18 张主题卡组织,共 24 个学科模块。进入模块可直接看该站课程目录、实验与术语;模块内的搜索与深链仍由各子站负责。</p>');
  out.push('      <p class="muted" style="margin-top:6px">下面每个模块都能直接打开;卡后的标签用于工作台筛选。</p>');
  for (const phase of phases) {
    const list = sortedCards(phase.id);
    if (!list.length) continue;
    out.push('      <div class="section" id="kb-' + phase.id + '">');
    out.push('        <h2>' + esc(phase.name) + ' <span class="muted" style="font-size:13px;font-weight:400">' + list.length + ' 张卡 / ' + moduleCountByPhase(phase.id) + ' 个模块</span></h2>');
    for (const c of list) {
      const mods = c.modules.map(function (slug) {
        const m = moduleBySlug.get(slug);
        return '<li><a href="' + esc(m.href) + '">' + esc(m.name) + '</a><span>' + esc(m.summary) + '</span></li>';
      }).join('');
      out.push('        <div class="card ui-card">');
      out.push('          <a class="card-hit" href="' + esc(c.href) + '" aria-label="进入「' + pad(c.order) + ' ' + esc(c.name) + '」"></a>');
      out.push('          <div class="t">' + pad(c.order) + ' ' + esc(c.name) + '</div>');
      out.push('          <div class="d">' + esc(c.summary) + '</div>');
      out.push('          <ul class="kb-modules">' + mods + '</ul>');
      out.push('          <div class="tagline">标签:' + esc(c.tags.join(' / ')) + ' · 进入卡:<a href="' + esc(c.href) + '">' + esc(c.name) + '</a></div>');
      out.push('        </div>');
    }
    out.push('      </div>');
  }
  return out.join('\n');
}

function renderGuide() {
  const rows = [];
  const ordered = cards.slice().sort(function (a, b) { return a.order - b.order; });
  for (const c of ordered) {
    for (const slug of c.modules) {
      const m = moduleBySlug.get(slug);
      rows.push('        <tr><td><a href="' + esc(m.href) + '">' + esc(m.name) + '</a></td>'
        + '<td>' + esc(m.audience) + '</td>'
        + '<td>' + esc(m.prerequisites) + '</td>'
        + '<td><a href="' + esc(m.firstTask.href) + '">' + esc(m.firstTask.label) + '</a></td>'
        + '<td>' + esc(m.firstTask.note) + '</td></tr>');
    }
  }
  const lines = [];
  lines.push('      <div class="section">');
  lines.push('        <h2>24 个模块怎么选:适合谁 / 先修 / 第一个任务</h2>');
  lines.push('        <div style="overflow-x:auto"><table>');
  lines.push('          <tr><th>模块</th><th>适合谁</th><th>先修</th><th>第一个任务</th><th>完成判据</th></tr>');
  lines.push(rows.join('\n'));
  lines.push('        </table></div>');
  lines.push('        <p class="muted" style="margin-top:10px">先做第一个任务,再决定要不要按卡的系统课程学;每张卡入口也有自己的先修说明。</p>');
  lines.push('      </div>');
  return lines.join('\n');
}

// ---------------------------------------------------------------- 写入
const BLOCKS = [
  { file: 'index.html', name: 'CARDS', render: renderIndexCards },
  { file: 'index.html', name: 'PROGRESS', render: renderModuleOptions },
  { file: 'start/index.html', name: 'START', render: renderStart },
  { file: 'route/index.html', name: 'ROUTE', render: renderRoute },
  { file: 'knowledge/index.html', name: 'KNOWLEDGE', render: renderKnowledge },
  { file: 'knowledge/index.html', name: 'GUIDE', render: renderGuide },
];

const report = [];
for (const block of BLOCKS) {
  const file = join(ROOT, block.file);
  let html;
  try {
    html = await readFile(file, 'utf8');
  } catch (e) {
    fail('缺少文件:' + block.file);
    continue;
  }
  const begin = '<!-- CATALOG:' + block.name + ':BEGIN -->';
  const end = '<!-- CATALOG:' + block.name + ':END -->';
  const startIdx = html.indexOf(begin);
  const endIdx = html.indexOf(end);
  if (startIdx < 0 || endIdx < 0 || endIdx < startIdx) {
    fail(block.file + ' 缺少标记 ' + begin + ' / ' + end);
    continue;
  }
  const body = block.render();
  const next = html.slice(0, startIdx + begin.length) + '\n' + body + '\n      ' + html.slice(endIdx);
  if (next !== html) {
    await writeFile(file, next, 'utf8');
    report.push('✓ ' + block.file + ' [' + block.name + '] 已更新');
  } else {
    report.push('= ' + block.file + ' [' + block.name + '] 无变化');
  }
}

// knowledge 卡片覆盖层样式:随构建同步,避免构建后卡片点击失效
const KB_CARDS_CSS = [
  '<style data-kbcards="1">',
  '.page .card{position:relative}',
  '.page .card .card-hit{position:absolute;inset:0;z-index:1;border-radius:12px;-webkit-tap-highlight-color:transparent}',
  '.page .card .card-hit:focus-visible{outline:2px solid #5eead4;outline-offset:2px}',
  '.page .card > *:not(.card-hit){position:relative;z-index:2;pointer-events:none}',
  '.page .card .kb-modules li a,.page .card .tagline a{position:relative;z-index:3;pointer-events:auto}',
  'html[data-theme="light"] .page .card .card-hit:focus-visible{outline-color:#0f766e}',
  '</style>',
].join('\n');
{
  const kbPath = join(ROOT, 'knowledge/index.html');
  let kbHtml = '';
  try {
    kbHtml = await readFile(kbPath, 'utf8');
  } catch (e) {
    fail('缺少文件:knowledge/index.html');
  }
  if (kbHtml) {
    const begin = '<style data-kbcards="1">';
    const end = '</style>';
    let next;
    if (kbHtml.indexOf(begin) >= 0) {
      const i = kbHtml.indexOf(begin);
      const j = kbHtml.indexOf(end, i);
      next = kbHtml.slice(0, i) + KB_CARDS_CSS + kbHtml.slice(j + end.length);
    } else {
      next = kbHtml.replace('</head>', KB_CARDS_CSS + '\n</head>');
    }
    if (next !== kbHtml) {
      await writeFile(kbPath, next, 'utf8');
      report.push('✓ knowledge/index.html [KB-CARDS] 已更新');
    } else {
      report.push('= knowledge/index.html [KB-CARDS] 无变化');
    }
  }
}

if (failures.length) {
  console.error('目录数据校验失败:');
  for (const f of failures) console.error('  ✗ ' + f);
  process.exit(1);
}

console.log(report.join('\n'));
console.log('----------------------------------------');
console.log('✓ 主题卡 ' + cards.length + ' 张 / 学科模块 ' + modules.length + ' 个 / 标签 ' + tags.length + ' 个 / 阶段 ' + phases.length + ' 个');
console.log('✓ 模块覆盖 ' + usedModules.size + '/' + modules.length + ';重复模块 0;重复卡 0');
for (const phase of phases) {
  console.log('  · ' + phase.name + ': ' + sortedCards(phase.id).length + ' 卡 / ' + moduleCountByPhase(phase.id) + ' 模块');
}
console.log('✓ 数据唯一性与标记校验通过');
