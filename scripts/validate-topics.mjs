#!/usr/bin/env node
/**
 * validate-topics.mjs — 校验 content/topics/*.json
 *
 * 检查:
 *  - schema / subject / topics 基本结构;
 *  - topicId 全局唯一、title/kind/summary 非空;
 *  - sourceRefs 指向真实文件与真实 HTML 锚点;
 *  - aliases/variants/wrongQueries 为字符串数组;
 *  - prereq 跨文件可解析,且全局无环(知识图谱同源)。
 *
 * 用法:node scripts/validate-topics.mjs
 * 退出码:0 通过;1 有 errors(警告不阻断)。
 */
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const DIR = join(ROOT, 'content/topics');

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

function routeToFile(route) {
  const clean = normalizeRoute(route).split('#')[0];
  if (clean === '/') return join(ROOT, 'index.html');
  return join(ROOT, clean.slice(1), 'index.html');
}

let errors = 0, warnings = 0, topicCount = 0, fileCount = 0;
const globalById = new Map();
const files = (await readdir(DIR)).filter((f) => f.endsWith('.json')).sort();

for (const f of files) {
  fileCount++;
  let data;
  try {
    data = JSON.parse(await readFile(join(DIR, f), 'utf8'));
  } catch (e) {
    console.log('[ERR]', f, 'JSON 解析失败:', e.message);
    errors++;
    continue;
  }
  if (data.schema !== 'topic-v1') {
    console.log('[ERR]', f, 'schema 应为 topic-v1,实际:', data.schema);
    errors++;
  }
  if (!data.subject || typeof data.subject !== 'string') {
    console.log('[ERR]', f, '缺少 subject');
    errors++;
  }
  if (!Array.isArray(data.topics)) {
    console.log('[ERR]', f, '缺少 topics 数组');
    errors++;
    continue;
  }

  const ids = new Set();
  for (const t of data.topics) {
    topicCount++;
    if (!t || typeof t !== 'object') { console.log('[ERR]', f, 'topic 不是对象'); errors++; continue; }
    if (!t.topicId || typeof t.topicId !== 'string') {
      console.log('[ERR]', f, 'missing topicId');
      errors++;
      continue;
    }
    if (ids.has(t.topicId)) {
      console.log('[ERR]', f, 'duplicate topicId:', t.topicId);
      errors++;
    }
    if (globalById.has(t.topicId)) {
      console.log('[ERR]', f, 'topicId 在其它文件重复:', t.topicId, '已存在于', globalById.get(t.topicId).file);
      errors++;
    }
    ids.add(t.topicId);
    globalById.set(t.topicId, { file: f, topic: t });

    if (!t.title || typeof t.title !== 'string') {
      console.log('[ERR]', f, t.topicId, 'missing title');
      errors++;
    }
    if (!t.kind || typeof t.kind !== 'string') {
      console.log('[ERR]', f, t.topicId, 'missing kind');
      errors++;
    }
    if (!t.summary || typeof t.summary !== 'string') {
      console.log('[ERR]', f, t.topicId, 'missing summary');
      errors++;
    }
    for (const key of ['aliases', 'variants', 'wrongQueries', 'appliesTo', 'platforms']) {
      if (key in t) {
        if (!Array.isArray(t[key]) || t[key].some((x) => typeof x !== 'string')) {
          console.log('[ERR]', f, t.topicId, key + ' 应为字符串数组');
          errors++;
        }
      }
    }
    if ('section' in t && (typeof t.section !== 'string' || !t.section.trim())) {
      console.log('[ERR]', f, t.topicId, 'section 应为非空字符串');
      errors++;
    }
    if (!Array.isArray(t.prereq) && 'prereq' in t) {
      console.log('[ERR]', f, t.topicId, 'prereq 应为数组');
      errors++;
    }
    if (!Array.isArray(t.sourceRefs) || !t.sourceRefs.length) {
      console.log('[ERR]', f, t.topicId, 'missing sourceRefs');
      errors++;
      continue;
    }

    const seenRefs = new Set();
    for (const ref of t.sourceRefs) {
      if (typeof ref !== 'string' || !ref.startsWith('/')) {
        console.log('[ERR]', f, t.topicId, 'sourceRef 必须是以 / 开头的站内路由:', ref);
        errors++;
        continue;
      }
      const normalized = normalizeRoute(ref);
      if (seenRefs.has(normalized)) {
        console.log('[WARN]', f, t.topicId, '同一 topic 内重复 sourceRef(去尾斜杠后):', ref);
        warnings++;
      }
      seenRefs.add(normalized);
      const file = routeToFile(ref);
      if (!existsSync(file)) {
        console.log('[ERR]', f, t.topicId, 'sourceRef missing file:', ref);
        errors++;
        continue;
      }
      const frag = normalized.includes('#') ? normalized.split('#')[1] : '';
      if (frag) {
        const html = await readFile(file, 'utf8');
        if (!html.includes('id="' + frag + '"') && !html.includes("id='" + frag + "'")) {
          console.log('[WARN]', f, t.topicId, 'fragment not found in file:', ref);
          warnings++;
        }
      }
    }
  }
}

// 跨文件先修解析
for (const [id, rec] of globalById) {
  for (const p of (Array.isArray(rec.topic.prereq) ? rec.topic.prereq : [])) {
    if (!globalById.has(p)) {
      console.log('[ERR]', rec.file, id, 'prereq not defined:', p);
      errors++;
    }
  }
}

// 全局有向无环检查(知识图谱同源)
const state = new Map();
const visit = (id, stack) => {
  if (state.get(id) === 1) {
    console.log('[ERR]', 'cycle:', stack.concat(id).join(' -> '));
    errors++;
    return;
  }
  if (state.get(id) === 2) return;
  state.set(id, 1);
  for (const p of (globalById.get(id)?.topic.prereq || [])) {
    if (globalById.has(p)) visit(p, stack.concat(id));
  }
  state.set(id, 2);
};
for (const id of globalById.keys()) visit(id, []);

console.log(`topics: ${topicCount} topics in ${fileCount} files; errors: ${errors}; warnings: ${warnings}`);
process.exit(errors ? 1 : 0);
