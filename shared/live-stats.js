/* 首页真实访问量:只读取 Cloudflare D1 汇总;失败时保留“待启用”,绝不填假数。 */
(function () {
  var ENDPOINT = 'https://1kni4r-stats.1kni4r-stats.workers.dev/api/stats';
  var targets = document.querySelectorAll('[data-live-stat]');
  if (!targets.length) return;
  fetch(ENDPOINT, { credentials: 'omit', mode: 'cors' })
    .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(function (data) {
      var views = Number(data && data.views);
      if (!Number.isFinite(views)) return;
      targets.forEach(function (el) {
        if (el.getAttribute('data-live-stat') === 'views') {
          el.textContent = views.toLocaleString('zh-CN');
          el.removeAttribute('data-live-stat');
          var em = el.parentElement && el.parentElement.querySelector('em');
          if (em) em.textContent = 'Cloudflare D1 实时计数';
        }
      });
    })
    .catch(function () { /* 保留静态“待启用” */ });
})();
