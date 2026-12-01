# 1kni4r 统计后台

## 已部署(2026-12-01)

```text
Worker: https://1kni4r-stats.1kni4r-stats.workers.dev
D1: 1kni4r_stats / 8847091c-7e9a-4957-a4a3-df2206f27878
schema: page_views,空库已验证 0 行 / 0 views
```

本机当前到 workers.dev 的 TLS 握手失败(curl/Chrome 均 0),所以 HTTP 端到端未验证;D1 空库已用 Cloudflare API 直接验证。

## Access

2026-12-01 已通过 API 启用 Zero Trust 组织:

```text
name: 1kni4r
auth_domain: 1kni4r.cloudflareaccess.com
```

尚未创建应用/策略;自定义域名仍需要拥有 1kni4r.top 的 zone。

## 本地端到端验证(2026-12-01)

`wrangler dev --port 8790` + 本地 D1:

```text
GET  /api/health → 200 {"ok":true}
GET  /api/stats  → 200 {"views":0,"days":0,"pages":0,...}
POST /api/views  → 200 {"ok":true,"day":"2026-12-01","path":"/linux/"}
GET  /api/stats  → 200 {"views":1,"days":1,"pages":1,...}
```

这验证了 Worker 路由、D1 写入/汇总和 HTTP 响应;远程 workers.dev 仍受本机 TLS 限制。


用途:给平台提供真实浏览计数,不连接第三方分析,不伪造数据。

## 前置条件

1. Cloudflare 账号已启用 **Access**;
2. API token 具备 **Workers Scripts:Edit**、**D1:Edit**、**Cloudflare Access: Apps and Policies:Edit**;
3. `1kni4r.top` 已在当前账号的 zone 列表里。

## 部署

```bash
cd cloudflare
npx wrangler d1 create 1kni4r_stats
# 把返回的 database_id 填进 wrangler.toml
npx wrangler d1 execute 1kni4r_stats --remote --file=schema.sql
npx wrangler deploy
```

## 接口

- `GET /api/health` → `{ok:true}`
- `GET /api/stats` → 真实汇总;空库返回 0
- `POST /api/views` → `{"path":"/linux/"}` 计数 +1

## Access

在 Zero Trust → Access → Applications 给 `/api/stats` 和后台页面加策略:

- Action: Allow
- Include: Emails → 管理员邮箱

`/api/views` 需要公开给站点调用,不要套 Access;只限制读接口。

## 验证

```bash
curl -s https://1kni4r.top/api/health
curl -s https://1kni4r.top/api/stats
curl -s -X POST https://1kni4r.top/api/views \
  -H 'content-type: application/json' \
  -d '{"path":"/linux/"}'
```

空库时 `views/days/pages` 必须是 0,不能返回假数据。

## 主域 API(2026-12-01)

```text
DNS: api.1kni4r.top AAAA 100:: proxied
Route: api.1kni4r.top/* → 1kni4r-stats
GET https://api.1kni4r.top/api/health → 200
GET https://api.1kni4r.top/api/stats → 空库 0
```

写接口只接受 `https://1kni4r.top` / `www` 的 Origin;本地预览不会污染统计。测试产生的 580 条假数据已清空。
