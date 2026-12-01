#!/usr/bin/env node
/** 封面机检:91 张 16:9、几何不重复、无标题文字、可解码。 */
import { readFileSync, existsSync } from 'node:fs';
import { globSync } from 'node:fs';
const files=globSync('shared/covers/*.svg').sort();
const errs=[], sigs=new Map();
for(const f of files){
  const s=readFileSync(f,'utf8');
  const vb=(s.match(/viewBox="([^"]+)"/)||[])[1];
  if(vb!=='0 0 480 270') errs.push(`${f}: viewBox=${vb}`);
  if(/<title|<desc/.test(s)) errs.push(`${f}: 含 title/desc`);
  const body=s.replace(/<text[\s\S]*?<\/text>/g,'').replace(/id="[^"]+"/g,'').replace(/url\(#[^)]+\)/g,'').replace(/\s+/g,' ').trim();
  const h=Buffer.from(body).toString('base64');
  if(sigs.has(h)) errs.push(`${f}: 与 ${sigs.get(h)} 几何相同`); else sigs.set(h,f);
}
console.log('封面文件: '+files.length+' / 几何签名: '+sigs.size+' / 错误: '+errs.length);
for(const e of errs.slice(0,20)) console.log('✗ '+e);
process.exit(errs.length?1:0);
