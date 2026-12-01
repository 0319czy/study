/* 页面正文实时字数:按当前 DOM 计算,内容变化时自动更新。 */
(function () {
  var art = document.querySelector('article');
  if (!art) return;
  var banner = document.querySelector('.article-banner');
  var host = banner ? banner.parentNode : (document.querySelector('main.page') || document.body);
  var badge = document.createElement('div');
  badge.className = 'word-stat';
  badge.setAttribute('aria-live', 'polite');
  badge.textContent = '正文统计中…';
  if (banner && banner.nextSibling) host.insertBefore(badge, banner.nextSibling);
  else host.appendChild(badge);

  function count() {
    var clone = art.cloneNode(true);
    clone.querySelectorAll('script,style,.kg-toc,.term-shell,.term-chips,.kg-shell,button,nav').forEach(function (n) { n.remove(); });
    var text = (clone.innerText || clone.textContent || '').replace(/\r/g, '');
    var noWs = text.replace(/\s+/g, '');
    var cjk = (text.match(/[\u3400-\u9fff]/g) || []).length;
    var words = (text.match(/[A-Za-z0-9_]+/g) || []).length;
    var mins = Math.max(1, Math.round(noWs.length / 500));
    badge.textContent = '正文约 ' + noWs.length.toLocaleString('zh-CN') + ' 字符 · ' + cjk.toLocaleString('zh-CN') + ' 汉字 · 阅读约 ' + mins + ' 分钟';
  }
  count();
  if (window.MutationObserver) {
    var timer = null;
    new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(count, 120);
    }).observe(art, { childList: true, subtree: true, characterData: true });
  }
})();
