#!/usr/bin/env node
/** 统一平台页脚(首页/课程/工具/搜索等)。六站与控制台不在此脚本范围。 */
import { readFile, writeFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const ROOT = process.cwd();
const TUTORIAL_COUNT = (()=>{try{return JSON.parse(readFileSync('content/tutorials/index.json','utf8')).tutorials.length;}catch(e){return 0;}})();
const SITE_STATS = (()=>{try{return JSON.parse(readFileSync('data/site-stats.json','utf8'));}catch(e){return {registeredChars:0};}})();
const SITES = new Set(['linux','mcu','analog','ml','ros','rtos','.git','node_modules','assets','data','docs','content']);
function walk(d,out=[]){for(const f of readdirSync(d)){const p=join(d,f);if(statSync(p).isDirectory()){if(!SITES.has(f))walk(p,out);}else if(f==='index.html')out.push(p);}return out;}
const FOOTER_FULL = `<footer class="site-footer" data-unified-footer="1">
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
const FOOTER_COMPACT = `<footer class="site-footer" data-unified-footer="1">
<div class="footer-inner">
<nav class="footer-quick" aria-label="页脚快捷入口"><a href="/">回首页</a><a href="/start/">开始学习</a><a href="/route/">学习路线</a><a href="/tools/">工具资料</a><a href="/archive/">学习档案</a></nav>
<div class="footer-groups">
<section><h3>学习</h3><a href="/start/">从零开始</a><a href="/knowledge/">全部课程</a><a href="/route/">学习路线</a><a href="/c/">C 语言</a></section>
<section><h3>实践</h3><a href="/labs/">实验室</a><a href="/projects/">实物项目</a><a href="/tools/">工具与资料</a><a href="/archive/">学习档案</a></section>
<section><h3>工坊</h3><a href="/updates/">最新更新</a><a href="/announcements/">站点公告</a><a href="/knowledge/graph/">知识图谱</a><a href="/workbench/">工作台</a></section>
<section><h3>帮助</h3><a href="/search/">搜索</a><a href="/curriculum/">课程覆盖</a><a href="/projects/hardware/">实体项目库</a><a href="/announcements/">公告历史</a></section>
</div>
<p class="footer-copy">嵌入式学习工坊 · 1kni4r.top · 本机学习记录 · <a href="/#site-stats">本站统计</a></p>
</div></footer>`;

const FILES = walk(ROOT);
let changed=0;
for(const file of FILES){
  if(file.replace(ROOT,'').startsWith('/scripts')) continue;
  let html=await readFile(file,'utf8');
  const before=html;
  const FOOTER=file===join(ROOT,'index.html')?FOOTER_FULL:FOOTER_COMPACT;
  if(/<footer[\s\S]*?<\/footer>/i.test(html)) html=html.replace(/<footer[\s\S]*?<\/footer>/i,FOOTER);
  else html=html.replace(/<\/body>/i,FOOTER+'\n</body>');
  if(html!==before){await writeFile(file,html,'utf8');changed++;}
}
console.log('[platform-footer] 写入 '+changed+' 页');
