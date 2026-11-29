#!/usr/bin/env node
/**
 * perf-audit.mjs — read-only D28/D33/T25/T23 audit.
 * 1) 5 pages x 3 cold-cache rounds, Chrome/CDP, 150ms/200kB/s/4xCPU,
 *    samples LCP/CLS and an INP approximation -> /tmp/perf-report.json
 * 2) normal/failure/reset/back/offline state checks -> /tmp/browser-report.json
 * Does not modify any site page.
 * Usage: node scripts/perf-audit.mjs
 */
import { spawn } from 'node:child_process';
import { createServer as createNetServer } from 'node:net';
import { readFile, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const TARGETS = [
  { name: '首页', route: '/' },
  { name: 'C', route: '/c/' },
  { name: '数电', route: '/digital/' },
  { name: 'Linux', route: '/linux/' },
  { name: 'ML', route: '/ml/' },
];
const SECONDARY = {
  '/': '/c/',
  '/c/': '/c/start/',
  '/digital/': '/digital/start/',
  '/linux/': '/linux/learn/device-tree/',
  '/ml/': '/ml/lab/',
};
const ROUNDS = 3;
const VIEW = { width: 390, height: 844 };
const NET = { latency: 150, downloadThroughput: 200 * 1024, uploadThroughput: 100 * 1024 };
const CPU_RATE = 4;

function freePort() {
  return new Promise((ok, bad) => {
    const s = createNetServer();
    s.once('error', bad);
    s.listen(0, '127.0.0.1', () => {
      const p = s.address().port;
      s.close(() => ok(p));
    });
  });
}

async function startPreview(port) {
  const child = spawn(process.execPath, [join(ROOT, 'scripts/local-preview.mjs'), String(port)], {
    cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  child.stdout.on('data', (c) => { log += c.toString(); });
  child.stderr.on('data', (c) => { log += c.toString(); });
  const deadline = Date.now() + 8000;
  while (Date.now() < deadline) {
    try {
      const r = await fetch('http://127.0.0.1:' + port + '/');
      if (r.ok) return { child, port, log: () => log };
    } catch { /* wait */ }
    await sleep(100);
  }
  try { child.kill('SIGKILL'); } catch { /* noop */ }
  throw new Error('local-preview 未就绪: ' + log.slice(-500));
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
    ws.addEventListener('error', () => { if (!opened) bad(new Error('CDP WebSocket 失败')); });
    ws.addEventListener('close', () => {
      for (const p of pending.values()) p.j(new Error('CDP 已关闭'));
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
  if (!port) throw new Error('Chrome DevToolsActivePort 未出现');
  while (Date.now() < deadline) {
    try {
      const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
      const t = list.find((x) => x.type === 'page' && x.webSocketDebuggerUrl);
      if (t) return t;
    } catch { /* retry */ }
    await sleep(80);
  }
  throw new Error('未找到 Chrome target');
}

async function startChrome() {
  const profile = join(tmpdir(), 'perf-audit-' + process.pid + '-' + Date.now());
  const child = spawn(CHROME, ['--headless=new', '--disable-gpu', '--disable-dev-shm-usage', '--no-sandbox',
    '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--mute-audio',
    '--window-size=1280,900', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'],
  { stdio: ['ignore', 'ignore', 'pipe'] });
  child.stderr.on('data', () => {});
  const target = await findTarget(profile);
  const client = await connectCdp(target.webSocketDebuggerUrl);
  await client.send('Runtime.enable');
  await client.send('Page.enable');
  let version = '';
  try { const v = await client.send('Browser.getVersion'); version = v.product || ''; } catch { /* optional */ }
  return {
    client,
    version,
    close() {
      try { client.close(); } catch { /* noop */ }
      try { child.kill('SIGKILL'); } catch { /* noop */ }
      rm(profile, { recursive: true, force: true }).catch(() => {});
    },
  };
}

async function evaluate(client, expression) {
  const deadline = Date.now() + 20000;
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

async function waitReady(client, timeout = 20000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try {
      const v = await evaluate(client, 'document.readyState');
      if (v === 'complete') return true;
    } catch { /* navigation */ }
    await sleep(100);
  }
  return false;
}

async function go(client, url) {
  await client.send('Page.navigate', { url });
  await waitReady(client, 20000);
  await sleep(800);
}

function observerSource() {
  return `(() => {
    const p = window.__auditPerf = { lcp: 0, lcpEntries: [], cls: 0, shifts: [], longTasks: [], events: [], paints: [], error: null };
    const install = (type, cb, opts) => { try { new PerformanceObserver(cb).observe(Object.assign({ type, buffered: true }, opts || {})); } catch (e) { p.error = String(e); } };
    install('largest-contentful-paint', (l) => { for (const e of l.getEntries()) { p.lcp = e.startTime; p.lcpEntries.push({ startTime: e.startTime, size: e.size, element: e.element ? (e.element.tagName || '') : '' }); } });
    install('layout-shift', (l) => { for (const e of l.getEntries()) { if (!e.hadRecentInput) { p.cls += e.value; p.shifts.push({ value: e.value, startTime: e.startTime }); } } });
    install('longtask', (l) => { for (const e of l.getEntries()) p.longTasks.push({ startTime: e.startTime, duration: e.duration }); });
    install('event', (l) => { for (const e of l.getEntries()) p.events.push({ name: e.name, duration: e.duration, startTime: e.startTime }); }, { durationThreshold: 16 });
    install('paint', (l) => { for (const e of l.getEntries()) p.paints.push({ name: e.name, startTime: e.startTime }); });
    return true;
  })();`;
}

function installRecorder(client, recorder) {
  client.on('Runtime.exceptionThrown', (p) => recorder.exceptions.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'exception'));
  client.on('Runtime.consoleAPICalled', (p) => { if (p.type === 'error') recorder.consoleErrors.push(p.args.map((a) => a.value ?? a.description ?? '').join(' ')); });
  client.on('Log.entryAdded', (p) => { if (p.entry?.level === 'error') recorder.logErrors.push(p.entry.text); });
  client.on('Network.requestWillBeSent', (p) => { if (p.requestId && p.request?.url) recorder.requestUrls.set(p.requestId, p.request.url); });
  client.on('Network.loadingFailed', (p) => recorder.failedRequests.push({ url: recorder.requestUrls.get(p.requestId) || p.documentURL || '', errorText: p.errorText || '', type: p.type || '' }));
  client.on('Network.responseReceived', (p) => {
    const r = p.response || {};
    if (r.status >= 400) recorder.httpErrors.push({ url: r.url || '', status: r.status, type: p.type || '' });
    if ((p.type === 'Script' || p.type === 'Stylesheet') && r.status && r.status < 400) recorder.assets.push(r.url || '');
  });
}

function freshRecorder() {
  return { exceptions: [], consoleErrors: [], logErrors: [], failedRequests: [], httpErrors: [], assets: [], requestUrls: new Map() };
}
function clearRecorder(r) {
  for (const k of ['exceptions', 'consoleErrors', 'logErrors', 'failedRequests', 'httpErrors', 'assets']) r[k].length = 0;
  r.requestUrls.clear();
}
function roundMetrics(client) {
  return evaluate(client, `(() => {
    const p = window.__auditPerf || {};
    const nav = performance.getEntriesByType('navigation')[0] || {};
    const resources = performance.getEntriesByType('resource');
    const longDuration = p.longTasks && p.longTasks.length ? Math.max(...p.longTasks.map((x) => x.duration)) : 0;
    const eventDuration = p.events && p.events.length ? Math.max(...p.events.map((x) => x.duration)) : 0;
    return {
      lcp_ms: p.lcp ? Math.round(p.lcp) : null,
      cls: Number((p.cls || 0).toFixed(4)),
      longtask_max_ms: Math.round(longDuration),
      event_max_ms: Math.round(eventDuration),
      inp_approx_ms: eventDuration ? Math.round(eventDuration) : Math.round(longDuration),
      inp_method: eventDuration ? 'max event duration' : 'longtask max (no interaction; approximation)',
      longtask_count: p.longTasks ? p.longTasks.length : 0,
      resource_count: resources.length,
      transfer_bytes: resources.reduce((s, e) => s + (e.transferSize || 0), 0),
      load_ms: nav.loadEventEnd ? Math.round(nav.loadEventEnd) : null,
      dom_ms: nav.domContentLoadedEventEnd ? Math.round(nav.domContentLoadedEventEnd) : null,
      fcp_ms: p.paints && p.paints.length ? Math.round(p.paints.find((x) => x.name === 'first-contentful-paint')?.startTime || 0) || null : null,
      observer_error: p.error || null,
    };
  })()`);
}

async function measureOnce(route, round, base) {
  const chrome = await startChrome();
  const client = chrome.client;
  const rec = freshRecorder();
  installRecorder(client, rec);
  const result = { round, route, metrics: null, errors: null, coldCache: true, chrome_version: chrome.version || null };
  try {
    await client.send('Network.enable');
    await client.send('Network.setCacheDisabled', { cacheDisabled: true });
    await client.send('Network.clearBrowserCache');
    await client.send('Network.emulateNetworkConditions', { offline: false, latency: NET.latency, downloadThroughput: NET.downloadThroughput, uploadThroughput: NET.uploadThroughput, connectionType: 'cellular3g' });
    await client.send('Emulation.setCPUThrottlingRate', { rate: CPU_RATE });
    await client.send('Emulation.setDeviceMetricsOverride', { width: VIEW.width, height: VIEW.height, deviceScaleFactor: 1, mobile: true });
    await client.send('Page.addScriptToEvaluateOnNewDocument', { source: observerSource() });
    await go(client, base + route);
    await sleep(2200);
    result.metrics = await roundMetrics(client);
    result.errors = {
      exceptions: rec.exceptions.slice(),
      console_errors: rec.consoleErrors.slice(),
      log_errors: rec.logErrors.slice(),
      failed_requests: rec.failedRequests.slice(),
      http_errors: rec.httpErrors.slice(),
      asset_count: rec.assets.length,
    };
  } catch (error) {
    result.error = error.message;
    result.errors = { exceptions: rec.exceptions.slice(), console_errors: rec.consoleErrors.slice(), log_errors: rec.logErrors.slice(), failed_requests: rec.failedRequests.slice(), http_errors: rec.httpErrors.slice(), asset_count: rec.assets.length };
  } finally {
    chrome.close();
  }
  return result;
}

function median(xs) {
  if (!xs.length) return null;
  const a = [...xs].sort((x, y) => x - y);
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
}
function summarizePerf(rounds, route) {
  const lcps = rounds.map((r) => r.metrics && r.metrics.lcp_ms).filter((x) => typeof x === 'number');
  const clss = rounds.map((r) => r.metrics && r.metrics.cls).filter((x) => typeof x === 'number');
  const inps = rounds.map((r) => r.metrics && r.metrics.inp_approx_ms).filter((x) => typeof x === 'number');
  const lcpMedian = median(lcps);
  const lcpMax = lcps.length ? Math.max(...lcps) : null;
  const clsMax = clss.length ? Math.max(...clss) : null;
  const inpMax = inps.length ? Math.max(...inps) : null;
  return {
    route,
    samples: lcps.length,
    lcp_median_ms: lcpMedian,
    lcp_max_ms: lcpMax,
    lcp_rounds_ms: lcps,
    cls_max: clsMax,
    cls_rounds: clss,
    inp_approx_max_ms: inpMax,
    inp_approx_rounds_ms: inps,
    target_lcp_ms: 2500,
    target_pass_median: lcpMedian !== null && lcpMedian <= 2500,
    target_pass_all_rounds: lcpMax !== null && lcpMax <= 2500,
    rounds: rounds.length,
    errors: rounds.map((r) => ({ round: r.round, error: r.error || null, ...(r.errors || {}) })),
  };
}

async function runPerf(base) {
  const started = new Date().toISOString();
  const report = { generatedAt: started, method: null, target_lcp_ms: 2500, pages: [], global: { exceptions: [], failed_requests: [], http_errors: [] } };
  report.method = {
    server: 'scripts/local-preview.mjs (isolated port)',
    browser: 'google-chrome --headless=new + CDP',
    chrome_version: null,
    rounds_per_page: ROUNDS,
    pages: TARGETS.map((x) => x.route),
    cold_cache: 'fresh Chrome profile per round + Network.setCacheDisabled + clearBrowserCache',
    network: { latency_ms: NET.latency, download_bytes_per_sec: NET.downloadThroughput, upload_bytes_per_sec: NET.uploadThroughput, connection: 'cellular3g (CDP emulation)' },
    cpu_throttle: CPU_RATE + 'x',
    viewport: { width: VIEW.width, height: VIEW.height, device_scale_factor: 1, mobile: true },
    metrics: 'LCP and CLS via PerformanceObserver; INP_APPROX = max event duration if an event exists, else longest longtask; not field INP',
    note: 'Synthetic lab sample; not real-user p75. Local static server response is not CDN/real network.',
  };
  for (const target of TARGETS) {
    const rounds = [];
    for (let r = 1; r <= ROUNDS; r++) rounds.push(await measureOnce(target.route, r, base));
    const page = { name: target.name, route: target.route, rounds };
    page.summary = summarizePerf(rounds, target.route);
    for (const x of rounds) {
      if (x.error) report.global.exceptions.push({ route: target.route, round: x.round, error: x.error });
      for (const e of (x.errors?.exceptions || [])) report.global.exceptions.push({ route: target.route, round: x.round, error: e });
      for (const e of (x.errors?.failed_requests || [])) report.global.failed_requests.push({ route: target.route, round: x.round, ...e });
      for (const e of (x.errors?.http_errors || [])) report.global.http_errors.push({ route: target.route, round: x.round, ...e });
    }
    report.pages.push(page);
  }
  const firstVersion = report.pages.flatMap((p) => p.rounds).find((r) => r.chrome_version);
  report.method.chrome_version = firstVersion ? firstVersion.chrome_version : null;
  return report;
}

async function runBrowser(base) {
  const result = { generatedAt: new Date().toISOString(), method: { browser: 'Chrome headless/CDP', server: 'scripts/local-preview.mjs', pages: TARGETS.map((x) => x.route) }, pages: [], summary: {} };
  const chrome = await startChrome();
  const client = chrome.client;
  const rec = freshRecorder();
  installRecorder(client, rec);
  const dialogs = [];
  client.on('Page.javascriptDialogOpening', async (p) => {
    dialogs.push({ type: p.type, message: p.message });
    try { await client.send('Page.handleJavaScriptDialog', { accept: true }); } catch { /* noop */ }
  });
  async function snapshot(name) {
    const s = await evaluate(client, '(() => ({ url: location.href, title: document.title, h1: Array.from(document.querySelectorAll("h1")).map(e => e.textContent.trim()).filter(Boolean), body: document.body ? document.body.innerText.slice(0, 160) : "" }))()');
    return {
      state: name,
      url: s.url, title: s.title, h1: s.h1, body: s.body,
      exceptions: rec.exceptions.slice(),
      console_errors: rec.consoleErrors.slice(),
      log_errors: rec.logErrors.slice(),
      failed_requests: rec.failedRequests.slice(),
      http_errors: rec.httpErrors.slice(),
    };
  }
  function resetRecorder() { clearRecorder(rec); }
  try {
    await client.send('Network.enable');
    await client.send('Page.enable');
    for (const target of TARGETS) {
      const page = { route: target.route, name: target.name };
      resetRecorder();
      await go(client, base + target.route);
      page.normal = await snapshot('normal');
      const normalAssets = rec.assets.slice();
      // reset button (if present). Home has reset-progress; other pages may have quiz/lab reset.
      resetRecorder();
      page.reset = await evaluate(client, `(() => { const b = Array.from(document.querySelectorAll("button")).find((x) => /重置|清空|恢复默认|reset/i.test((x.textContent || "").trim()) && !x.disabled && x.offsetParent !== null); if (!b) return { found: false }; b.click(); return { found: true, label: (b.textContent || "").trim() }; })()`);
      await sleep(900);
      page.reset.after = await snapshot('reset');
      page.reset.dialogs = dialogs.slice();
      // back: navigate to a known secondary page and goBack
      resetRecorder();
      const secondary = SECONDARY[target.route] || '/c/';
      await go(client, base + secondary);
      const history = await client.send('Page.getNavigationHistory');
      if (history && history.currentIndex > 0) {
        await client.send('Page.navigateToHistoryEntry', { entryId: history.entries[history.currentIndex - 1].id });
      } else {
        await go(client, base + target.route);
      }
      await waitReady(client, 15000);
      await sleep(700);
      page.back = await snapshot('back');
      page.back.from_secondary = secondary;
      // failure: block one JS/CSS asset from normal load, reload, observe degradation
      resetRecorder();
      const asset = normalAssets.find((u) => /\.js(\?|$)/.test(u)) || normalAssets.find((u) => /\.css(\?|$)/.test(u)) || '/shared/site.css';
      const pattern = asset.startsWith('http') ? '*' + new URL(asset).pathname + '*' : asset;
      page.failure = { blocked_asset: asset, expected_failure: true };
      try {
        await client.send('Network.setBlockedURLs', { urls: [pattern] });
        await client.send('Page.reload', { ignoreCache: true });
        await waitReady(client, 12000);
        await sleep(1200);
        page.failure.after = await snapshot('failure');
      } catch (e) { page.failure.error = e.message; }
      try { await client.send('Network.setBlockedURLs', { urls: [] }); } catch { /* noop */ }
      // offline: simulate network down and reload
      resetRecorder();
      page.offline = { expected_failure: true };
      try {
        await client.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
        await client.send('Page.reload', { ignoreCache: true });
        await sleep(1800);
        page.offline.after = await snapshot('offline');
      } catch (e) { page.offline.error = e.message; }
      try {
        await client.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
        await go(client, base + target.route);
      } catch { /* noop */ }
      result.pages.push(page);
    }
  } finally {
    chrome.close();
  }
  result.summary = {
    chrome_version: chrome.version || null,
    pages_checked: result.pages.length,
    normal_unhandled: result.pages.filter((p) => p.normal.exceptions.length || p.normal.console_errors.length).length,
    normal_failed_requests: result.pages.reduce((n, p) => n + p.normal.failed_requests.length, 0),
    reset_found: result.pages.filter((p) => p.reset && p.reset.found).length,
    reset_unhandled: result.pages.filter((p) => p.reset && p.reset.after && (p.reset.after.exceptions.length || p.reset.after.console_errors.length)).length,
    back_unhandled: result.pages.filter((p) => p.back && (p.back.exceptions.length || p.back.console_errors.length)).length,
    back_failed_requests: result.pages.reduce((n, p) => n + ((p.back && p.back.failed_requests.length) || 0), 0),
    failure_pages: result.pages.filter((p) => p.failure && p.failure.after).length,
    offline_pages: result.pages.filter((p) => p.offline && p.offline.after).length,
    offline_failed_requests: result.pages.reduce((n, p) => n + ((p.offline && p.offline.after && p.offline.after.failed_requests.length) || 0), 0),
  };
  return result;
}

async function main() {
  if (!existsSync(CHROME)) throw new Error('Chrome 不存在: ' + CHROME);
  const port = await freePort();
  const preview = await startPreview(port);
  const base = 'http://127.0.0.1:' + port;
  try {
    const mode = process.argv[2] || 'all';
    let perf = null;
    let browser = null;
    if (mode !== 'browser') {
      perf = await runPerf(base);
      await writeFile('/tmp/perf-report.json', JSON.stringify(perf, null, 2));
    }
    if (mode !== 'perf') {
      browser = await runBrowser(base);
      await writeFile('/tmp/browser-report.json', JSON.stringify(browser, null, 2));
    }
    console.log(JSON.stringify({
      perf: perf ? {
        file: '/tmp/perf-report.json',
        pages: perf.pages.map((p) => ({ route: p.route, lcp_median: p.summary.lcp_median_ms, lcp_max: p.summary.lcp_max_ms, cls_max: p.summary.cls_max, inp_approx_max: p.summary.inp_approx_max_ms, pass_median: p.summary.target_pass_median, pass_all: p.summary.target_pass_all_rounds })),
        failures: perf.global.failed_requests.length, exceptions: perf.global.exceptions.length,
      } : null,
      browser: browser ? { file: '/tmp/browser-report.json', summary: browser.summary } : null,
    }, null, 2));
    process.exitCode = 0;
  } finally {
    try { preview.child.kill('SIGKILL'); } catch { /* noop */ }
  }
}
main().catch((error) => {
  console.log(JSON.stringify({ ok: false, fatal: error.message }, null, 2));
  process.exitCode = 2;
});
