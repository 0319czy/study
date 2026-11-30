#!/usr/bin/env node
/** UI 证据:关键页桌面深/浅、390 截图 + 滚动/控制台 */
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const ROOT=process.cwd(), OUT=join('/tmp','1kni4r-ui-evidence'); mkdirSync(OUT,{recursive:true});
const pages=['/','/c/','/c/syntax/','/python/syntax/','/digital/start/','/ds/','/projects/','/projects/hardware/','/control/labs/','/search/','/knowledge/graph/','/linux/learn/device-tree/'];
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const chrome=spawn('google-chrome',['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=9573','--user-data-dir=/tmp/ui-evidence-chrome','about:blank'],{stdio:'ignore'});
await sleep(2000);
const list=await fetch('http://127.0.0.1:9573/json/list').then(r=>r.json());
const t=list.find(x=>x.type==='page'); const ws=new WebSocket(t.webSocketDebuggerUrl);
let seq=0; const pending=new Map(); let errors=[];
ws.onmessage=(e)=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);} if(m.method==='Runtime.exceptionThrown')errors.push(1);};
const send=(method,params={})=>new Promise(res=>{const id=++seq;pending.set(id,res);ws.send(JSON.stringify({id,method,params}));});
await new Promise(r=>{ws.onopen=r;}); await send('Runtime.enable'); await send('Page.enable');
const ev=async(e)=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result.result.value;
async function shot(path,mode){
  if(mode==='mobile') await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  else await send('Emulation.clearDeviceMetricsOverride');
  await send('Page.navigate',{url:'http://127.0.0.1:4205'+path}); await sleep(1800);
  if(mode==='light'){await ev(`document.documentElement.dataset.theme='light';document.documentElement.classList.remove('dark');`);await sleep(200);}
  const info=await ev(`({sw:document.documentElement.scrollWidth,iw:window.innerWidth,h1:document.querySelectorAll('h1').length})`);
  const png=await send('Page.captureScreenshot',{format:'png'});
  const f=path.replace(/^\//,'').replace(/\/$/,'').replace(/\//g,'_')||'home';
  const file=join(OUT,`${f}-${mode}.png`); writeFileSync(file,Buffer.from(png.result.data,'base64'));
  return {path,mode,file,info};
}
const rows=[];
for(const p of pages){ for(const m of ['dark','light','mobile']) rows.push(await shot(p,m)); }
writeFileSync(join(OUT,'report.json'),JSON.stringify({generatedAt:new Date().toISOString(),chrome:await ev('navigator.userAgent'),errors,rows},null,2));
console.log(JSON.stringify({out:OUT,shots:rows.length,errors:errors.length,overflow:rows.filter(r=>r.info.sw>r.info.iw+1).map(r=>r.path+':'+r.mode)},null,2));
await send('Browser.close').catch(()=>{});chrome.kill();
