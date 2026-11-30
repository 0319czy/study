#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const ROOT=process.cwd(); const file=join(ROOT,'content/curriculum/modules.json');
if(!existsSync(file)){console.error('missing',file);process.exit(1);}
const d=JSON.parse(readFileSync(file,'utf8')); let errors=0, chapters=0;
const mods=d.modules||[]; if(mods.length!==24){console.log('[ERR] modules',mods.length);errors++;}
const seen=new Set();
for(const m of mods){
 if(!m.subject||seen.has(m.subject)){console.log('[ERR] subject',m.subject);errors++;continue;} seen.add(m.subject);
 if(!m.textbook){console.log('[ERR] textbook',m.subject);errors++;}
 if(!Array.isArray(m.chapters)||!m.chapters.length){console.log('[ERR] chapters',m.subject);errors++;}
 for(const c of m.chapters||[]){chapters++; const [path0,frag]=c.href.split('#'); const p=path0.replace(/^\//,''); const f=p.endsWith('/')?p+'index.html':p; if(!existsSync(join(ROOT,f))){console.log('[ERR] href',m.subject,c.href);errors++;continue;} if(frag){const html=readFileSync(join(ROOT,f),'utf8'); if(!html.includes('id="'+frag+'"')&&!html.includes("id='"+frag+"'")){console.log('[ERR] fragment',m.subject,c.href);errors++;}}}
}
console.log(`curriculum modules=${mods.length} chapters=${chapters} errors=${errors}`);
process.exit(errors?1:0);
