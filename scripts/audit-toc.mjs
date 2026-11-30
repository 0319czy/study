#!/usr/bin/env node
/** 六站 TOC 全量点击审计:要求本地预览 4205 与 Chrome;统计有目录页/首链接目标失败。 */
import { spawn } from 'node:child_process';
import { readdirSync,statSync } from 'node:fs';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const root='/home/czy/sites/1kni4r.top';const sites=['linux','mcu','analog','ml','ros','rtos'];
function walk(d){let out=[];for(const f of readdirSync(d)){const p=d+'/'+f;if(statSync(p).isDirectory())out=out.concat(walk(p));else if(f==='index.html')out.push(p);}return out;}
const routes=[];for(const s of sites){for(const p of walk(root+'/'+s)){const rel=p.slice(root.length).replace(/\/index\.html$/,'/');if(rel!=='/'+s+'/')routes.push(rel);}}
const chrome=spawn('google-chrome',['--headless=new','--disable-gpu','--no-sandbox','--remote-debugging-port=9624','--user-data-dir=/tmp/tocall2','about:blank'],{stdio:'ignore'});
await sleep(2000);const list=await fetch('http://127.0.0.1:9624/json/list').then(r=>r.json());const t=list.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let seq=0;const pending=new Map();ws.onmessage=(e)=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}};const send=(method,params={})=>new Promise(res=>{const id=++seq;pending.set(id,res);ws.send(JSON.stringify({id,method,params}));});await new Promise(r=>{ws.onopen=r;});await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});const ev=async(e)=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result.result.value;
const fails=[];let withToc=0;let i=0;
for(const r of routes){i++;await send('Page.navigate',{url:'http://127.0.0.1:4205'+r});await sleep(750);const info=await ev('(function(){var b=document.getElementById("site-toc-toggle");var p=document.getElementById("site-toc-panel");if(!b||!p)return {toc:false};b.click();var a=p.querySelector("a");if(!a)return {toc:true,links:0};a.click();var id=location.hash.slice(1);var target=id?document.getElementById(id):null;return {toc:true,links:p.querySelectorAll("a").length,id:id,target:!!target,scroll:Math.round(scrollY)};})()');if(info.toc){withToc++;if(!info.links||!info.id||!info.target)fails.push({r,info});}if(i%25===0)console.log('progress',i);}
console.log(JSON.stringify({routes:routes.length,withToc,fails:fails.length,failList:fails.slice(0,20)},null,1));await send('Browser.close').catch(()=>{});chrome.kill();
