#!/usr/bin/env node
/** 按 tutorials 注册表的 prev/next 注入课文上下篇导航(幂等)。 */
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
const reg = JSON.parse(await readFile('content/tutorials/index.json','utf8')).tutorials;
const by = Object.fromEntries(reg.map(t=>[t.lessonId,t]));
function hrefFor(cur, id){
  const t=by[id]; if(!t) return null;
  if(t.aliases && t.aliases.length) {
    const a=t.aliases.find(x=>x.includes('#'));
    if(a) return a;
  }
  return t.canonical;
}
let n=0;
for(const cur of reg){
  const file='.'+cur.canonical.replace(/\/$/,'')+'/index.html';
  if(!existsSync(file)) continue;
  let html=await readFile(file,'utf8');
  html=html.replace(/<nav class="tutorial-prevnext"[\s\S]*?<\/nav>\s*/gi,'');
  const parts=[];
  if(cur.prev){const h=hrefFor(cur.canonical,cur.prev); parts.push('<a class="pn prev" href="'+h+'"><small>上一篇</small><b>'+by[cur.prev].title+'</b></a>');}
  if(cur.next){const h=hrefFor(cur.canonical,cur.next); parts.push('<a class="pn next" href="'+h+'"><small>下一篇</small><b>'+by[cur.next].title+'</b></a>');}
  if(!parts.length) continue;
  const nav='<nav class="tutorial-prevnext" aria-label="上下篇">'+parts.join('')+'</nav>\n';
  if(html.includes('<footer')) html=html.replace('<footer',nav+'<footer',1);
  else if(html.includes('</main>')) html=html.replace('</main>',nav+'</main>',1);
  else html=html.replace('</body>',nav+'</body>');
  await writeFile(file,html,'utf8'); n++;
}
console.log('[tutorial-nav] 写入 '+n+' 页');
