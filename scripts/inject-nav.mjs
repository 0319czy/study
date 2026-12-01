#!/usr/bin/env node
/**
 * inject-nav.mjs — 给六站 index.html(含预渲染深链)注入共享平台导航(幂等)
 * 六站是 React SPA:导航插在 #root 之外,不改路由与源码。
 * 用法:node scripts/inject-nav.mjs
 * 注意:六站重新 build 后需重跑本脚本(与 finalize 一起)。
 */
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REG = (()=>{try{return JSON.parse(readFileSync(join(ROOT,'content/tutorials/index.json'),'utf8')).tutorials||[];}catch(e){return [];}})();
const SITE_STATS = (()=>{try{return JSON.parse(readFileSync(join(ROOT,'data/site-stats.json'),'utf8'));}catch(e){return {registeredChars:0};}})();
const SLUGS = ['linux', 'mcu', 'analog', 'ml', 'ros', 'rtos'];
const LINK = '<link rel="stylesheet" href="/shared/site-nav-light.css" data-platform-nav-style="1" />';
const RTOS_FIX = '<style data-rtos-fix="1">html[data-theme="dark"] a.btn-primary,html[data-theme="dark"] button.btn-primary,html[data-theme="dark"] .btn-primary.btn-primary{color:#fff !important}html[data-theme="dark"] a.btn-primary *,html[data-theme="dark"] button.btn-primary *,html[data-theme="dark"] .btn-primary.btn-primary *{color:#fff !important}</style>';
const DARK_FIX = '<style data-dark-fix="1">html[data-theme="dark"] svg text{fill:#e6edf3 !important}html[data-theme="dark"] a[class*="btn-primary"]{color:#06231f !important}html[data-theme="dark"] [class*="btn-primary"][class*="shrink-0"]{color:#fff !important}html[data-theme="dark"] [class*="text-purple-"],html[data-theme="dark"] [class*="text-blue-"],html[data-theme="dark"] [class*="text-amber-"]{color:#fbbf24 !important}html[data-theme="dark"] .eyebrow,html[data-theme="dark"] .eyebrow *{color:#99f6e4 !important}html[data-theme="dark"] .site-header{background:#111815 !important}html[data-theme="dark"] .why-number{color:#99f6e4 !important}</style>';
const ROS_INIT = '<script data-ros-init="1">try{if(!localStorage.getItem(\'ros-learn-theme\'))localStorage.setItem(\'ros-learn-theme\',\'dark\');}catch(e){}</script>';
const TOKENS = '<link rel="stylesheet" href="/shared/six-tokens.css" data-six-tokens="1" />';
const NAV = `<nav id="platform-nav" aria-label="平台导航">
  <a class="brand" href="/"><span class="brand-dot"></span>嵌入式学习工坊</a>
  <button type="button" class="nav-toggle" id="platform-menu-toggle" aria-expanded="false" aria-label="菜单">菜单</button>
  <div class="navlinks">
    <a href="/route/">学习路线</a>
    <a href="/labs/">实验</a>
    <a href="/projects/">项目</a>
    <a href="/knowledge/graph/">知识图谱</a>
    <a class="mobile-extra" href="/workbench/">工作台</a>
    <a class="mobile-extra" href="/archive/">学习档案</a>
  </div>
  <button type="button" id="theme-toggle" data-theme-toggle class="theme-toggle">深色</button>
  <a class="navsearch" href="/search/">搜索 ⌕</a>
  <a class="nav-workbench" href="/workbench/">工作台</a>
  <a class="nav-archive" href="/archive/">学习档案</a>
</nav>`;


const SITE_FOOTER = `<footer class="site-footer" data-unified-footer="1">
<div class="footer-inner">
<nav class="footer-quick" aria-label="页脚快捷入口"><a href="/">回首页</a><a href="/start/">开始学习</a><a href="/route/">学习路线</a><a href="/tools/">工具资料</a><a href="/archive/">学习档案</a></nav>
<section class="site-stats" id="site-stats" aria-label="站点统计"><h2>站点统计</h2><div class="stat-grid"><div class="stat"><b>${SITE_STATS.registeredLessons}</b><span>已注册知识点</span><em>来自 content/tutorials</em></div><div class="stat"><b>待确认</b><span>建站天数</span><em>首次上线证据未确认</em></div><div class="stat"><b>${SITE_STATS.registeredChars.toLocaleString()}</b><span>已注册正文字数</span><em>注册页 main 文本,不含代码</em></div><div class="stat"><b>待启用</b><span>总访客量</span><em>同意统计后才开始</em></div><div class="stat"><b>待启用</b><span>访问量</span><em>无后端,不补假值</em></div></div><p class="muted" style="font-size:11.5px;margin:8px 0 0">内容统计随发布清单更新;访问数据尚未启用,不展示编造数字。</p></section>
<div class="footer-groups">
<section><h3>学习</h3><a href="/start/">从零开始</a><a href="/knowledge/">全部课程</a><a href="/route/">学习路线</a><a href="/c/">C 语言</a></section>
<section><h3>实践</h3><a href="/labs/">实验室</a><a href="/projects/">实物项目</a><a href="/tools/">工具与资料</a><a href="/archive/">学习档案</a></section>
<section><h3>工坊</h3><a href="/updates/">最新更新</a><a href="/announcements/">站点公告</a><a href="/knowledge/graph/">知识图谱</a><a href="/workbench/">工作台</a></section>
<section><h3>帮助</h3><a href="/search/">搜索</a><a href="/curriculum/">课程覆盖</a><a href="/projects/hardware/">实体项目库</a><a href="/announcements/">公告历史</a></section>
</div>
<p class="footer-copy">嵌入式学习工坊 · 1kni4r.top · 本机学习记录,无账号、无云同步</p>
</div></footer>`;
const SITE_FOOTER_COMPACT = SITE_FOOTER.replace(/<section class="site-stats"[\s\S]*?<\/section>/, '').replace('本机学习记录,无账号、无云同步', '本机学习记录 · <a href="/#site-stats">本站统计</a>');


const SITE_INTRO={
linux:['把内核驱动拆成看得见的每一步','从 read() 的调用链、设备树到字符设备与总线驱动,每个概念配可点动画与真实日志。','/linux/paths'],
mcu:['把 MCU 和外设通讯,一层层拆开来看','时钟、GPIO、中断、UART、I²C、ADC、DMA;先讲清时序,再落到寄存器与 HAL。','/mcu/paths'],
analog:['从元器件到电路,看见信号怎么走','二极管、BJT、MOSFET、运放、频响与电源;符号、波形和测量点对应。','/analog/paths'],
ml:['先看见损失,再理解算法','数据、训练、验证、算法目录与部署;动画、指标、练习和代码互链。','/ml/paths'],
ros:['从发布订阅到导航,搭出机器人系统','节点、话题、服务、TF2、URDF、仿真、Nav2;终端按窗口编号。','/ros/path/'],
rtos:['从超级循环到任务调度','任务、优先级、同步、队列、时序、内存与低功耗;打开任务时间线看状态。','/rtos/paths']};

const HERO_HIDE={linux:'.home-hero',mcu:'main > section.relative.overflow-hidden.border-b:first-of-type',analog:'.hero.container',ml:'main > .container.home > .hero',ros:'main section.relative.overflow-hidden.border-b',rtos:'main section.relative.overflow-hidden.pb-12'};
function coversNav(file){
  const m=file.match(/(?:^|\/)(linux|mcu|analog|ml|ros|rtos)\/index\.html$/);
  if(!m) return '';
  if(m[1]==='linux' || m[1]==='analog' || m[1]==='mcu' || m[1]==='ml' || m[1]==='ros' || m[1]==='rtos') return '';
  let list=REG.filter(function(t){return t.tutorialId===m[1];}).slice(0,6);
  if(!list.length) return '';
  const items=list.map(function(t,i){
    return '<a class="site-cover" href="'+t.canonical+'"><span class="cv-thumb"><img src="'+t.coverPath+'" alt="" width="160" height="90" loading="'+(i===0?'eager':'lazy')+'"></span><span class="cv">'+String(i+1).padStart(2,'0')+'</span><b>'+t.title+'</b><small>'+t.outcome+'</small></a>';
  }).join('');
  const it=SITE_INTRO[m[1]]; const introHtml='<section class="site-intro"><h1>'+it[0]+'</h1><p>'+it[1]+'</p><a class="btn btn-primary" href="'+it[2]+'">看学习路径</a></section>'; return '<style data-site-hero-hide="1">'+HERO_HIDE[m[1]]+'{display:none!important}</style>'+introHtml+'<script data-six-hero-clean="1">(function(){var sel="'+HERO_HIDE[m[1]]+'";function rm(){document.querySelectorAll(sel).forEach(function(e){e.remove();});}rm();new MutationObserver(rm).observe(document.body,{childList:true,subtree:true});})();</script>'+'<section class="site-cover-grid" aria-label="课程知识点封面"><div class="sc-head"><b>课程知识点</b><a href="/'+m[1]+'/paths">看完整路径 →</a></div><div class="sc-grid">'+items+'</div></section>';
}

function headStyle(file){
  var m=file.match(/(?:^|\/)(ml|rtos)\/.*index\.html$/);
  if(!m) return '';
  return '<style data-site-h1-band="1">main h1{background:linear-gradient(135deg,#EAF2FF,#F4FAF8)!important;border:1px solid var(--tok-line,#D8E2EF)!important;border-radius:16px!important;padding:18px 22px!important;margin:14px 0!important;line-height:1.25}main h1 + p{margin-top:8px}.site-intro h1{background:none!important;border:0!important;padding:0!important;margin:0 0 6px!important}@media(max-width:720px){main h1{padding:14px 16px!important;margin:10px 0!important}}</style>';
}

const SITE_TOC = `<style data-site-toc-style="1">#site-toc-toggle{position:fixed;right:18px;bottom:18px;z-index:60;border:1px solid var(--tok-line,#26323f);background:var(--tok-surface,#141f29);color:var(--tok-text,#e7eef2);border-radius:10px;padding:9px 12px;font-size:12.5px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.25)}#site-toc-panel{position:fixed;right:18px;bottom:64px;z-index:60;width:min(300px,86vw);max-height:60vh;overflow:auto;background:var(--tok-surface,#141f29);border:1px solid var(--tok-line,#26323f);border-radius:12px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.35)}#site-toc-panel[hidden]{display:none}#site-toc-panel a{display:block;color:var(--tok-text,#e7eef2);text-decoration:none;font-size:12.5px;padding:5px 4px;border-left:2px solid transparent}#site-toc-panel a:hover{color:var(--tok-brand,#6ae0c4);border-left-color:var(--tok-brand,#6ae0c4)}#site-toc-panel .toc-sec{padding-left:12px;color:var(--tok-muted,#9eb1be)}</style><script data-site-toc="1">(function(){try{var seg=location.pathname.split('/').filter(Boolean);if(seg.length===1&&['linux','mcu','analog','ml','ros','rtos'].indexOf(seg[0])>=0)return;var sec=document.getElementById('site-secondary-nav');if(sec&&!document.getElementById('site-course-nav')){var cn=document.createElement('aside');cn.id='site-course-nav';cn.setAttribute('aria-label','本站导航');cn.innerHTML='<b>本站导航</b>';var curPath=location.pathname;if(curPath.slice(-1)==='/')curPath=curPath.slice(0,-1);sec.querySelectorAll('a').forEach(function(a){var x=document.createElement('a');x.href=a.getAttribute('href');x.textContent=a.textContent;try{var xp=new URL(x.href,location.origin).pathname;if(xp.slice(-1)==='/')xp=xp.slice(0,-1);if(curPath===xp)x.setAttribute('aria-current','page');}catch(e){}cn.appendChild(x);});document.body.appendChild(cn);document.body.classList.add('has-course-nav');}var lab=false;var segs=location.pathname.split('/');if(segs.some(function(x){return x==='lab'||x==='labs'||x==='symbols'||x==='cases';})){lab=true;document.body.classList.add('has-lab');}var btn=null,panel=null,openState=false,lastSig='',lastHashScrolled='';function hasExisting(){var e=document.querySelector('main aside[aria-label*="本页"], main aside[aria-label*="目录"], main [class*="toc"]');return !!(e&&e.querySelectorAll('a').length>=3);}function close(){if(panel)panel.hidden=true;if(btn)btn.setAttribute('aria-expanded','false');}function build(){var mainEl=document.querySelector('main');if(!mainEl)return;var hs=[].slice.call(mainEl.querySelectorAll('h2, h3')).filter(function(h){return h.textContent.trim().length>1;});if(hs.length<3)return;var ex=hasExisting();var sig=hs.map(function(h){return h.id+'|'+h.textContent.trim()+'|'+(h.tagName);}).join('~')+'|'+ex+'|miss'+hs.filter(function(h){return !h.id;}).length;if(sig===lastSig)return;lastSig=sig;if(btn){openState=!panel.hidden;btn.remove();panel.remove();}document.body.classList.toggle('has-site-toc-mobile',ex);document.body.classList.toggle('has-site-toc',!ex);hs.forEach(function(h,i){if(!h.id)h.id='sec-toc-'+i;});btn=document.createElement('button');btn.type='button';btn.id='site-toc-toggle';btn.setAttribute('aria-expanded','false');btn.textContent='本页目录';panel=document.createElement('nav');panel.id='site-toc-panel';panel.setAttribute('aria-label','本页目录');panel.hidden=true;hs.forEach(function(h,i){var a=document.createElement('a');a.href='#'+h.id;a.textContent=h.textContent.trim().slice(0,60);a.className=h.tagName==='H3'?'toc-sec':'';a.setAttribute('data-toc-i',String(i));a.addEventListener('click',function(e){e.preventDefault();panel.hidden=true;btn.setAttribute('aria-expanded','false');var m=document.querySelector('main');var cur=m?[].slice.call(m.querySelectorAll('h2, h3')).filter(function(x){return x.textContent.trim().length>1;}):[];var t=cur[i];if(t){if(!t.id)t.id='sec-toc-'+i;try{history.replaceState(null,'','#'+t.id);}catch(err){}t.scrollIntoView({block:'start'});t.focus({preventScroll:true});}});panel.appendChild(a);});document.body.appendChild(btn);document.body.appendChild(panel);if(location.hash&&lastHashScrolled!==location.hash){lastHashScrolled=location.hash;setTimeout(function(){var t=document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView({block:'start'});},80);}btn.addEventListener('click',function(){var o=panel.hidden;panel.hidden=!o;btn.setAttribute('aria-expanded',String(o));if(o){var f=panel.querySelector('a');if(f)f.focus();}});document.addEventListener('click',function(e){if(!panel.hidden&&!panel.contains(e.target)&&e.target!==btn){panel.hidden=true;btn.setAttribute('aria-expanded','false');}});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){panel.hidden=true;btn.setAttribute('aria-expanded','false');btn.focus();}});}build();setTimeout(build,350);setTimeout(build,1400);try{var mo=new MutationObserver(function(){setTimeout(build,350);});mo.observe(document.body,{childList:true,subtree:true});}catch(e){}window.addEventListener('popstate',function(){setTimeout(build,250);});window.addEventListener('hashchange',function(){setTimeout(build,250);});}catch(e){}})();</script>`;

const SITE_SECONDARY = {
  linux: [['本站首页','/linux/'],['学习路径','/linux/paths'],['概念地图','/linux/map'],['实验','/linux/labs'],['术语','/linux/glossary'],['测验','/linux/quiz']],
  mcu: [['本站首页','/mcu/'],['学习路径','/mcu/paths'],['概念地图','/mcu/map'],['术语','/mcu/glossary'],['测验','/mcu/quiz']],
  analog: [['本站首页','/analog/'],['学习路径','/analog/paths'],['概念地图','/analog/map'],['术语','/analog/glossary'],['测验','/analog/quiz']],
  ml: [['本站首页','/ml/'],['学习路径','/ml/paths'],['概念地图','/ml/map'],['术语','/ml/glossary'],['测验','/ml/quiz']],
  ros: [['本站首页','/ros/'],['学习路径','/ros/path'],['概念地图','/ros/map'],['术语','/ros/glossary'],['测验','/ros/quiz']],
  rtos: [['本站首页','/rtos/'],['学习路径','/rtos/paths'],['术语','/rtos/glossary'],['测验','/rtos/quiz']],
};
function secondaryNav(file) {
  const m = file.match(/(?:^|\/)(linux|mcu|analog|ml|ros|rtos)\//);
  if (!m) return '';
  const links = SITE_SECONDARY[m[1]].map(([t, h]) => '<a href="' + h + '">' + t + '</a>').join('');
  return '<nav id="site-secondary-nav" aria-label="本站导航">' + links + '</nav>';
}

// 收集六站所有 index.html(含深链预渲染快照)
async function walk(dir, out) {
  const { readdir } = await import('node:fs/promises');
  for (const name of await readdir(dir)) {
    if (name === 'assets') continue;
    const full = join(dir, name);
    const { stat } = await import('node:fs/promises');
    const st = await stat(full);
    if (st.isDirectory()) await walk(full, out);
    else if (name === 'index.html') out.push(full);
  }
}

const files = [];
for (const slug of SLUGS) {
  const d = join(ROOT, slug);
  if (existsSync(d)) await walk(d, files);
}

let changed = 0;
let skipped = 0;
for (const file of files) {
  const html = await readFile(file, 'utf8');
  if (!/<\/body>/i.test(html)) { skipped++; continue; }
  let next = html;
  // 非 Article 旧快照兜底:六站源 header 缺失时补平台导航/页脚,避免只剩旧静态内容
  const siteMatch = file.match(/\/(linux|analog|mcu|ml|ros|rtos)\//);
  const site = siteMatch ? siteMatch[1] : '';
  const rel = site ? file.split('/' + site + '/')[1] || '' : '';
  const isRootShell = site && rel === 'index.html';
  const hasSourceHeader = /source-header/.test(next);
  const bridgeHeader = Boolean(site && !isRootShell && !hasSourceHeader);
  // 移除旧块,保证幂等
  next = next.replace(/<link[^>]*data-platform-nav-style="1"[^>]*>\s*/gi, '');
  next = next.replace(/<link[^>]*data-six-tokens="1"[^>]*>\s*/gi, '');
  next = next.replace(/<nav id="site-secondary-nav"[\s\S]*?<\/nav>\s*/gi, '');
  next = next.replace(/<nav id="platform-nav"[\s\S]*?<\/nav>\s*/gi, '');
  next = next.replace(/<script data-theme-sync="1"[\s\S]*?<\/script>\s*/gi, '');
  next = next.replace(/<style data-site-toc-style="1"[\s\S]*?<\/style>\s*/gi, '');
  next = next.replace(/<script data-site-toc="1"[\s\S]*?<\/script>\s*/gi, '');
  next = next.replace(/<footer[^>]*data-unified-footer="1"[\s\S]*?<\/footer>\s*/gi, '');
  next = next.replace(/<style data-site-hero-hide="1">[\s\S]*?<\/style>\s*/gi, '');
  next = next.replace(/<section class="site-intro"[\s\S]*?<\/section>\s*/gi, '');
  next = next.replace(/<script data-six-hero-clean="1"[\s\S]*?<\/script>\s*/gi, '');
  next = next.replace(/<script data-six-footer-clean="1"[\s\S]*?<\/script>\s*/gi, '');
  next = next.replace(/<script data-platform-menu="1"[\s\S]*?<\/script>\s*/gi, '');
  next = next.replace(/<script src="\/shared\/search-overlay\.js" defer><\/script>\s*/gi, '');
  next = next.replace(/<script data-theme-script="1"[\s\S]*?<\/script>\s*/gi, '');
  next = next.replace(/<style[^>]*data-dark-fix="1"[^>]*>[\s\S]*?<\/style>\s*/gi, '');
  next = next.replace(/<style[^>]*data-rtos-fix="1"[^>]*>[\s\S]*?<\/style>\s*/gi, '');
  // 令牌映射放在 </head> 前(晚于站点自身 CSS);导航在 <body> 后;主题脚本在 </body> 前
  next = next.replace(/<\/head>/i, TOKENS + '\n' + DARK_FIX + '\n' + (file.indexOf('/rtos/') >= 0 ? RTOS_FIX + '\n' : '') + LINK + '\n</head>');
  next = next.replace(/<script[^>]*data-ros-init="1"[^>]*>[\s\S]*?<\/script>\s*/gi, '');
  next = next.replace(/<section class="site-cover-grid"[\s\S]*?<\/section>\s*/gi, '');
  next = next.replace(/<style data-site-h1-band="1">[\s\S]*?<\/style>\s*/gi, '');
  next = next.replace(/(<body[^>]*>)/i, '$1\n' + '<script src="/shared/search-overlay.js" defer></script>\n<script src="/shared/live-stats.js" defer></script>\n' + headStyle(file) + (file.indexOf('/ros/') >= 0 ? ROS_INIT + '\n' : '') + ((file.includes('/linux/') || file.includes('/analog/') || file.includes('/mcu/') || file.includes('/ml/') || file.includes('/ros/') || file.includes('/rtos/')) ? '' : NAV) + '<script data-platform-menu="1">(function(){var b=document.getElementById("platform-menu-toggle"),n=document.getElementById("platform-nav");if(!b||!n)return;function close(){n.classList.remove("menu-open");b.setAttribute("aria-expanded","false");}b.addEventListener("click",function(){var o=n.classList.toggle("menu-open");b.setAttribute("aria-expanded",String(o));});document.addEventListener("keydown",function(e){if(e.key==="Escape")close();});document.addEventListener("click",function(e){if(!n.contains(e.target))close();});n.querySelectorAll(".navlinks a").forEach(function(a){a.addEventListener("click",close);});})();</script>' + ((file.includes('/linux/') || file.includes('/analog/') || file.includes('/mcu/') || file.includes('/ml/') || file.includes('/ros/') || file.includes('/rtos/')) ? '' : secondaryNav(file)) + coversNav(file) + '\n');
  next = next.replace(/<\/body>/i, '<script data-theme-script="1">(function(){var KEY=\'1kni4r-theme-v1\';function apply(t){var d=t===\'dark\';document.documentElement.classList.toggle(\'dark\',d);document.documentElement.dataset.theme=d?\'dark\':\'light\';if(location.pathname.indexOf(\'/ros\')===0){try{localStorage.setItem(\'ros-learn-theme\',d?\'dark\':\'light\');}catch(e){}}var b=document.getElementById(\'theme-toggle\');if(b){b.textContent=d?\'浅色\':\'深色\';}}var s=null;try{s=localStorage.getItem(KEY);}catch(e){}apply(s===\'dark\'?\'dark\':\'light\');var btn=document.getElementById(\'theme-toggle\');if(btn){btn.addEventListener(\'click\',function(){var cur=document.documentElement.dataset.theme===\'dark\'?\'dark\':\'light\';var n=cur===\'dark\'?\'light\':\'dark\';try{localStorage.setItem(KEY,n);}catch(e){}apply(n);});}})();</script>\n</body>');
  next = next.replace(/<\/body>/i, '<script data-theme-sync="1">(function(){function sync(){var d=document.documentElement.dataset.theme===\'dark\';document.documentElement.classList.toggle(\'dark\',d);}try{new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:[\'class\',\'data-theme\']});}catch(e){}sync();})();</script>\n</body>');
  next = next.replace(/<\/body>/i, (file.includes('/linux/') || file.includes('/analog/') || file.includes('/mcu/') || file.includes('/ml/') || file.includes('/ros/') || file.includes('/rtos/') ? '' : SITE_FOOTER_COMPACT) + '\n</body>');
  next = next.replace(/<\/body>/i, '<script data-six-footer-clean="1">(function(){function rm(){document.querySelectorAll(\'footer:not([data-unified-footer])\').forEach(function(e){e.remove();});}rm();new MutationObserver(rm).observe(document.body,{childList:true,subtree:true});})();</script>\n</body>');
  next = next.replace(/<\/body>/i, SITE_TOC + '\n</body>');
  if (bridgeHeader) {
    next = next.replace(/(<body[^>]*>)/i, '$1\n' + NAV + secondaryNav(file) + '\n');
    next = next.replace(/<\/body>/i, SITE_FOOTER_COMPACT + '\n</body>');
  }
  if (next !== html) {
    await writeFile(file, next, 'utf8');
    changed++;
  }
}
console.log('[inject-nav] 处理 index.html ' + files.length + ' 个;写入 ' + changed + ' 个,跳过 ' + skipped);
