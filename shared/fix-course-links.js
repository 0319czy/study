/* 修六站子页把平台入口错误写成 /<site>/route/ 的问题;只改全局入口,不动课程自身路径。 */
(function () {
  var sites = ['linux','analog','mcu','ml','ros','rtos'];
  var globals = ['route','labs','projects','knowledge/graph','search','workbench','archive','start','tools','knowledge','c','updates','announcements','curriculum','projects/hardware'];
  var set = new Set(globals);
  function fix(a) {
    var href = a.getAttribute('href');
    if (!href) return;
    var m = href.match(/^\/(linux|analog|mcu|ml|ros|rtos)\/(.+?)\/?$/);
    if (!m || sites.indexOf(m[1]) < 0) return;
    var rest = m[2];
    if (set.has(rest) || rest === '') a.setAttribute('href', '/' + rest + (rest ? '/' : ''));
  }
  function scan() { document.querySelectorAll('a[href]').forEach(fix); }
  scan();
  try { new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
})();
