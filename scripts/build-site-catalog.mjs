#!/usr/bin/env node
/**
 * build-site-catalog.mjs — 从 shared/site-catalog.json 生成工作台与知识库的学科卡片
 * 用法:node scripts/build-site-catalog.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(await readFile(join(ROOT, 'shared/site-catalog.json'), 'utf8'));
const sites = catalog.sites || [];
const groups = catalog.groups || [...new Set(sites.map((s) => s.group))];

const ICONS = {
  code: '<path d="M8 7l-4 5 4 5"/><path d="M16 7l4 5-4 5"/><path d="M13 5l-2 14"/>',
  'wave-square': '<path d="M3 14V9h5v6h5V9h5v6h3"/>',
  sine: '<path d="M3 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0"/>',
  terminal: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10l3 2-3 2"/><path d="M13 14h4"/>',
  chip: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  network: '<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 11l8-4M8 13l8 4"/>',
  bars: '<path d="M4 7h10M4 12h16M4 17h7"/>',
  orbit: '<circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-25 12 12)"/>',
  window: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/><path d="M7 13h4"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
  loop: '<circle cx="12" cy="12" r="7"/><path d="M12 5v3M19 12h-3M12 19v-3M5 12h3"/><path d="M9 9l6 6"/>',
  trace: '<path d="M4 18h4l3-6 3 6h6"/><circle cx="4" cy="18" r="1.6"/><circle cx="20" cy="18" r="1.6"/>',
  brain: '<path d="M9 4a3 3 0 00-3 3v1a3 3 0 00-1 5.8V16a3 3 0 003 3h1"/><path d="M15 4a3 3 0 013 3v1a3 3 0 011 5.8V16a3 3 0 01-3 3h-1"/><path d="M12 5v14"/>',
  dot: '<circle cx="12" cy="12" r="8"/><path d="M8 12h8M12 8v8"/>'
};
function iconSvg(name){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(ICONS[name]||ICONS.dot)+'</svg>'; }

const homeCards = [];
let idx = 0;
for (const g of groups) {
  const list = sites.filter((s) => s.group === g);
  if (!list.length) continue;
  homeCards.push('        <div class="cat-group" style="grid-column:1/-1;font-size:12px;letter-spacing:.12em;color:#8b9bb0;text-transform:uppercase;margin:14px 0 2px">' + g + '</div>');
  for (const s of list) {
    idx += 1;
    const tags = (s.tags || []).map((t) => '<span class="tag">' + t + '</span>').join('');
    homeCards.push(
      '        <a class="card" href="' + s.href + '">\n' +
      '          <div class="card-top"><div class="icon">' + iconSvg(s.icon) + '</div><span class="idx">' + String(idx).padStart(2, '0') + '</span></div>\n' +
      '          <h2>' + s.name + '</h2>\n' +
      '          <p>' + s.summary + '</p>\n' +
      '          <div class="tags">' + tags + '</div>\n' +
      '          <span class="go">进入 →</span>\n' +
      '        </a>'
    );
  }
}

const knowCards = [];
for (const g of groups) {
  const list = sites.filter((s) => s.group === g);
  if (!list.length) continue;
  knowCards.push('        <div class="cat-group" style="grid-column:1/-1;font-size:12px;letter-spacing:.12em;color:#8b9bb0;text-transform:uppercase;margin:14px 0 2px">' + g + '</div>');
  for (const s of list) {
    knowCards.push(
      '        <a class="card" href="' + s.href + '">\n' +
      '          <div class="t">' + s.name + '</div>\n' +
      '          <div class="d">' + s.summary + '</div>\n' +
      '          <div class="tagline">进入学科首页 →</div>\n' +
      '        </a>'
    );
  }
}


const GUIDE = {
  c: ['零基础想系统学 C 的人', '无;会开机、用终端即可', '编译 hello,再修一次链接错误'],
  python: ['要处理数据/写工具的人', '无;会终端即可', '读 sensor.csv,找出坏行并输出汇总'],
  digital: ['想搞懂逻辑门/触发器/时序的人', '无;会二进制更好', '全加器 8 行自检:先猜再点'],
  linux: ['想写 Linux 内核驱动的人', 'C 指针/结构体、Linux 用户态', '看 open/read/write 到字符设备的调用链'],
  mcu: ['想搞懂 MCU 外设时序的人', 'C 基本语法、高低电平', 'GPIO 推挽输出单步动画'],
  analog: ['想把模电从背公式变成看波形的人', '欧姆定律、KVL、三角函数', '二极管伏安/整流波形:先猜输出'],
  ml: ['想把机器学习从名词变成会动手的人', '四则运算、看简单表格;会一点 Python 更好', '调学习率看梯度下降:站住/下山/冲过头'],
  rtos: ['被调度/同步绕晕的嵌入式初学者', 'C 指针、中断概念', '调度甘特图:先猜高优先级何时抢占'],
  ros: ['想弄懂 ROS 2 节点/话题/TF 的人', 'Linux 终端、Python 或 C++ 基础', '计算图模拟器:消息往哪走'],
  'linux-user': ['要在 Linux 上读数据/写工具的人', 'C 基础、Linux 命令', 'PTY 读一组数据并检查退出码'],
  'linux-build': ['想自己构建内核/rootfs 的人', 'Linux 用户态、交叉编译概念', '从固定产物中找内核、DTB、rootfs'],
  control: ['想调 PID/LQR 并用波形解释的人', '高数基础、物理建模直觉', '小车 PID:先画基线,再改一个增益'],
  pcb: ['想把原理图变成可打样板的人', '电路基础、元件符号', '去耦位置与回流路径审查(过关/不过关)'],
  'edge-ai': ['想把模型放到设备上的人', 'Python、机器学习基础', '用静态张量尺寸/位宽算内存'],
  ds: ['想选对数据结构的人', 'C 或 Python 基础', '8 槽环形队列:写满/回绕/拒绝'],
  network: ['想排查网络问题的人', 'Linux 命令、基础编程', '读一次 HTTP 请求/响应,判断状态与正文'],
  'robot-sensors': ['想做机器人感知的人', '电工电子、三角函数', '编码器计数换算速度/位移'],
  electrotech: ['想打电工/电路底子的人', '初中电学、三角函数', '手算分压,再用负载核对 3.837V/0.914V'],
  cv: ['想做图像处理/机器视觉的人', 'Python、矩阵基础', '5×5 图阈值:逐像素数前景点'],
  'deep-learning': ['想训练小网络并部署的人', 'Python、线代/概率基础', '单神经元前向+反向一步手算'],
  'motion-control': ['想让机器人动得准的人', '控制理论、线代', '左右轮速 0.4/0.6 → 车速/角速度/弯曲轨迹'],
  'embodied-ai': ['想做多传感器融合的人', '概率、ROS 基础', '一维卡尔曼:融合带噪位置与速度'],
  embedded: ['想走完整嵌入式链路的人', 'C、数电、电工电子', '让同一组数据从采样变成帧、CSV、显示'],
};

const count = sites.length;
async function patch(file, fn) {
  const p = join(ROOT, file);
  const before = await readFile(p, 'utf8');
  const after = fn(before);
  if (after !== before) { await writeFile(p, after, 'utf8'); return true; }
  return false;
}

const a = await patch('index.html', (h) => {
  let s = h.replace(/<div class="cards" id="cards">[\s\S]*?\n      <\/div>\n    <\/main>/, '<div class="cards" id="cards">\n' + homeCards.join('\n') + '\n      </div>\n    </main>');
  s = s.replace(/六个中文交互式教学站/g, count + ' 个中文交互式教学站');
  s = s.replace(/六个可看、可玩、可练的中文交互式教学站/g, count + ' 个可看、可玩、可练的中文交互式教学站');
  return s;
});
const b = await patch('knowledge/index.html', (h) => {
  let s = h.replace(/<div class="section">\s*<div class="grid">[\s\S]*?<\/div>\s*<\/div>/, '<div class="section">\n      <div class="grid">\n' + knowCards.join('\n') + '\n      </div>\n    </div>');
  const rows = sites.map(x => { const g = GUIDE[x.slug] || ['—','—','—']; return '<tr><td><a href="' + x.href + '">' + x.name + '</a></td><td>' + g[0] + '</td><td>' + g[1] + '</td><td>' + g[2] + '</td></tr>'; }).join('');
  const guideBlock = '<!-- site-guide --><div class="section"><h2>23 站怎么选:适合谁 / 先修 / 第一个实验</h2><div style="overflow-x:auto"><table><tr><th>学科站</th><th>适合谁</th><th>先修</th><th>第一个实验</th></tr>' + rows + '</table></div><p class="muted">先做第一个实验,再决定要不要按路线系统学;每站首页也有自己的入口与项目。</p></div><!-- /site-guide -->';
  s = s.replace(/<!-- site-guide -->[\s\S]*?<!-- \/site-guide -->/, '');
  s = s.replace(/<main([^>]*)>/, '<main$1>\n' + guideBlock);
  return s;
  s = s.replace(/知识库:[^<]*(?:\d+) 个\)/g, '知识库:全部学科站的内容入口(共 ' + count + ' 个)');
  s = s.replace(/六个站继续保留在知识库中/g, '各学科站继续保留在知识库中');
  s = s.replace(/知识库:六个中文教学站的知识入口与覆盖范围/g, '知识库:全部中文教学站的知识入口与覆盖范围');
  return s;
});
console.log('✓ 学科目录已生成:共 ' + count + ' 站;index.html ' + (a ? '已更新' : '未变化') + ';knowledge/index.html ' + (b ? '已更新' : '未变化'));
