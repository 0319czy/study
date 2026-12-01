#!/usr/bin/env node
/** 旧锚点迁移静态检查:旧 URL → 目标文件 + 目标 id 必须存在。 */
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const map = {
  '/terminal/#powershell': '/terminal/windows/#powershell',
  '/ds/#ch2-linear': '/ds/ch03/#ch2-linear',
  '/ds/#ring-demo': '/ds/queue/#ring-demo',
  '/pcb/#pcb-audit': '/pcb/audit/#pcb-audit',
  '/network/#lab-http-local': '/network/http-local/#lab-http-local',
  '/embedded/#game': '/embedded/device-chain/#game',
  '/electrotech/#lab-divider-load': '/electrotech/loaded-divider/#lab-divider-load',
  '/deep-learning/#lab-sgd-step': '/deep-learning/sgd-step/#lab-sgd-step',
  '/cv/#lab-threshold-blur': '/cv/threshold-blur/#lab-threshold-blur',
  '/motion-control/#lab-pid-step': '/motion-control/pid-step/#lab-pid-step',
  '/robot-sensors/#lab-encoder-speed': '/robot-sensors/encoder-speed/#lab-encoder-speed',
  '/embodied-ai/#lab-kalman-1d': '/embodied-ai/kalman-1d/#lab-kalman-1d',
  '/digital/#lab-gate': '/digital/start/#lab-gate',
};
const failures = [];
for (const [from, to] of Object.entries(map)) {
  const [path, id] = to.split('#');
  const file = join(path.slice(1), 'index.html');
  if (!existsSync(file)) { failures.push({ from, to, why: 'missing target file' }); continue; }
  const html = await readFile(file, 'utf8');
  if (!html.includes('id="' + id + '"')) failures.push({ from, to, why: 'missing target id ' + id });
}
console.log(JSON.stringify({ checked: Object.keys(map).length, failures, ok: failures.length === 0 }, null, 2));
if (failures.length) process.exit(1);
