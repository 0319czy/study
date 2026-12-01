/**
 * 1kni4r 统计 API(Cloudflare Worker + D1)。
 * 只返回数据库真实计数;没有记录时返回 0,不伪造访客数。
 * 管理接口由 Cloudflare Access 在边缘拦截,Worker 不自行实现登录。
 */
const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const ALLOWED_ORIGINS = new Set(['https://1kni4r.top', 'https://www.1kni4r.top', 'http://127.0.0.1:4205', 'http://localhost:4205']);

function cors(origin) {
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return {};
  return { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'vary': 'Origin' };
}

function json(body, status = 200, origin = '') {
  return new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, ...cors(origin) } });
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

async function recordView(env, path) {
  const day = today();
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO page_views (day, path, views, updated_at)
     VALUES (?, ?, 1, ?)
     ON CONFLICT(day, path) DO UPDATE SET views = views + 1, updated_at = excluded.updated_at`
  ).bind(day, path, now).run();
  return { day, path };
}

async function readStats(env) {
  const totals = await env.DB.prepare(
    `SELECT COALESCE(SUM(views), 0) AS views, COUNT(DISTINCT day) AS days, COUNT(DISTINCT path) AS pages
     FROM page_views`
  ).first();
  const top = await env.DB.prepare(
    `SELECT path, SUM(views) AS views FROM page_views GROUP BY path ORDER BY views DESC LIMIT 10`
  ).all();
  const daily = await env.DB.prepare(
    `SELECT day, SUM(views) AS views FROM page_views GROUP BY day ORDER BY day DESC LIMIT 30`
  ).all();
  return {
    views: totals?.views ?? 0,
    days: totals?.days ?? 0,
    pages: totals?.pages ?? 0,
    top: top.results ?? [],
    daily: daily.results ?? [],
    generatedAt: new Date().toISOString(),
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('origin') || '';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (url.pathname === '/api/stats' && request.method === 'GET') {
      try { return json(await readStats(env), 200, origin); }
      catch (error) { return json({ error: 'stats_unavailable' }, 503, origin); }
    }
    if (url.pathname === '/api/views' && request.method === 'POST') {
      const writeOrigin = request.headers.get('origin') || '';
      if (writeOrigin && writeOrigin !== 'https://1kni4r.top' && writeOrigin !== 'https://www.1kni4r.top') return json({ error: 'origin_not_allowed' }, 403, writeOrigin);
      let body;
      try { body = await request.json(); }
      catch { return json({ error: 'invalid_json' }, 400, origin); }
      const path = typeof body?.path === 'string' ? body.path.slice(0, 300) : '';
      if (!path.startsWith('/')) return json({ error: 'invalid_path' }, 400, origin);
      try {
        const result = await recordView(env, path);
        return json({ ok: true, ...result }, 200, origin);
      } catch (error) { return json({ error: 'write_failed' }, 503, origin); }
    }
    if (url.pathname === '/api/health') return json({ ok: true }, 200, origin);
    return json({ error: 'not_found' }, 404);
  },
};
