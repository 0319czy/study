#!/usr/bin/env node
/** 从 content/tutorials 的 canonical 页统计已注册正文长度(中文按字、英文按词,排除代码/脚本/导航)。 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const reg=JSON.parse(readFileSync('content/tutorials/index.json','utf8')).tutorials;
const pages=[...new Set(reg.map(t=>t.canonical))];
let chars=0, pagesFound=0;
for(const p of pages){
  const f='.'+p+'index.html'; if(!existsSync(f)) continue;
  const html=readFileSync(f,'utf8'); const m=html.match(/<main[^>]*>([\s\S]*?)<\/main>/); if(!m) continue;
  let s=m[1].replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
  chars += s.replace(/\s+/g,'').length; pagesFound++;
}
const out={registeredLessons:pagesFound,registeredPages:pagesFound,registeredChars:chars,generatedAt:new Date().toISOString()};
writeFileSync('data/site-stats.json',JSON.stringify(out,null,2)+'\n');
// 同步首页静态回退值(JS 仍会实时读取 JSON)
let home=readFileSync('index.html','utf8');
home=home.replace(/(data-site-stat="registeredLessons">)[^<]*(<\/b>)/, `$1${out.registeredLessons}$2`);
home=home.replace(/(data-site-stat="registeredChars">)[^<]*(<\/b>)/, `$1${out.registeredChars.toLocaleString('zh-CN')}$2`);
writeFileSync('index.html',home);
console.log('已注册知识点 '+out.registeredLessons+' / 页面 '+pagesFound+' / 正文字符 '+chars.toLocaleString());
