#!/usr/bin/env node
/**
 * build-knowledge-graph.mjs — 从 content/topics 的 prereq 生成 /knowledge/graph/graph.json
 *
 * 节点:每个 topic(含 title/kind/subject/module/level/href/summary);
 * 边:prerequisite(前置→后续)、contains(模块→节点);
 * 模块:shared/site-catalog.json 的 24 个模块;
 * 三条验收链在这里校验,缺节点/缺边/成环直接退出 1。
 *
 * 用法:node scripts/build-knowledge-graph.mjs
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOPIC_DIR = join(ROOT, 'content', 'topics');
const CATALOG = join(ROOT, 'shared', 'site-catalog.json');
const OUT_DIR = join(ROOT, 'knowledge', 'graph');
const OUT = join(OUT_DIR, 'graph.json');

const CHAINS = [
  { id: 'linux-c-for-array', title: 'Linux 终端 → C 语法 → for → 数组 → 顺序表插入',
    nodes: ['terminal.bash', 'c.syntax', 'c.for', 'c.array', 'ds.array-insert'] },
  { id: 'sample-adc-queue-frame', title: '定时采样 → ADC → 队列 → 帧 → M3 → M4',
    nodes: ['emb.timed-sampling', 'emb.adc-count', 'rtos.queue', 'emb.m1-frame', 'project.m3', 'project.m4'] },
  { id: 'clock-digital-state-lqr', title: '时钟 → 数字控制 → 状态空间 → LQR',
    nodes: ['dg.clock', 'ct.digital-control', 'ct.state-space', 'ct.lqr'] },
];

function normalizeRoute(route) {
  let s = String(route == null ? '' : route).trim().replace(/\\/g, '/');
  if (!s) return '';
  s = s.replace(/\/{2,}/g, '/');
  const hi = s.indexOf('#');
  let path = hi >= 0 ? s.slice(0, hi) : s;
  const hash = hi >= 0 ? s.slice(hi + 1) : '';
  path = path.split('?')[0].replace(/\/+$/, '') || '/';
  if (path !== '/' && (hash || path.split('/').filter(Boolean).length === 1)) path += '/';
  return hash ? path + '#' + hash : path;
}

let catalog = { modules: [] };
try { catalog = JSON.parse(readFileSync(CATALOG, 'utf8')); } catch (e) {
  console.error('读取 shared/site-catalog.json 失败:', e.message); process.exit(1);
}
const modules = Array.isArray(catalog.modules) ? catalog.modules : [];
const moduleSlugs = new Set(modules.map((m) => m.slug));

const files = readdirSync(TOPIC_DIR).filter((f) => f.endsWith('.json')).sort();
const byId = new Map();
for (const f of files) {
  let data;
  try { data = JSON.parse(readFileSync(join(TOPIC_DIR, f), 'utf8')); } catch (e) {
    console.error('解析专题失败:', f, e.message); process.exit(1);
  }
  for (const t of (data.topics || [])) {
    if (!t.topicId) { console.error('缺少 topicId:', f); process.exit(1); }
    if (byId.has(t.topicId)) { console.error('topicId 重复:', t.topicId); process.exit(1); }
    byId.set(t.topicId, { ...t, _subject: data.subject, _file: f });
  }
}

for (const [id, t] of byId) {
  for (const p of (t.prereq || [])) {
    if (!byId.has(p)) { console.error(`先修不存在:${id} -> ${p}`); process.exit(1); }
  }
}

// DFS 判环并计算最长先修层级
const levelMemo = new Map();
const state = new Map();
function levelOf(id) {
  if (levelMemo.has(id)) return levelMemo.get(id);
  if (state.get(id) === 1) { console.error('先修成环,节点:', id); process.exit(1); }
  state.set(id, 1);
  let level = 0;
  for (const p of (byId.get(id).prereq || [])) level = Math.max(level, levelOf(p) + 1);
  state.set(id, 2);
  levelMemo.set(id, level);
  return level;
}
for (const id of byId.keys()) levelOf(id);

const nodes = [];
const edges = [];
const successors = new Map();
for (const [id, t] of byId) {
  const subject = String(t._subject || 'platform');
  const module = moduleSlugs.has(subject) ? subject : subject;
  const moduleMeta = modules.find((m) => m.slug === module);
  const href = normalizeRoute((t.sourceRefs || [])[0] || '');
  if (!href) { console.error('缺少 sourceRefs:', id); process.exit(1); }
  const prereq = Array.isArray(t.prereq) ? t.prereq : [];
  nodes.push({
    id,
    type: t.kind || 'topic',
    title: t.title,
    subject,
    module,
    moduleName: moduleMeta ? moduleMeta.name : (subject === 'projects' ? '项目实战' : subject),
    level: levelMemo.get(id) || 0,
    href,
    summary: t.summary || '',
    section: t.section || '',
    prereq,
    aliases: Array.isArray(t.aliases) ? t.aliases : [],
  });
  for (const p of prereq) {
    edges.push({ from: p, to: id, type: 'prerequisite' });
    if (!successors.has(p)) successors.set(p, []);
    successors.get(p).push(id);
  }
}
for (const n of nodes) n.successors = successors.get(n.id) || [];

// 模块包含边(只对 24 模块)
for (const n of nodes) {
  if (moduleSlugs.has(n.module)) edges.push({ from: 'module:' + n.module, to: n.id, type: 'contains' });
}

// 校验三条验收链
const chainData = [];
for (const chain of CHAINS) {
  const steps = [];
  for (let i = 0; i < chain.nodes.length; i++) {
    const id = chain.nodes[i];
    const t = byId.get(id);
    if (!t) { console.error(`链条缺少节点:${chain.id} -> ${id}`); process.exit(1); }
    if (i > 0 && !(t.prereq || []).includes(chain.nodes[i - 1])) {
      console.error(`链条缺少边:${chain.id} -> ${chain.nodes[i - 1]} => ${id}`); process.exit(1);
    }
    steps.push({
      id,
      title: t.title,
      href: normalizeRoute((t.sourceRefs || [])[0] || ''),
      section: t.section || '',
    });
  }
  chainData.push({ id: chain.id, title: chain.title, nodes: chain.nodes, steps });
}

const moduleCounts = {};
for (const n of nodes) moduleCounts[n.module] = (moduleCounts[n.module] || 0) + 1;
const moduleData = modules.map((m) => ({
  id: 'module:' + m.slug,
  slug: m.slug,
  name: m.name,
  href: normalizeRoute(m.href || ('/' + m.slug + '/')),
  phase: m.phase || '',
  count: moduleCounts[m.slug] || 0,
}));

const graph = {
  meta: {
    generatedAt: new Date().toISOString(),
    source: 'content/topics/*.json',
    moduleCount: moduleData.length,
    nodeCount: nodes.length,
    edgeCount: edges.length,
    prerequisiteCount: edges.filter((e) => e.type === 'prerequisite').length,
    chainCount: chainData.length,
  },
  modules: moduleData,
  nodes,
  edges,
  chains: chainData,
};

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT, JSON.stringify(graph, null, 2) + '\n');
console.log(`✓ 知识图谱已生成:${OUT}`);
console.log(`  节点:${nodes.length} topics;模块:${moduleData.length};边:${edges.length}(先修 ${edges.filter((e) => e.type === 'prerequisite').length})`);
for (const c of chainData) console.log(`  链 ${c.id}:${c.title}`);
