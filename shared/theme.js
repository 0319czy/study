/* 共用主题逻辑:平台与六站共用 1kni4r-theme-v1;首屏由内联脚本设置 data-theme。 */
(function () {
  var KEY = '1kni4r-theme-v1';
  function apply(t) {
    var d = t === 'dark';
    document.documentElement.dataset.theme = d ? 'dark' : 'light';
    document.documentElement.classList.toggle('dark', d);
    var bs = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < bs.length; i++) {
      bs[i].textContent = d ? '浅色' : '深色';
      bs[i].setAttribute('aria-pressed', String(d));
    }
  }
  function current() {
    try {
      var s = localStorage.getItem(KEY);
      if (s === 'dark' || s === 'light') return s;
    } catch (e) {}
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }
  function markNav() {
    var nav = document.querySelector('.topnav');
    if (!nav) return;
    var p = location.pathname;
    var links = nav.querySelectorAll('.navlinks a, .navsearch, .nav-archive');
    links.forEach(function (a) { a.classList.remove('active'); a.removeAttribute('aria-current'); });
    var target = null;
    if (p.indexOf('/route') === 0) target = '/route/';
    else if (p.indexOf('/labs') === 0) target = '/labs/';
    else if (p.indexOf('/projects') === 0) target = '/projects/';
    else if (p.indexOf('/knowledge') === 0) target = '/knowledge/graph/';
    else if (p.indexOf('/search') === 0) target = '/search/';
    else if (p.indexOf('/archive') === 0) target = '/archive/';
    else if (/^\/(c|python|digital|ds|control|embedded|pcb|network|terminal|electronics|linux-track|cv|deep-learning|motion-control|embodied-ai|edge-ai|robot-sensors|electrotech|analog|mcu|rtos|ros|linux|ml)\//.test(p)) target = '/#cards';
    nav.querySelectorAll('.navlinks a, .navsearch, .nav-archive').forEach(function (a) {
      if (target && a.getAttribute('href') === target) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); }
    });
    if (!document.getElementById('nav-active-style')) {
      var st = document.createElement('style'); st.id = 'nav-active-style';
      st.textContent = '.topnav .navlinks a.active{color:var(--tok-brand-strong);border-bottom:2px solid var(--tok-brand)}';
      document.head.appendChild(st);
    }
  }
  function init() { apply(current()); markNav(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  function closeNav() {
    if (!document.documentElement.classList.contains('nav-open')) return;
    document.documentElement.classList.remove('nav-open');
    document.querySelectorAll('[data-nav-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
  document.addEventListener('click', function (e) {
    if (document.documentElement.classList.contains('nav-open') && (e.target.closest('.topnav .navlinks a') || !e.target.closest('.topnav'))) closeNav();
    var b = e.target.closest('[data-theme-toggle]');
    if (b) {
      var n = current() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, n); } catch (e2) {}
      apply(n);
      return;
    }
    var m = e.target.closest('[data-nav-toggle]');
    if (m) {
      var open = document.documentElement.classList.toggle('nav-open');
      m.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  });
  window.__kTheme = { current: current, set: function (t) { try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); } };
})();

try{if(document.querySelector('.navsearch')&&!window.__searchOverlayInit){var so=document.createElement('script');so.src='/shared/search-overlay.js';so.defer=true;document.head.appendChild(so);}}catch(e){}
