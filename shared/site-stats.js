/* 首页站点统计:读取构建生成的 data/site-stats.json,注册内容变化后刷新即更新。 */
(function () {
  var url = '/data/site-stats.json?ts=' + Date.now();
  fetch(url, { cache: 'no-store', credentials: 'omit' })
    .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(function (s) {
      var map = {
        registeredLessons: s.registeredLessons,
        registeredPages: s.registeredPages,
        registeredChars: s.registeredChars
      };
      Object.keys(map).forEach(function (key) {
        var v = Number(map[key]);
        if (!Number.isFinite(v)) return;
        var text = key === 'registeredChars' ? v.toLocaleString('zh-CN') : String(v);
        document.querySelectorAll('[data-site-stat="' + key + '"]').forEach(function (el) {
          el.textContent = text;
        });
      });
    })
    .catch(function () { /* 保留静态回退值 */ });
})();
