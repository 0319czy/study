#!/usr/bin/env node
/** 搜索分片必须包含新三层页;防止拆页后搜索仍指向旧根。 */
import { readFile } from 'node:fs/promises';
const required = [
  '/network/basics/', '/network/frame/', '/network/http-local/',
  '/embedded/device-chain/', '/embedded/platforms/', '/embedded/learning-paths/', '/embedded/m0-m5/',
  '/electrotech/foundations/', '/electrotech/ac-circuits/', '/electrotech/loaded-divider/',
  '/deep-learning/network-basics/', '/deep-learning/forward-backward/', '/deep-learning/sgd-step/',
  '/cv/pixels/', '/cv/image-processing/', '/cv/threshold-blur/',
  '/motion-control/actuators/', '/motion-control/loops/', '/motion-control/pid-step/',
  '/robot-sensors/basics/', '/robot-sensors/calibration/', '/robot-sensors/encoder-speed/',
  '/embodied-ai/system-loop/', '/embodied-ai/sensor-fusion/', '/embodied-ai/kalman-1d/',
  '/pcb/audit/', '/edge-ai/deployment/', '/digital/overview/', '/ds/overview/',
  '/ds/ch01/', '/ds/ch02/', '/ds/ch03/', '/ds/ch04/', '/ds/ch05/', '/ds/ch06/', '/ds/ch07/', '/ds/ch08/', '/ds/ch09/',
];
const shard = JSON.parse(await readFile('data/search-index-platform.json', 'utf8'));
const norm = (r) => String(r || '').replace(/\/+$/, '') || '/';\nconst set = new Set((shard.items || []).map((it) => norm(it.route)));
const missing = required.filter((r) => !set.has(norm(r)));
console.log(JSON.stringify({ checked: required.length, missing, ok: missing.length === 0 }, null, 2));
if (missing.length) process.exit(1);
