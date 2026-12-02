#!/usr/bin/env node
/**
 * audit-wps.mjs — read-only acceptance audit (does not modify site files).
 * Checks: workbench cards, 24 module URLs, h1, internal broken links,
 * 390px overflow via Chrome/CDP, theme toggles/focus outline, baseline search terms.
 * Output: machine-readable JSON on stdout.
 * Usage: node scripts/audit-wps.mjs
 */
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFile, rm } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EXPECTED_CARDS = 30;
const EXPECT_THEME_TOGGLE = false; /* 2026-12-02 UI 决策:去掉浅/深切换,固定单主题 */
const EXTRA_MODULE = '/terminal/';
const TERMS = ['for', 'if', 'const int *', '二叉树', '逻辑门', 'PowerShell', '设备树'];
const EXPECTED_CARD_ROUTES = [
  '/embedded/', '/terminal/', '/c/', '/python/', '/electrotech/', '/digital/', '/analog/', '/ds/',
  '/mcu/', '/rtos/', '/linux-user/', '/linux-build/', '/linux/', '/network/', '/pcb/', '/control/',
  '/motion-control/', '/robot-sensors/', '/ros/', '/cv/', '/ml/', '/deep-learning/', '/edge-ai/', '/embodied-ai/', '/signals-systems/', '/power-electronics/', '/motor-drive/', '/rf-high-frequency/', '/emc-risk/', '/emc-test-cases/',
];
const CHROME_CANDIDATES = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8',
};

function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}
function normRoute(route) {
  try {
    const u = new URL(String(route), 'http://local');
    let p = u.pathname;
    if (!p.startsWith('/')) p = '/' + p;
    if (!p.endsWith('/') && !extname(p)) p += '/';
    return p;
  } catch {
    return String(route);
  }
}
function loadModules() {
  const catalog = readJson(join(ROOT, 'shared/site-catalog.json'));
  const catalogRoutes = (Array.isArray(catalog.modules) ? catalog.modules : (catalog.sites || [])).map((s) => normRoute(s.href)).filter(Boolean);
  const modules = [];
  const seen = new Set();
  for (const route of [...catalogRoutes, EXTRA_MODULE]) {
    if (!seen.has(route)) { seen.add(route); modules.push(route); }
  }
  return { modules, catalogCount: catalogRoutes.length };
}
function serve(root) {
  const server = createServer(async (req, res) => {
    try {
      const u = new URL(req.url, 'http://127.0.0.1');
      let pathname = decodeURIComponent(u.pathname);
      if (pathname.endsWith('/')) pathname += 'index.html';
      let file = resolve(root, '.' + pathname);
      if (!file.startsWith(root) || !existsSync(file)) {
        const notFound = join(root, '404.html');
        const body = existsSync(notFound) ? await readFile(notFound) : Buffer.from('404');
        res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
        res.end(body);
        return;
      }
      if (!extname(file) && existsSync(join(file, 'index.html'))) file = join(file, 'index.html');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      if (!res.headersSent) { res.writeHead(500); res.end('audit server error'); }
      else { try { res.end(); } catch { /* noop */ } }
    }
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}
async function httpStatus(base, route) {
  try {
    const r = await fetch(base + route, { redirect: 'manual' });
    await r.arrayBuffer();
    return r.status;
  } catch {
    return 0;
  }
}
function stripTags(s) {
  return String(s).replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
function routeFile(route) {
  const clean = route.split('#')[0].split('?')[0];
  if (clean === '/') return join(ROOT, 'index.html');
  if (clean.endsWith('/')) return join(ROOT, clean.slice(1), 'index.html');
  return join(ROOT, clean.slice(1));
}
function staticInfo(route) {
  const file = routeFile(route);
  if (!existsSync(file)) return null;
  const html = readFileSync(file, 'utf8');
  return {
    route,
    h1: [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1])).filter(Boolean),
    hrefs: [...html.matchAll(/\shref=["']([^"']+)["']/gi)].map((m) => m[1]),
    toggles: (html.match(/data-theme-toggle/g) || []).length,
  };
}
function normalizeHref(href, base, currentPath) {
  try {
    const u = new URL(href, base + currentPath);
    if (u.origin !== new URL(base).origin || !u.pathname.startsWith('/')) return null;
    return u.pathname;
  } catch {
    return null;
  }
}
function chooseCourse(links, moduleRoute, base) {
  const out = [];
  for (const href of links || []) {
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:')) continue;
    const p = normalizeHref(href, base, moduleRoute);
    if (!p || p === moduleRoute || !p.startsWith(moduleRoute)) continue;
    if (['/route/', '/knowledge/', '/labs/', '/projects/', '/tools/', '/search/'].some((x) => p.startsWith(x))) continue;
    out.push(p.endsWith('/') ? p : p + '/');
  }
  return [...new Set(out)].sort((a, b) => a.length - b.length || a.localeCompare(b))[0] || null;
}
function connectCdp(wsUrl) {
  return new Promise((ok, bad) => {
    const ws = new WebSocket(wsUrl);
    const pending = new Map();
    const handlers = [];
    let id = 1, opened = false;
    ws.addEventListener('open', () => {
      opened = true;
      ok({
        send(method, params) {
          return new Promise((r, j) => {
            const n = id++;
            pending.set(n, { r, j });
            ws.send(JSON.stringify({ id: n, method, params: params || {} }));
          });
        },
        on(method, fn) { handlers.push([method, fn]); },
        close() { try { ws.close(); } catch { /* noop */ } },
      });
    });
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const p = pending.get(msg.id); pending.delete(msg.id);
        if (msg.error) p.j(new Error(msg.error.message)); else p.r(msg.result);
        return;
      }
      if (msg.method) for (const [m, fn] of handlers) if (m === msg.method) fn(msg.params);
    });
    ws.addEventListener('error', () => { if (!opened) bad(new Error('CDP WebSocket 连接失败')); });
    ws.addEventListener('close', () => {
      for (const p of pending.values()) p.j(new Error('CDP 连接已关闭'));
      pending.clear();
    });
  });
}
async function findTarget(profileDir, timeoutMs = 20000) {
  const pf = join(profileDir, 'DevToolsActivePort');
  const deadline = Date.now() + timeoutMs;
  let port = 0;
  while (Date.now() < deadline) {
    if (existsSync(pf)) {
      const c = await readFile(pf, 'utf8').catch(() => '');
      const first = c.split(/\r?\n/)[0].trim();
      if (/^\d+$/.test(first)) { port = Number(first); break; }
    }
    await sleep(80);
  }
  if (!port) throw new Error('DevToolsActivePort 未出现');
  while (Date.now() < deadline) {
    try {
      const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
      const target = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
      if (target) return target;
    } catch { /* retry */ }
    await sleep(80);
  }
  throw new Error('未找到 Chrome target');
}
async function startChrome() {
  const profileDir = join(tmpdir(), 'audit-wps-chrome-' + process.pid + '-' + Date.now());
  const chrome = spawn(CHROME_CANDIDATES[0], ['--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-sandbox',
    '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--mute-audio',
    '--window-size=1280,900', '--remote-debugging-port=0', '--user-data-dir=' + profileDir, 'about:blank'],
  { stdio: ['ignore', 'ignore', 'pipe'] });
  let stderr = '';
  chrome.stderr.on('data', (c) => { if (stderr.length < 2000) stderr += c.toString(); });
  const target = await findTarget(profileDir);
  const client = await connectCdp(target.webSocketDebuggerUrl);
  await client.send('Runtime.enable');
  await client.send('Page.enable');
  return {
    client,
    close() {
      try { client.close(); } catch { /* noop */ }
      try { chrome.kill('SIGKILL'); } catch { /* noop */ }
      rm(profileDir, { recursive: true, force: true }).catch(() => {});
    },
    stderr: () => stderr,
  };
}
async function evaluate(client, expression) {
  const deadline = Date.now() + 15000;
  let last;
  while (Date.now() < deadline) {
    try {
      const r = await client.send('Runtime.evaluate', { expression, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) last = new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      else return r.result ? r.result.value : undefined;
    } catch (e) { last = e; }
    await sleep(120);
  }
  throw last || new Error('evaluate 超时');
}
async function viewport(client, width, height) {
  await client.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
}
async function navigate(client, url) {
  await client.send('Page.navigate', { url });
  for (let i = 0; i < 60; i++) {
    try {
      const v = await evaluate(client, '({ ready: document.readyState, h1: document.querySelectorAll("h1").length })');
      if (v && v.ready === 'complete' && (v.h1 > 0 || i > 8)) return;
    } catch { /* navigation context */ }
    await sleep(100);
  }
}
async function pageInfo(client) {
  return evaluate(client, '(() => ({ path: location.pathname, title: document.title, h1: Array.from(document.querySelectorAll("h1")).map(e => e.textContent.trim()).filter(Boolean), links: Array.from(document.querySelectorAll("a[href]")).map(a => a.getAttribute("href")), theme: document.documentElement.dataset.theme || null, toggles: document.querySelectorAll("[data-theme-toggle]").length, innerWidth: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }))()');
}
async function keyboardFocusTheme(client) {
  await evaluate(client, 'document.activeElement && document.activeElement.blur(); document.body.tabIndex = -1; document.body.focus();');
  for (let i = 0; i < 40; i++) {
    await client.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    await client.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 });
    const r = await evaluate(client, '(() => { const a = document.activeElement; const b = document.querySelector("[data-theme-toggle]"); if (!a || !b || a !== b) return { matched: false }; const cs = getComputedStyle(b); return { matched: true, active: true, focusVisible: b.matches(":focus-visible"), outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor, boxShadow: cs.boxShadow }; })()');
    if (r && r.matched) return { ...r, method: 'keyboard-tab' };
  }
  return null;
}
async function themeAndFocus(client) {
  const programmatic = await evaluate(client, '(() => { const b = document.querySelector("[data-theme-toggle]"); if (!b) return { toggles: 0 }; b.focus(); const cs = getComputedStyle(b); return { toggles: 1, before: document.documentElement.dataset.theme || null, focus: { active: document.activeElement === b, focusVisible: b.matches(":focus-visible"), outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor, boxShadow: cs.boxShadow } }; })()');
  if (!programmatic.toggles) return programmatic;
  const keyboardFocus = await keyboardFocusTheme(client);
  const clickResult = await evaluate(client, '(() => { const b = document.querySelector("[data-theme-toggle]"); const before = document.documentElement.dataset.theme || null; b.click(); const after = document.documentElement.dataset.theme || null; b.click(); const afterSecond = document.documentElement.dataset.theme || null; return { before, after, afterSecond, bothThemes: after !== before && afterSecond === before }; })()');
  return { toggles: 1, ...clickResult, focus: keyboardFocus || programmatic.focus, focus_method: keyboardFocus ? 'keyboard-tab' : 'programmatic-focus' };
}
async function mobileInfo(client) {
  await viewport(client, 390, 844);
  await sleep(220);
  const info = await evaluate(client, '(() => ({ path: location.pathname, innerWidth: innerWidth, scrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body ? document.body.scrollWidth : null }))()');
  await viewport(client, 1280, 900);
  return { ...info, overflow: info.scrollWidth > info.innerWidth + 1 || info.bodyScrollWidth > info.innerWidth + 1 };
}
function registerExceptions(client, errors) {
  client.on('Runtime.exceptionThrown', (p) => errors.push('exception: ' + (p.exceptionDetails?.exception?.description || p.exceptionDetails?.text)));
  client.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') errors.push('console.error: ' + p.args.map((a) => a.value ?? a.description ?? '').join(' ')); });
  client.on('Log.entryAdded', (p) => { if (p.entry?.level === 'error' && !/favicon\.ico|Failed to load resource/.test(p.entry.text || '')) errors.push('log.error: ' + p.entry.text); });
}
function searchItems() {
  const file = join(ROOT, 'data/search-index.json');
  if (!existsSync(file)) return [];
  const manifest = JSON.parse(readFileSync(file, 'utf8'));
  if (Array.isArray(manifest.items)) return manifest.items;
  const items = [];
  for (const s of manifest.sites || []) {
    const shardFile = join(ROOT, String(s.url || '').replace(/^\//, ''));
    if (!existsSync(shardFile)) continue;
    try {
      const shard = JSON.parse(readFileSync(shardFile, 'utf8'));
      if (Array.isArray(shard.items)) items.push(...shard.items);
    } catch { /* skip */ }
  }
  return items.filter((it) => it && it.route && it.title);
}
function score(it, q) {
  let n = 0;
  const title = String(it.title || '').toLowerCase();
  const route = String(it.route || '').toLowerCase();
  if (title === q) n += 120;
  if (title.startsWith(q)) n += 50;
  if (title.includes(q)) n += 30;
  if (String(it.keywords || '').toLowerCase().includes(q)) n += 12;
  if (route === '/' + q || route === '/' + q + '/') n += 40;
  if (route.includes('/' + q)) n += 8;
  n += Math.min((route.match(/\//g) || []).length, 6) * 3;
  if (it.type === 'lesson' || it.type === 'lab' || it.type === 'module') n += 10;
  if (it.type === 'topic') n += 18;
  if (route.includes('#')) n += 15;
  if (it.type === 'page') n -= 6;
  return n;
}
function searchAudit(items) {
  return TERMS.map((term) => {
    const q = term.toLowerCase();
    const matches = items.filter((it) => (String(it.title || '') + ' ' + String(it.keywords || '') + ' ' + String(it.search || '') + ' ' + String((it.aliases || []).join(' ')) + ' ' + String((it.wrongQueries || []).join(' ')) + ' ' + String((it.variants || []).join(' ')) + ' ' + String(it.route || '') + ' ' + String(it.type || '')).toLowerCase().includes(q));
    matches.sort((a, b) => score(b, q) - score(a, q));
    // 与搜索页一致:按规范化 route 折叠,同课同锚点只保留一条
    const folded = [];
    const seenRoute = new Set();
    for (const it of matches) { const k = normRoute(it.route); if (seenRoute.has(k)) continue; seenRoute.add(k); folded.push(it); }
    const routes = new Map(), titles = new Map();
    for (const it of folded) {
      routes.set(it.route, (routes.get(it.route) || 0) + 1);
      titles.set(it.title, (titles.get(it.title) || 0) + 1);
    }
    return {
      term, matches: matches.length,
      first: folded[0] ? { route: folded[0].route, title: folded[0].title, type: folded[0].type, site: folded[0].site, score: score(folded[0], q) } : null,
      duplicate_routes: [...routes.entries()].filter(([, n]) => n > 1).map(([route, count]) => ({ route, count })),
      duplicate_titles: [...titles.entries()].filter(([, n]) => n > 1).map(([title, count]) => ({ title, count })),
      top: folded.slice(0, 5).map((it) => ({ route: it.route, title: it.title, type: it.type })),
    };
  });
}
function staticCards() {
  const file = join(ROOT, 'index.html');
  if (!existsSync(file)) return { count: 0, routes: [] };
  const html = readFileSync(file, 'utf8');
  const routes = [];
  for (const chunk of html.split(/<article\b/i).slice(1)) {
    const end = chunk.indexOf('</article>');
    const body = end >= 0 ? chunk.slice(0, end) : chunk;
    if (!/data-card=/.test(body) || !/class=["'][^"']*\bcard\b/.test(body)) continue;
    const m = body.match(/<h2[^>]*>[\s\S]*?<a[^>]*href=["']([^"']+)["']/i)
      || body.match(/class=["'][^"']*\bgo\b[^"']*["'][^>]*href=["']([^"']+)["']/i)
      || body.match(/href=["']([^"']+)["']/i);
    if (m) routes.push(normRoute(m[1]));
  }
  return { count: routes.length, routes };
}
async function runChrome(base, chrome, modules) {
  const client = chrome.client;
  const errors = [];
  registerExceptions(client, errors);
  const details = [];
  const linkSources = new Map();
  const mobilePages = [];
  await viewport(client, 1280, 900);
  await navigate(client, base + '/');
  const workbenchInfo = await pageInfo(client);
  const cardData = await evaluate(client, '(() => { const nodes = Array.from(document.querySelectorAll("#cards [data-card]")); return { count: nodes.length, routes: nodes.map((n) => { const a = n.querySelector("h2 a, .card-foot a.go, a[href]"); return a ? a.getAttribute("href") : null; }).filter(Boolean) }; })()');
  const cards = { count: cardData.count, routes: [...new Set(cardData.routes.map(normRoute))] };
  const workbenchTheme = await themeAndFocus(client);
  if (workbenchTheme.toggles) workbenchTheme.focus_ok = !!(workbenchTheme.focus && workbenchTheme.focus.active && workbenchTheme.focus.outlineStyle !== 'none' && parseFloat(workbenchTheme.focus.outlineWidth) > 0);
  const workbenchMobile = await mobileInfo(client);
  mobilePages.push({ route: '/', scope: 'workbench', ...workbenchMobile });
  for (const href of workbenchInfo.links) {
    const p = normalizeHref(href, base, '/');
    if (p) linkSources.set(p, '/');
  }
  for (const route of modules) {
    const status = await httpStatus(base, route);
    const item = { route, status, home_h1: [], home_h1_ok: false, course: null, theme: null, mobile: null };
    if (status === 200) {
      await navigate(client, base + route);
      const info = await pageInfo(client);
      item.home_h1 = info.h1;
      item.home_h1_ok = info.h1.length > 0;
      item.theme = await themeAndFocus(client);
      if (item.theme.toggles) item.theme.focus_ok = !!(item.theme.focus && item.theme.focus.active && item.theme.focus.outlineStyle !== 'none' && parseFloat(item.theme.focus.outlineWidth) > 0);
      item.mobile = await mobileInfo(client);
      mobilePages.push({ route, scope: 'home', ...item.mobile });
      const course = chooseCourse(info.links, route, base);
      if (course) {
        const cstatus = await httpStatus(base, course);
        await navigate(client, base + course);
        let ci = await pageInfo(client);
        if (!ci.h1 || ci.h1.length === 0) { await new Promise((r) => setTimeout(r, 600)); ci = await pageInfo(client); }
        item.course = { route: course, status: cstatus, h1: ci.h1, h1_ok: ci.h1.length > 0 };
        item.course.theme = await themeAndFocus(client);
        if (item.course.theme.toggles) item.course.theme.focus_ok = !!(item.course.theme.focus && item.course.theme.focus.active && item.course.theme.focus.outlineStyle !== 'none' && parseFloat(item.course.theme.focus.outlineWidth) > 0);
        item.course.mobile = await mobileInfo(client);
        mobilePages.push({ route: course, scope: 'course', module: route, ...item.course.mobile });
        for (const href of ci.links) {
          const p = normalizeHref(href, base, course);
          if (p) linkSources.set(p, course);
        }
      }
    } else {
      mobilePages.push({ route, scope: 'home', overflow: null, note: 'HTTP ' + status });
    }
    details.push(item);
  }
  const links = [...linkSources.keys()];
  const broken = [];
  for (const route of links.slice(0, 600)) {
    const status = await httpStatus(base, route);
    if (status !== 200) broken.push({ route, status, sources: [linkSources.get(route)].filter(Boolean) });
  }
  return {
    cards,
    details,
    workbenchTheme,
    linkAudit: { checked: Math.min(links.length, 600), total_unique: links.length, truncated: links.length > 600, broken: broken.length, broken_list: broken },
    mobileAudit: { method: 'chrome-cdp width=390 mobile=false', pages_checked: mobilePages.length, overflow_pages: mobilePages.filter((p) => p.overflow === true).map((p) => p.route), pages: mobilePages },
    errors,
  };
}
async function runStatic(base, moduleRoutes) {
  const cards = staticCards();
  const details = [];
  const linkSources = new Map();
  for (const route of moduleRoutes) {
    const status = await httpStatus(base, route);
    const info = status === 200 ? staticInfo(route) : null;
    const item = { route, status, home_h1: info ? info.h1 : [], home_h1_ok: !!(info && info.h1.length), course: null, theme: info ? { toggles: info.toggles, static: true } : null, mobile: null };
    if (info) {
      const course = chooseCourse(info.hrefs, route, base);
      if (course) {
        const ci = staticInfo(course);
        item.course = { route: course, h1: ci ? ci.h1 : [], h1_ok: !!(ci && ci.h1.length) };
      }
      for (const href of info.hrefs) {
        const p = normalizeHref(href, base, route);
        if (p) linkSources.set(p, route);
      }
    }
    details.push(item);
  }
  const links = [...linkSources.keys()];
  const broken = [];
  for (const route of links.slice(0, 600)) {
    const status = await httpStatus(base, route);
    if (status !== 200) broken.push({ route, status, sources: [linkSources.get(route)].filter(Boolean) });
  }
  return {
    cards,
    details,
    workbenchTheme: { toggles: staticInfo('/') ? staticInfo('/').toggles : 0, static: true },
    linkAudit: { checked: Math.min(links.length, 600), total_unique: links.length, truncated: links.length > 600, broken: broken.length, broken_list: broken },
    mobileAudit: { method: 'static-fallback(no Chrome/CDP)', pages_checked: 0, overflow_pages: [], pages: [], note: 'Chrome/CDP unavailable; 390px overflow not measured.' },
    errors: [],
  };
}
function buildSummary(cards, modules, details, linkAudit, mobileAudit, themeAudit, search, methods) {
  const homeItems = details.filter((d) => d.status === 200);
  const courseItems = details.filter((d) => d.course && d.course.status === 200);
  const courseNotFound = homeItems.filter((d) => !d.course).map((d) => d.route);
  const themeItems = details.filter((d) => d.theme && d.theme.toggles);
  const missingToggle = EXPECT_THEME_TOGGLE ? details.filter((d) => d.status === 200 && (!d.theme || !d.theme.toggles)).map((d) => d.route) : [];
  const missingCourseToggle = EXPECT_THEME_TOGGLE ? details.filter((d) => d.course && d.course.status === 200 && (!d.course.theme || !d.course.theme.toggles)).map((d) => d.course.route) : [];
  const focusFailures = details.filter((d) => d.theme && d.theme.toggles && d.theme.focus_ok === false).map((d) => d.route);
  const courseFocusFailures = details.filter((d) => d.course && d.course.theme && d.course.theme.toggles && d.course.theme.focus_ok === false).map((d) => d.course.route);
  const bothThemes = themeItems.every((d) => d.theme.bothThemes) && details.filter((d) => d.course && d.course.theme && d.course.theme.toggles).every((d) => d.course.theme.bothThemes);
  const duplicateTerms = search.filter((r) => r.duplicate_routes.length).map((r) => r.term);
  const missingFirst = search.filter((r) => !r.first).map((r) => r.term);
  const wbToggle = themeAudit.toggles || 0;
  const wbMissing = !EXPECT_THEME_TOGGLE ? [] : (wbToggle ? [] : ['/']);
  const wbFocusFailures = themeAudit.focus_ok === false ? ['/'] : [];
  const wbBothThemes = !EXPECT_THEME_TOGGLE ? true : (wbToggle ? themeAudit.bothThemes !== false : false);
  return {
    cards: {
      expected: EXPECTED_CARDS, actual: cards.count, ok: cards.count === EXPECTED_CARDS,
      missing_expected: EXPECTED_CARD_ROUTES.filter((r) => !cards.routes.includes(r)),
      extra_actual: cards.routes.filter((r) => !EXPECTED_CARD_ROUTES.includes(r)),
      actual_routes: cards.routes,
    },
    modules: {
      expected: modules.length, checked: details.length,
      http200: homeItems.length, ok: details.length === modules.length && homeItems.length === modules.length,
      missing: details.filter((d) => d.status !== 200).map((d) => ({ route: d.route, status: d.status })),
    },
    h1: {
      home_checked: homeItems.length, home_ok: homeItems.filter((d) => d.home_h1_ok).length,
      home_missing: homeItems.filter((d) => !d.home_h1_ok).map((d) => d.route),
      course_checked: courseItems.length, course_ok: courseItems.filter((d) => d.course.h1_ok).length,
      course_missing: courseItems.filter((d) => !d.course.h1_ok).map((d) => ({ route: d.route, course: d.course.route })),
      course_not_found: courseNotFound,
      ok: homeItems.every((d) => d.home_h1_ok) && courseItems.every((d) => d.course.h1_ok),
      note: 'course_not_found 表示该模块首页没有单独的课程页链接(单页课程),不代表 h1 缺失;不作为失败',
    },
    internal_links: linkAudit,
    mobile_390: { ...mobileAudit, verified: !methods.static_fallback },
    theme: {
      verified: !methods.static_fallback,
      workbench_toggle: wbToggle,
      pages_checked: details.length + courseItems.length + 1,
      toggle_missing: [...wbMissing, ...missingToggle, ...missingCourseToggle],
      both_themes_ok: wbBothThemes && bothThemes,
      focus_failures: [...wbFocusFailures, ...focusFailures, ...courseFocusFailures],
      ok: !methods.static_fallback && (!EXPECT_THEME_TOGGLE || wbToggle > 0) && missingToggle.length === 0 && missingCourseToggle.length === 0 && wbBothThemes && bothThemes && wbFocusFailures.length === 0 && focusFailures.length === 0 && courseFocusFailures.length === 0,
    },
    search: { terms: TERMS.length, first_missing: missingFirst, duplicate_terms: duplicateTerms, ok: missingFirst.length === 0 && duplicateTerms.length === 0, results: search },
    methods,
    ok: false,
  };
}
async function main() {
  const started = new Date().toISOString();
  const { modules, catalogCount } = loadModules();
  const server = await serve(ROOT);
  const base = 'http://127.0.0.1:' + server.address().port;
  const search = searchAudit(searchItems());
  let chrome = null, chromeError = null, result;
  try {
    const chromePath = CHROME_CANDIDATES.find((p) => existsSync(p));
    if (!chromePath) throw new Error('Chrome/Chromium not found');
    CHROME_CANDIDATES[0] = chromePath;
    chrome = await startChrome();
    result = await runChrome(base, chrome, modules);
  } catch (error) {
    chromeError = error.message;
    result = await runStatic(base, modules);
  } finally {
    if (chrome) chrome.close();
    server.close();
  }
  const methods = {
    chrome: !chromeError,
    chrome_error: chromeError,
    http_server: base,
    mobile_390: 'CDP width=390,mobile=false',
    search_source: 'data/search-index.json + shards',
    static_fallback: !!chromeError,
  };
  const themeAudit = { ...result.workbenchTheme };
  const summary = buildSummary(result.cards, modules, result.details, result.linkAudit, result.mobileAudit, themeAudit, search, methods);
  summary.ok = summary.cards.ok && summary.modules.ok && summary.h1.ok && summary.internal_links.broken === 0 &&
    summary.mobile_390.verified && summary.mobile_390.overflow_pages.length === 0 &&
    summary.theme.verified && summary.theme.ok && summary.search.ok;
  console.log(JSON.stringify({
    generatedAt: started,
    repo: ROOT,
    expected: { cards: EXPECTED_CARDS, modules: modules.length, modules_source: 'shared/site-catalog.json modules (' + catalogCount + ') + /terminal/ fallback' },
    summary,
    details: { modules: result.details, search, chrome_errors: result.errors },
  }, null, 2));
  process.exitCode = 0;
}
main().catch((error) => {
  console.log(JSON.stringify({ ok: false, fatal: error.message }, null, 2));
  process.exitCode = 2;
});
