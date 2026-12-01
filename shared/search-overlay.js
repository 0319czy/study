/* 轻量全站搜索浮层:拦截顶栏搜索;无 JS 时仍可进入 /search/ */
(function(){
  if (window.__searchOverlayInit) return; window.__searchOverlayInit = true;
  var trigger = document.querySelector('.navsearch');
  if (!trigger) return;
  var overlay, input, list, status, loaded = false, all = [];
  function css(){
    var s=document.createElement('style'); s.textContent=`
    .so-backdrop{position:fixed;inset:0;z-index:200;background:rgba(16,30,45,.28);display:flex;justify-content:center;align-items:flex-start;padding:84px 16px 24px}
    .so-panel{width:min(640px,100%);background:var(--tok-surface,#fff);border:1px solid var(--tok-line,#D8E2EF);border-radius:16px;box-shadow:0 18px 50px rgba(16,30,45,.18);overflow:hidden}
    .so-head{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--tok-line)}
    .so-head input{flex:1;min-height:44px;border:0;outline:0;background:transparent;color:var(--tok-text);font:inherit;font-size:16px}
    .so-close{border:1px solid var(--tok-line);background:var(--tok-surface);color:var(--tok-muted);border-radius:8px;min-height:36px;padding:0 10px;cursor:pointer}
    .so-list{list-style:none;margin:0;padding:6px;max-height:min(60vh,480px);overflow:auto}
    .so-list li a{display:block;padding:10px 12px;border-radius:9px;color:var(--tok-text);text-decoration:none}
    .so-list li a:hover,.so-list li a:focus{background:var(--tok-surface-2,#EAF2FF)}
    .so-list b{display:block;font-size:14.5px;line-height:1.4}
    .so-list span{display:block;font-size:12px;color:var(--tok-muted);margin-top:2px}
    .so-status{padding:10px 16px 14px;font-size:12.5px;color:var(--tok-muted);border-top:1px solid var(--tok-line)}
    .so-status a{color:var(--tok-brand);text-decoration:none}
    @media(max-width:600px){.so-backdrop{padding:60px 10px 16px}.so-panel{border-radius:12px}}
    `; document.head.appendChild(s);
  }
  function open(){
    if (!overlay) build(); overlay.hidden=false; trigger.setAttribute('aria-expanded','true'); document.documentElement.style.overflow='hidden'; input.focus();
    if (!loaded) load();
  }
  function close(){ if(overlay){overlay.hidden=true; trigger.setAttribute('aria-expanded','false'); document.documentElement.style.overflow=''; trigger.focus();} }
  function build(){
    css(); overlay=document.createElement('div'); overlay.className='so-backdrop'; overlay.hidden=true;
    overlay.innerHTML='<div class="so-panel" role="dialog" aria-modal="true" aria-label="站内搜索"><div class="so-head"><input type="search" placeholder="试试:设备树 / for / UART" aria-label="搜索关键词"><button type="button" class="so-close">关闭</button></div><ul class="so-list"></ul><div class="so-status">输入关键词,回车打开第一条结果。</div></div>';
    document.body.appendChild(overlay); input=overlay.querySelector('input'); list=overlay.querySelector('.so-list'); status=overlay.querySelector('.so-status');
    overlay.querySelector('.so-close').addEventListener('click',close);
    overlay.addEventListener('click',function(e){if(e.target===overlay)close();});
    input.addEventListener('input',render);
    input.addEventListener('keydown',function(e){if(e.key==='Enter'){var a=list.querySelector('a');if(a)location.href=a.getAttribute('href');else location.href='/search/?q='+encodeURIComponent(input.value);} if(e.key==='Escape')close();});
    document.addEventListener('keydown',function(e){
      if(overlay.hidden)return;
      if(e.key==='Escape'){close();return;}
      if(e.key==='Tab'){var f=[input,overlay.querySelector('.so-close')].concat([].slice.call(list.querySelectorAll('a')));var i=f.indexOf(document.activeElement);e.preventDefault();i=(i+(e.shiftKey?-1:1)+f.length)%f.length;f[i].focus();}
    });
    trigger.setAttribute('aria-expanded','false');
    trigger.setAttribute('aria-haspopup','dialog');
  }
  function load(){
    status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.textContent='正在载入索引…';
    var sites=[{url:'/data/search-index-platform.json'},{url:'/data/search-index-c.json'}];
    sites=sites.concat(['linux','mcu','analog','ml','ros','rtos'].map(function(s){return {url:'/data/search-index-'+s+'.json'};}));
    Promise.all(sites.map(function(s){return fetch(s.url).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;})})).then(function(parts){
      var failed=parts.filter(function(p){return !p;}).length;
      parts.forEach(function(p){if(p&&p.items)all=all.concat(p.items);}); loaded=true;
      if(!all.length){status.innerHTML='索引载入失败 · <a href="/search/">打开完整搜索页</a>';return;}
      status.textContent='已载入 '+all.length+' 条'+(failed?'('+failed+' 个分片失败)':'')+' ;输入关键词筛选,回车打开第一条。'; render();
    });
  }
  function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function render(){
    if(!loaded){status.textContent='正在载入索引…';return;}
    var q=(input.value||'').trim().toLowerCase(); list.innerHTML='';
    if(!q){status.textContent='输入关键词,例如 设备树、for、UART。';return;}
    var hits=all.filter(function(x){return ((x.search||'')+' '+(x.title||'')+' '+(x.summary||'')).toLowerCase().indexOf(q)>=0;}).slice(0,8);
    if(!hits.length){status.textContent='没有匹配结果,可回车进入完整搜索页。';return;}
    hits.forEach(function(x){var li=document.createElement('li');li.innerHTML='<a href="'+esc(x.route)+'"><b>'+esc(x.title)+'</b><span>'+esc(x.subjectName||x.site||'')+' · '+esc(x.typeName||x.type||'')+' · '+esc(x.section||'')+'</span></a>';list.appendChild(li);});
    status.innerHTML='显示 '+hits.length+' 条 · <a href="/search/?q='+encodeURIComponent(input.value)+'">查看完整结果</a>';
  }
  trigger.addEventListener('click',function(e){e.preventDefault();open();});
  document.addEventListener('keydown',function(e){if(e.key==='/'&&!e.target.closest('input,textarea,select,[contenteditable]')){e.preventDefault();open();}});
})();
