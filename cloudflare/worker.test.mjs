import assert from 'node:assert/strict';
import worker from './worker.js';

function fakeEnv() {
  const calls = [];
  return {
    calls,
    DB: {
      prepare(sql) {
        const entry = { sql, args: [] };
        calls.push(entry);
        return {
          bind(...args) { entry.args = args; return this; },
          async run() { return { success: true }; },
          async first() {
            if (sql.includes('COALESCE(SUM(views)')) return { views: 7, days: 2, pages: 3 };
            return null;
          },
          async all() {
            if (sql.includes('GROUP BY path')) return { results: [{ path: '/linux/', views: 5 }] };
            return { results: [{ day: '2026-12-01', views: 7 }] };
          },
        };
      },
    },
  };
}

const env = fakeEnv();
let res = await worker.fetch(new Request('https://x/api/health'), env);
assert.equal(res.status, 200);
assert.deepEqual(await res.json(), { ok: true });

res = await worker.fetch(new Request('https://x/api/stats'), env);
assert.equal(res.status, 200);
const stats = await res.json();
assert.equal(stats.views, 7);
assert.equal(stats.days, 2);
assert.equal(stats.pages, 3);
assert.equal(stats.top[0].path, '/linux/');

res = await worker.fetch(new Request('https://x/api/views', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ path: '/linux/' }),
}), env);
assert.equal(res.status, 200);
assert.equal((await res.json()).ok, true);
assert.ok(env.calls.some((c) => c.sql.includes('INSERT INTO page_views')));

res = await worker.fetch(new Request('https://x/api/views', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ path: 'bad' }),
}), env);
assert.equal(res.status, 400);

res = await worker.fetch(new Request('https://x/nope'), env);
assert.equal(res.status, 404);

console.log('worker tests: 6 passed');
