/* 嵌入式 24 门课关系图:无外部依赖,Canvas 力导向 + 拖拽/缩放/点击。 */
(function () {
  var nodes = [
    ['embedded','嵌入式总览',1,'设备七层链路的入口课;先建立全景。','终端/C/数字/模拟','所有课程'],
    ['terminal','终端命令行',1,'编译、烧写、串口与脚本的工作台。','无','C/Linux/网络'],
    ['c','C 语言',1,'嵌入式母语:指针、内存、结构体与位运算。','终端','MCU/RTOS/Linux/DS'],
    ['python','Python',1,'上位机工具、数据处理与算法原型。','终端','ML/DL/边缘AI'],
    ['electrotech','电工电子',1,'电压电流功率、交流与安全。','无','数字/模拟/PCB'],
    ['digital','数字电路',1,'逻辑门、时序、采样与去抖。','电工电子','MCU/PCB/控制'],
    ['analog','模拟电子',1,'二极管、BJT、MOSFET、运放与电源。','电工电子','传感器/PCB/电机'],
    ['ds','数据结构',1,'线性表、栈队列、树、图、查找排序。','C','RTOS/Linux/ROS/SLAM'],
    ['mcu','MCU',2,'GPIO/时钟/中断/UART/I2C/SPI/ADC/DMA。','C/数字/电工','RTOS/Linux/控制/ROS'],
    ['rtos','RTOS',2,'任务、优先级、调度、同步、队列与低功耗。','MCU','网络/控制/机器人'],
    ['linux-user','Linux 用户态',2,'文件、进程、权限、串口/PTY 与调试。','终端/C','构建/驱动/ROS'],
    ['linux-build','Linux 构建',2,'交叉编译、内核、dtb、rootfs 与 Buildroot。','Linux 用户态','驱动/ROS/边缘设备'],
    ['linux','Linux 驱动',2,'模块、字符设备、中断、设备树、平台驱动。','C/用户态/构建','网络/ROS/机器人底层'],
    ['network','网络与通信',2,'帧、IP、TCP/UDP、HTTP、MQTT 与 socket。','用户态/MCU','ROS/物联网/边缘AI'],
    ['pcb','PCB',2,'原理图、布局、回流、去耦与制造检查。','电工/数字/模拟','MCU/电源/传感器'],
    ['control','控制理论',2,'反馈、稳定性、PID、状态空间与 LQR。','电工/模拟/MCU','运动控制/ROS/具身'],
    ['motion-control','运动控制',2,'执行器、编码器、速度/位置环与调参。','控制/MCU/RTOS','机器人/ROS/具身'],
    ['robot-sensors','机器人传感器',3,'IMU、编码器、测距、视觉与标定。','电工/模拟/MCU','ROS/SLAM/运动控制'],
    ['ros','ROS',3,'节点、话题、TF、仿真、SLAM 与 Nav2。','Linux/网络/控制','导航/具身/机器人'],
    ['cv','计算机视觉',3,'像素、阈值、滤波与图像处理。','Python/线代','DL/ROS/具身'],
    ['ml','机器学习',3,'数据、特征、训练、评估与泛化。','Python/DS/概率','DL/边缘AI/具身'],
    ['deep-learning','深度学习',3,'张量形状、前向/反向、SGD 与网络。','ML/Python/线代','CV/边缘AI/具身'],
    ['edge-ai','边缘 AI',3,'量化、内存/算力/延迟预算与部署。','ML/DL/C/MCU','端侧/机器人/具身'],
    ['embodied-ai','具身智能',3,'感知—决策—执行与多传感器融合。','传感器/ROS/控制/边缘AI','机器人产品']
  ].map(function (n) { return { id:n[0], label:n[1], group:n[2], desc:n[3], pre:n[4], next:n[5], x:0,y:0,vx:0,vy:0,r: 16 }; });
  var byId = {}; nodes.forEach(function (n) { byId[n.id]=n; });
  var edges = [
    ['embedded','terminal'],['embedded','c'],['terminal','c'],['c','mcu'],['c','python'],['python','ml'],
    ['electrotech','digital'],['electrotech','analog'],['digital','mcu'],['analog','pcb'],['electrotech','pcb'],
    ['c','ds'],['digital','pcb'],['digital','control'],['analog','robot-sensors'],['analog','motion-control'],
    ['mcu','rtos'],['mcu','linux-user'],['mcu','network'],['mcu','pcb'],['mcu','control'],['mcu','motion-control'],
    ['rtos','network'],['rtos','motion-control'],['rtos','robot-sensors'],
    ['terminal','linux-user'],['c','linux'],['linux-user','linux-build'],['linux-user','linux'],['linux-build','linux'],
    ['linux','network'],['network','ros'],['linux','ros'],['control','motion-control'],['control','ros'],['motion-control','robot-sensors'],
    ['robot-sensors','ros'],['robot-sensors','embodied-ai'],['ros','embodied-ai'],['cv','deep-learning'],['ml','deep-learning'],['deep-learning','edge-ai'],
    ['edge-ai','embodied-ai'],['ml','embodied-ai'],['ros','cv'],['ros','ml'],['ds','ros'],['ds','linux'],['ds','network'],['control','embodied-ai']
  ].map(function (e) { return { a:e[0], b:e[1] }; });

  var canvas = document.getElementById('kg-canvas');
  if (!canvas) return;
  var wrap = canvas.parentElement, ctx = canvas.getContext('2d');
  var detail = document.getElementById('kg-detail');
  var W=0,H=0,DPR=1, scale=1, ox=0, oy=0;
  var hover=null, selected=null, dragging=null, panning=false, last={x:0,y:0}, moved=false;
  var colors={1:'#234f9c',2:'#0f766e',3:'#b45309'};

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = wrap.clientWidth; H = wrap.clientHeight;
    canvas.width = Math.round(W*DPR); canvas.height = Math.round(H*DPR);
    canvas.style.width=W+'px'; canvas.style.height=H+'px';
    ctx.setTransform(DPR,0,0,DPR,0,0);
    fit(); draw();
  }
  function fit() {
    if (!W||!H) return;
    var minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    nodes.forEach(function(n){minX=Math.min(minX,n.x);maxX=Math.max(maxX,n.x);minY=Math.min(minY,n.y);maxY=Math.max(maxY,n.y);});
    var pad=64, sw=Math.max(1,maxX-minX), sh=Math.max(1,maxY-minY);
    scale=Math.min((W-pad*2)/sw,(H-pad*2)/sh,1.4);
    ox=(W-(maxX+minX)*scale)/2; oy=(H-(maxY+minY)*scale)/2;
  }
  function init() {
    var groups=[1,2,3];
    groups.forEach(function(g,gi){
      var list=nodes.filter(function(n){return n.group===g;});
      list.forEach(function(n,i){
        var a=(i/list.length)*Math.PI*2 + gi*0.7;
        var r=95+gi*55;
        n.x=Math.cos(a)*r + (gi-1)*40; n.y=Math.sin(a)*r*0.68 + (gi-1)*15;
      });
    });
    // 简单力导向预迭代
    for(var it=0; it<220; it++) tick(0.9);
    nodes.forEach(function(n){n.vx=0;n.vy=0;});
  }
  function tick(k) {
    for(var i=0;i<nodes.length;i++){
      var a=nodes[i];
      for(var j=i+1;j<nodes.length;j++){
        var b=nodes[j], dx=b.x-a.x, dy=b.y-a.y, d2=dx*dx+dy*dy+0.01;
        if(d2>90000) continue;
        var f=1600/d2, d=Math.sqrt(d2);
        var fx=dx/d*f, fy=dy/d*f;
        a.vx-=fx*k; a.vy-=fy*k; b.vx+=fx*k; b.vy+=fy*k;
      }
    }
    edges.forEach(function(e){
      var a=byId[e.a], b=byId[e.b]; if(!a||!b) return;
      var dx=b.x-a.x, dy=b.y-a.y, d=Math.sqrt(dx*dx+dy*dy)||1;
      var f=(d-150)*0.012*k;
      a.vx+=dx/d*f; a.vy+=dy/d*f; b.vx-=dx/d*f; b.vy-=dy/d*f;
    });
    nodes.forEach(function(n){
      n.vx*=0.82; n.vy*=0.82; n.x+=n.vx; n.y+=n.vy;
      if(n===dragging){n.vx=0;n.vy=0;}
    });
  }
  function toWorld(x,y){return {x:(x-ox)/scale,y:(y-oy)/scale};}
  function draw() {
    ctx.clearRect(0,0,W,H);
    ctx.save(); ctx.translate(ox,oy); ctx.scale(scale,scale);
    var active = hover||selected;
    var near={}; if(active){near[active.id]=true; edges.forEach(function(e){if(e.a===active.id)near[e.b]=true;if(e.b===active.id)near[e.a]=true;});}
    edges.forEach(function(e){
      var a=byId[e.a], b=byId[e.b]; if(!a||!b) return;
      var on = !active || (e.a===active.id||e.b===active.id);
      ctx.strokeStyle = on ? (active?'#234f9c':'#b9cadc') : '#e5ecf5';
      ctx.lineWidth = on ? (active?1.6:1.1) : 0.8;
      ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
    });
    nodes.forEach(function(n){
      var on = !active || n===active || near[n.id];
      var r = n.group===3?15:16;
      ctx.globalAlpha = on?1:0.25;
      ctx.beginPath(); ctx.arc(n.x,n.y,r,0,Math.PI*2);
      ctx.fillStyle = colors[n.group]; ctx.fill();
      ctx.lineWidth = n===active?3:1.5; ctx.strokeStyle = n===active?'#0b1f3a':'#fff'; ctx.stroke();
      ctx.fillStyle = on?'#1c2f44':'#8091a3';
      ctx.font = (n.group===3?'600 10px':'600 10.5px')+' system-ui,sans-serif';
      ctx.textAlign='center'; ctx.textBaseline='top';
      ctx.fillText(n.label, n.x, n.y+r+4);
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  }
  function hit(x,y){
    var w=toWorld(x,y), best=null, bd=24*24;
    nodes.forEach(function(n){var dx=n.x-w.x,dy=n.y-w.y,d2=dx*dx+dy*dy;if(d2<bd){bd=d2;best=n;}});
    return best;
  }
  function show(n){
    if(!n){detail.innerHTML='<b>点一个节点</b><p>这里会显示课程作用、前置和去向。</p>';return;}
    detail.innerHTML='<b>'+n.label+'</b><p><b>作用:</b>'+n.desc+'<br><b>前置:</b>'+n.pre+'<br><b>去向:</b>'+n.next+'</p>';
  }
  canvas.addEventListener('pointerdown',function(e){
    canvas.setPointerCapture(e.pointerId);
    var r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    var n=hit(x,y); moved=false;
    if(n){dragging=n; selected=n; show(n);}
    else {panning=true;last={x:x,y:y};}
    draw();
  });
  canvas.addEventListener('pointermove',function(e){
    var r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    if(dragging){var w=toWorld(x,y);dragging.x=w.x;dragging.y=w.y;moved=true;for(var i=0;i<4;i++)tick(0.5);draw();return;}
    if(panning){var dx=x-last.x,dy=y-last.y;ox+=dx;oy+=dy;last={x:x,y:y};moved=true;draw();return;}
    var n=hit(x,y); if(n!==hover){hover=n;draw();}
  });
  function end(e){
    if(canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    dragging=null; panning=false;
  }
  canvas.addEventListener('pointerup',end); canvas.addEventListener('pointercancel',end);
  canvas.addEventListener('wheel',function(e){
    e.preventDefault(); var r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    var before=toWorld(x,y), factor=e.deltaY<0?1.1:0.9;
    scale=Math.max(0.35,Math.min(2.5,scale*factor));
    ox=x-before.x*scale; oy=y-before.y*scale; draw();
  },{passive:false});
  var reset=document.getElementById('kg-reset');
  if(reset) reset.addEventListener('click',function(){init();fit();selected=null;show(null);draw();});
  window.addEventListener('resize',resize);
  init(); resize(); show(null);
})();
