/* 真实访问计数:只发路径,不存 Cookie/指纹;每会话每页一次;失败静默,不填假数。 */
(function () {
  var ENDPOINT = 'https://1kni4r-stats.1kni4r-stats.workers.dev';
  var path = location.pathname;
  var key = '1kni4r-viewed:' + path + ':' + new Date().toISOString().slice(0, 10);
  var seen = false;
  try { seen = sessionStorage.getItem(key) === '1'; } catch (e) { /* 隐私模式仍计一次 */ }

  function paint(data) {
    var views = Number(data && data.views);
    if (!Number.isFinite(views)) return;
    document.querySelectorAll('[data-live-stat="views"]').forEach(function (el) {
      el.textContent = views.toLocaleString('zh-CN');
      el.removeAttribute('data-live-stat');
      var em = el.parentElement && el.parentElement.querySelector('em');
      if (em) em.textContent = 'Cloudflare D1 实时计数';
    });
  }

  function read() {
    return fetch(ENDPOINT + '/api/stats', { credentials: 'omit', mode: 'cors' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(paint)
      .catch(function () { /* 保留“待启用” */ });
  }

  if (!seen) {
    fetch(ENDPOINT + '/api/views', {
      method: 'POST', mode: 'cors', credentials: 'omit',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ path: path })
    }).then(function (r) { if (r.ok) { try { sessionStorage.setItem(key, '1'); } catch (e) {} } })
      .catch(function () {});
  }
  read();
})();
