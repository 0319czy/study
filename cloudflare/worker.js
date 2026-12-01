/**
 * 1kni4r 统计 API(Cloudflare Worker + D1)。
 * 只返回数据库真实计数;没有记录时返回 0,不伪造访客数。
 * 管理接口由 Cloudflare Access 在边缘拦截,Worker 不自行实现登录。
 */
const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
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
    if (url.pathname === '/api/stats' && request.method === 'GET') {
      try { return json(await readStats(env)); }
      catch (error) { return json({ error: 'stats_unavailable' }, 503); }
    }
    if (url.pathname === '/api/views' && request.method === 'POST') {
      let body;
      try { body = await request.json(); }
      catch { return json({ error: 'invalid_json' }, 400); }
      const path = typeof body?.path === 'string' ? body.path.slice(0, 300) : '';
      if (!path.startsWith('/')) return json({ error: 'invalid_path' }, 400);
      try {
        const result = await recordView(env, path);
        return json({ ok: true, ...result });
      } catch (error) { return json({ error: 'write_failed' }, 503); }
    }
    if (url.pathname === '/api/health') return json({ ok: true });
    return json({ error: 'not_found' }, 404);
  },
};
