#!/usr/bin/env node
/**
 * build-search-index.mjs — 构建期生成跨站搜索索引(纯静态,无需后端)
 *
 * 输入:
 *   - docs/inventory.json(存在时使用;仅本地盘点产物,已被 .gitignore)
 *   - 否则回退到已提交的 data/search-index-*.json(clean checkout 也能重建)
 *   - content/topics/*.json(专题源,包含别名、错误问法、章节与真实锚点)
 * 输出:
 *   - data/search-index.json(manifest:站点、学科、条目数)
 *   - data/search-index-<site>.json(按站点分片)
 *
 * 用法:node scripts/build-search-index.mjs
 * 退出码:0 成功;1 缺少输入或格式错误。
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const INVENTORY = join(ROOT, 'docs', 'inventory.json');
const DATA_DIR = join(ROOT, 'data');
const OUT = join(DATA_DIR, 'search-index.json');
const TOPIC_DIR = join(ROOT, 'content', 'topics');
const CATALOG = join(ROOT, 'shared', 'site-catalog.json');

const SIX = new Set(['linux', 'mcu', 'analog', 'ml', 'ros', 'rtos']);
const FALLBACK_SUBJECT_NAMES = {
  foundations: '工程基础',
  projects: '项目实战',
  directions: '方向专题',
  tools: '工具与资料',
  start: '从零起点',
  platform: '平台',
  terminal: '终端命令行',
};
const TYPE_NAMES = {
  lesson: '课程',
  lab: '实验',
  quiz: '题目',
  case: '案例',
  glossary: '术语',
  module: '模块',
  page: '页面',
  topic: '专题',
  keyword: '关键词',
};

/* ---------- 规范化 ---------- */

/** 文本规范化:NFKC(全角→半角)、去零宽、压缩空白、小写;保留 * & >> [ ] / 等符号。 */
function normalizeText(value) {
  return String(value == null ? '' : value)
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** 路由规范化:去重复斜杠、去尾部斜杠(站点根除外)、保留 #锚点;兼容尾斜杠重复落点。 */
function normalizeRoute(route) {
  let s = String(route == null ? '' : route).trim().replace(/\\/g, '/');
  if (!s) return '';
  s = s.replace(/\/{2,}/g, '/');
  const hashIndex = s.indexOf('#');
  let path = hashIndex >= 0 ? s.slice(0, hashIndex) : s;
  const hash = hashIndex >= 0 ? s.slice(hashIndex + 1) : '';
  path = path.split('?')[0].replace(/\/+$/, '') || '/';
  // 站点根保留尾斜杠(如 /linux/);带锚点的目录页也保留尾斜杠(如 /c/quickstart/#for),否则静态服务会把 /c/quickstart 当文件。
  if (path !== '/' && (hash || path.split('/').filter(Boolean).length === 1)) path += '/';
  return hash ? path + '#' + hash : path;
}
function pathOf(route) {
  return normalizeRoute(route).split('#')[0];
}
function routeHasHash(route) {
  return normalizeRoute(route).includes('#');
}

/* ---------- 学科标签 ---------- */

let catalogModules = [];
try {
  if (existsSync(CATALOG)) {
    const catalog = JSON.parse(readFileSync(CATALOG, 'utf8'));
    catalogModules = Array.isArray(catalog.modules) ? catalog.modules : [];
  }
} catch (e) {
  console.warn('学科目录读取失败,使用回退标签:', e.message);
}
const catalogBySlug = new Map(catalogModules.map((m) => [m.slug, m]));
const catalogByPrefix = new Map();
for (const m of catalogModules) {
  const prefix = String(m.href || '').replace(/^\/+|\/+$/g, '');
  if (prefix) catalogByPrefix.set(prefix, m.slug);
}

function subjectNameOf(subject, fallback) {
  if (SIX.has(subject)) {
    const m = catalogBySlug.get(subject);
    return m ? m.name : fallback || subject;
  }
  const m = catalogBySlug.get(subject);
  if (m) return m.name;
  if (FALLBACK_SUBJECT_NAMES[subject]) return FALLBACK_SUBJECT_NAMES[subject];
  return fallback || subject;
}

/** 从路由首段推断学科;六个 React 站使用站点 slug。 */
function subjectFromRoute(route, siteSlug) {
  if (siteSlug && SIX.has(siteSlug)) return siteSlug;
  const first = normalizeRoute(route).replace(/^\/+/, '').split(/[/#]/)[0];
  if (!first) return siteSlug || 'platform';
  return catalogByPrefix.get(first) || first;
}

function typeNameOf(type) {
  return TYPE_NAMES[type] || type || '条目';
}

function makeSearchText(fields) {
  return normalizeText(fields.filter(Boolean).join(' '));
}

/* ---------- 输入:inventory 优先,缺失时回退到已提交分片 ---------- */

function loadBase() {
  if (existsSync(INVENTORY)) {
    let inv;
    try {
      inv = JSON.parse(readFileSync(INVENTORY, 'utf8'));
    } catch (e) {
      throw new Error('docs/inventory.json 解析失败:' + e.message);
    }
    const sites = Array.isArray(inv.sites) ? inv.sites : [];
    if (!sites.length) throw new Error('inventory.json 中没有 sites 数组');
    return { source: 'docs/inventory.json', sites, items: sites.flatMap((s) => (Array.isArray(s.items) ? s.items : [])) };
  }

  // clean checkout 没有 docs/ 时,从已提交的分片读取基础条目;专题会在后面重新生成。
  if (existsSync(OUT)) {
    let manifest;
    try { manifest = JSON.parse(readFileSync(OUT, 'utf8')); } catch { manifest = null; }
    const sites = [];
    const items = [];
    for (const s of (manifest && Array.isArray(manifest.sites) ? manifest.sites : [])) {
      const file = join(ROOT, String(s.url || '/data/search-index-' + s.slug + '.json').replace(/^\/+/, ''));
      if (!existsSync(file)) continue;
      try {
        const shard = JSON.parse(readFileSync(file, 'utf8'));
        const site = { slug: s.slug, name: s.name || s.slug, items: [] };
        sites.push(site);
        for (const it of (shard.items || [])) {
          // 旧分片里已有专题条目,统一由 content/topics 重生成,避免陈旧数据。
          if (it && it.type !== 'topic') { items.push(it); site.items.push(it); }
        }
      } catch { /* 跳过损坏分片 */ }
    }
    if (sites.length) return { source: 'data/search-index-*.json(回退)', sites, items };
  }
  throw new Error('缺少搜索输入:需要 docs/inventory.json 或已提交的 data/search-index-*.json');
}

/* ---------- 构建条目 ---------- */

function buildItems(base) {
  const raw = [];
  const baseSites = new Map();

  for (const site of base.sites) {
    const siteSlug = String(site.slug || '').trim();
    if (!siteSlug) continue;
    baseSites.set(siteSlug, site);
    const list = Array.isArray(site.items) ? site.items : [];
    for (const it of list) {
      if (!it || !it.title || !it.route) continue;
      const route = normalizeRoute(it.route);
      const subject = subjectFromRoute(route, siteSlug);
      const subjectName = subjectNameOf(subject, site.name || siteSlug);
      const type = String(it.type || 'page').toLowerCase();
      const section = String(it.section || it.title);
      const title = String(it.title);
      const aliases = Array.isArray(it.aliases) ? it.aliases.map(String) : [];
      const wrongQueries = Array.isArray(it.wrongQueries) ? it.wrongQueries.map(String) : [];
      const variants = Array.isArray(it.variants) ? it.variants.map(String) : [];
      raw.push({
        id: `${siteSlug}:${type}:${it.id || route}`,
        title,
        site: siteSlug,
        subject,
        subjectName,
        section,
        type,
        typeName: typeNameOf(type),
        route,
        aliases,
        wrongQueries,
        variants,
        summary: '',
        search: makeSearchText([title, section, subjectName, typeNameOf(type), ...aliases, ...wrongQueries, ...variants]),
      });
    }
  }

  let topicCount = 0;
  if (existsSync(TOPIC_DIR)) {
    const files = readdirSync(TOPIC_DIR).filter((f) => f.endsWith('.json'));
    for (const f of files) {
      let data;
      try { data = JSON.parse(readFileSync(join(TOPIC_DIR, f), 'utf8')); } catch { continue; }
      const subject = String(data.subject || f.replace(/\.json$/, ''));
      const subjectName = subjectNameOf(subject, data.title || subject);
      for (const t of data.topics || []) {
        if (!t || !t.topicId || !t.title || !Array.isArray(t.sourceRefs) || !t.sourceRefs[0]) continue;
        const route = normalizeRoute(t.sourceRefs[0]);
        if (!route) continue;
        const aliases = (Array.isArray(t.aliases) ? t.aliases : []).map(String);
        const wrongQueries = (Array.isArray(t.wrongQueries) ? t.wrongQueries : []).map(String);
        const variants = (Array.isArray(t.variants) ? t.variants : []).map(String);
        const section = String(t.section || t.title);
        const sitesForShard = SIX.has(subject) ? subject : 'platform';
        const type = 'topic';
        raw.push({
          id: 'topic:' + t.topicId,
          topicId: String(t.topicId),
          title: String(t.title),
          site: sitesForShard,
          subject,
          subjectName,
          section,
          type,
          typeName: typeNameOf(type),
          route,
          aliases,
          wrongQueries,
          variants,
          summary: String(t.summary || ''),
          search: makeSearchText([
            t.title,
            section,
            subjectName,
            typeNameOf(type),
            t.summary,
            ...aliases,
            ...wrongQueries,
            ...variants,
            ...(Array.isArray(t.appliesTo) ? t.appliesTo : []),
            ...(Array.isArray(t.platforms) ? t.platforms : []),
          ]),
        });
        topicCount++;
      }
    }
  }

  for (const site of base.sites) {
    const slug = String(site.slug || '').trim();
    if (!slug) continue;
    // 只为完全没有条目的站点补入口,避免空白分片。
    if (!raw.some((x) => x.site === slug)) {
      const subjectName = subjectNameOf(slug, site.name || slug);
      raw.push({
        id: `${slug}:site`,
        title: site.name || slug,
        site: slug,
        subject: slug,
        subjectName,
        section: '站点入口',
        type: 'page',
        typeName: '页面',
        route: normalizeRoute('/' + slug + '/'),
        aliases: [],
        wrongQueries: [],
        variants: [],
        summary: '',
        search: makeSearchText([site.name || slug, '站点入口', subjectName]),
      });
    }
  }

  const priority = { topic: 10, keyword: 8, lesson: 7, module: 6, lab: 6, page: 5, case: 4, glossary: 3, quiz: 2 };
  function better(a, b) {
    if (!b) return a;
    if (a.type === 'topic' && b.type !== 'topic') return a;
    if (b.type === 'topic' && a.type !== 'topic') return b;
    const pa = priority[a.type] || 0, pb = priority[b.type] || 0;
    if (pa !== pb) return pa > pb ? a : b;
    return a.search.length >= b.search.length ? a : b;
  }

  // 1) 同规范化 route + 同标题:保留更权威的条目(典型:设备树 lesson/topic 尾斜杠)
  const byTitle = new Map();
  let sameTitleRemoved = 0;
  for (const it of raw) {
    const key = it.route + '|' + normalizeText(it.title);
    if (!byTitle.has(key)) byTitle.set(key, it);
    else {
      byTitle.set(key, better(byTitle.get(key), it));
      sameTitleRemoved++;
    }
  }
  let items = [...byTitle.values()];

  // 2) 同 route 的 keyword 与 topic:keyword 是旧检索补丁,专题已覆盖时移除 keyword。
  const byRoute = new Map();
  for (const it of items) {
    if (!byRoute.has(it.route)) byRoute.set(it.route, []);
    byRoute.get(it.route).push(it);
  }
  const keep = [];
  let keywordRemoved = 0;
  for (const list of byRoute.values()) {
    const hasTopic = list.some((it) => it.type === 'topic');
    for (const it of list) {
      if (hasTopic && it.type === 'keyword') { keywordRemoved++; continue; }
      keep.push(it);
    }
  }
  items = keep;

  // 3) 稳定排序:站点 → 学科 → route,便于分片和调试。
  items.sort((a, b) => (a.site + '|' + a.subject + '|' + a.route).localeCompare(b.site + '|' + b.subject + '|' + b.route));

  return { items, topicCount, sameTitleRemoved, keywordRemoved, baseSites };
}

/* ---------- 输出 ---------- */

function main() {
  let base;
  try { base = loadBase(); } catch (e) { console.error(e.message); process.exit(1); }

  const built = buildItems(base);
  const items = built.items;
  if (!items.length) { console.error('没有可生成的条目'); process.exit(1); }

  const bySite = {}, byType = {}, subjects = new Map();
  for (const it of items) {
    bySite[it.site] = (bySite[it.site] || 0) + 1;
    byType[it.type] = (byType[it.type] || 0) + 1;
    const s = subjects.get(it.subject) || { key: it.subject, name: it.subjectName, count: 0 };
    s.count++;
    subjects.set(it.subject, s);
  }
  const subjectList = [...subjects.values()].sort((a, b) => {
    const order = ['foundations', 'projects', 'directions', 'start', 'platform', 'tools'];
    const ia = order.indexOf(a.key), ib = order.indexOf(b.key);
    if (ia >= 0 || ib >= 0) return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
    return a.name.localeCompare(b.name, 'zh-CN');
  });

  // 展示口径来自 shared/site-catalog.json 的 24 个模块;subjects 仍保留供内部计数。
  const moduleList = catalogModules.map((m) => ({
    key: m.slug,
    name: m.name,
    href: m.href,
    phase: m.phase || '',
    count: (subjects.get(m.slug) || {}).count || 0,
  }));
  const generatedAt = new Date().toISOString();
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  const manifest = {
    generatedAt,
    source: base.source + ' + content/topics/*.json',
    count: items.length,
    moduleCount: moduleList.length,
    shards: true,
    sites: [...new Set([...base.sites.map((s) => s.slug), ...items.map((it) => it.site)])].map((slug) => ({
      slug,
      name: subjectNameOf(slug, (base.sites.find((s) => s.slug === slug) || {}).name || slug),
      count: bySite[slug] || 0,
      url: '/data/search-index-' + slug + '.json',
    })),
    modules: moduleList,
  };
  writeFileSync(OUT, JSON.stringify(manifest, null, 2) + '\n');
  for (const meta of manifest.sites) {
    const shard = {
      generatedAt,
      site: meta.slug,
      count: meta.count,
      items: items.filter((it) => it.site === meta.slug),
    };
    writeFileSync(join(DATA_DIR, 'search-index-' + meta.slug + '.json'), JSON.stringify(shard, null, 2) + '\n');
  }

  const removed = built.sameTitleRemoved + built.keywordRemoved;
  console.log(`✓ 搜索索引已生成:${OUT}`);
  console.log(`  输入:${base.source} + content/topics/*.json`);
  console.log(`  条目总数:${items.length}(专题 ${built.topicCount} 条)`);
  console.log(`  重复落点移除:${removed}(同标题同 route ${built.sameTitleRemoved} + 旧 keyword 被专题取代 ${built.keywordRemoved})`);
  console.log(`  模块数:${moduleList.length}(目录口径,不把项目/平台分类算成学科)`);
  console.log(`  按站:${Object.entries(bySite).map(([k, v]) => `${k}=${v}`).join(' ')}`);
  console.log(`  按内容分组(内部计数,非模块口径):${subjectList.map((s) => `${s.key}=${s.count}`).join(' ')}`);
  console.log(`  按类型:${Object.entries(byType).map(([k, v]) => `${k}=${v}`).join(' ')}`);
}

main();
