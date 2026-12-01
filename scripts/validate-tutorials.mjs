import { readFile, access } from 'node:fs/promises';
import { existsSync } from 'node:fs';
const reg=JSON.parse(await readFile('content/tutorials/index.json','utf8'));
const errs=[],ids=new Set(),cov=new Set();
const by=Object.fromEntries(reg.tutorials.map(t=>[t.lessonId,t]));
for(const t of reg.tutorials){
  if(!t.lessonId||ids.has(t.lessonId)) errs.push('id 重复或空: '+t.lessonId); ids.add(t.lessonId);
  if(!t.type) errs.push('type 空: '+t.lessonId);
  if(!Number.isInteger(t.order)) errs.push('order 非整数: '+t.lessonId);
  if(!t.canonical||!existsSync('.'+t.canonical+'index.html')) errs.push('canonical 不存在: '+t.lessonId+' '+t.canonical);
  if(!t.coverPath||!existsSync('.'+t.coverPath)) errs.push('cover 不存在: '+t.lessonId);
  else if(!cov.has(t.coverPath)) cov.add(t.coverPath);
  if(!t.coverAlt) errs.push('coverAlt 空: '+t.lessonId);
  if(!t.status) errs.push('status 空: '+t.lessonId);
  for(const a of t.aliases||[]) if(!a.startsWith('/')) errs.push('alias 非绝对路径: '+t.lessonId+' '+a);
  for(const k of ['prev','next']) if(t[k]){ if(!by[t[k]]) errs.push(k+' 目标不存在: '+t.lessonId); else { var back=k==='prev'?'next':'prev'; if(by[t[k]][back]!==t.lessonId) errs.push(k+' 不对称: '+t.lessonId+'→'+t[k]); } }
}
console.log('tutorials: '+reg.tutorials.length+' 条;覆盖 '+cov.size+' 个;错误 '+errs.length);
for(const e of errs.slice(0,20)) console.log('✗',e);
process.exit(errs.length?1:0);
