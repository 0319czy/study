/* gate-lab.js — 数字电路「逻辑门搭建台」教学引擎
 * 纯原生 JavaScript,无外部依赖、无后端请求。
 * 模型:画布网格上放置 输入开关 / 逻辑门 / 输出灯;连线是「目标输入 ← 源输出」的映射。
 * 求值:按有向无环图做 DFS 拓扑求值;遇到回路、悬空输入、未知态都按 X 处理并给出诊断。
 * 真值表:枚举所有输入开关组合,逐行重新求值;不保存任何写死的正确输出。
 */
(function () {
  'use strict';

  var root = document.getElementById('gateLab');
  if (!root) return;
  var svg = document.getElementById('gateSvg');
  if (!svg) return;

  var COLS = 5;
  var ROWS = 3;
  var CW = 176;
  var CH = 150;
  var OX = 18;
  var OY = 22;
  var VB_W = OX * 2 + COLS * CW;
  var VB_H = OY * 2 + ROWS * CH;
  var MAX_NODES = COLS * ROWS;
  var MAX_SWITCHES = 5;

  var GATES = {
    BUF: { inputs: 1, f: function (a) { return a; } },
    NOT: { inputs: 1, f: function (a) { return a === 1 ? 0 : 1; } },
    AND: { inputs: 2, f: function (a, b) { return a === 1 && b === 1 ? 1 : 0; } },
    OR: { inputs: 2, f: function (a, b) { return a === 1 || b === 1 ? 1 : 0; } },
    NAND: { inputs: 2, f: function (a, b) { return a === 1 && b === 1 ? 0 : 1; } },
    NOR: { inputs: 2, f: function (a, b) { return a === 1 || b === 1 ? 0 : 1; } },
    XOR: { inputs: 2, f: function (a, b) { return a === b ? 0 : 1; } },
    XNOR: { inputs: 2, f: function (a, b) { return a === b ? 1 : 0; } }
  };

  var PALETTE = ['SWITCH', 'LED', 'BUF', 'NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'];

  var state = {
    nodes: [],
    conns: {},          // 'gateId:inputIndex' -> 'sourceNodeId'
    nextId: 1,
    swCount: 0,
    ledCount: 0,
    gateCount: 0,
    selected: null,
    pending: null,      // { src: nodeId } 正在接线
    tool: 'SWITCH',
    notice: '',
    noticeClass: ''
  };

  var history = [];
  var currentTask = 'and';

  function $(sel) { return document.querySelector(sel); }
  function byId(id) {
    for (var i = 0; i < state.nodes.length; i++) if (state.nodes[i].id === id) return state.nodes[i];
    return null;
  }
  function nodeAt(cell) {
    for (var i = 0; i < state.nodes.length; i++) if (state.nodes[i].cell === cell) return state.nodes[i];
    return null;
  }
  function switches() { return state.nodes.filter(function (n) { return n.type === 'SWITCH'; }); }
  function leds() { return state.nodes.filter(function (n) { return n.type === 'LED'; }); }
  function gates() { return state.nodes.filter(function (n) { return n.type !== 'SWITCH' && n.type !== 'LED'; }); }
  function label(id) { var n = byId(id); return n ? n.label : id; }
  function cellRect(i) {
    var r = Math.floor(i / COLS), c = i % COLS;
    return {
      x: OX + c * CW + 6, y: OY + r * CH + 6,
      w: CW - 12, h: CH - 12,
      cx: OX + c * CW + CW / 2, cy: OY + r * CH + CH / 2
    };
  }
  function nodeSize(n) {
    if (n.type === 'SWITCH') return { w: 90, h: 58 };
    if (n.type === 'LED') return { w: 78, h: 66 };
    return { w: 108, h: 64 };
  }
  function outPinPos(n) {
    if (n.type === 'LED') return null;
    var c = cellRect(n.cell), s = nodeSize(n);
    return { x: c.cx + s.w / 2, y: c.cy };
  }
  function inPinPos(n, idx) {
    var c = cellRect(n.cell), s = nodeSize(n);
    if (n.type === 'LED') return { x: c.cx - s.w / 2, y: c.cy };
    var def = GATES[n.type];
    if (!def || def.inputs === 1) return { x: c.cx - s.w / 2, y: c.cy };
    return { x: c.cx - s.w / 2, y: c.cy + (idx === 0 ? -13 : 13) };
  }

  /* ---------- 求值:DFS + 回路/悬空/未知诊断 ---------- */
  function evaluate(swValues) {
    var map = {};
    state.nodes.forEach(function (n) { map[n.id] = n; });
    var out = {};
    var mark = {};       // 1=正在访问 2=已完成
    var stack = [];
    var cycle = [];

    function visit(id) {
      var n = map[id];
      if (!n) return 'X';
      if (mark[id] === 1) {
        var at = stack.indexOf(id);
        if (at >= 0) stack.slice(at).forEach(function (x) { if (cycle.indexOf(x) < 0) cycle.push(x); });
        else if (cycle.indexOf(id) < 0) cycle.push(id);
        return 'X';
      }
      if (mark[id] === 2) return out[id];
      mark[id] = 1;
      stack.push(id);
      var v;
      if (n.type === 'SWITCH') {
        v = (swValues && swValues[id] !== undefined) ? swValues[id] : n.value;
      } else if (n.type === 'LED') {
        v = readInput(id, 0);
      } else {
        var def = GATES[n.type];
        var ins = [];
        for (var i = 0; i < def.inputs; i++) ins.push(readInput(id, i));
        v = ins.indexOf('X') >= 0 ? 'X' : def.f.apply(null, ins);
      }
      stack.pop();
      mark[id] = 2;
      out[id] = v;
      return v;
    }
    function readInput(targetId, idx) {
      var src = state.conns[targetId + ':' + idx];
      if (!src) return 'X';
      return visit(src);
    }
    state.nodes.forEach(function (n) { if (!(n.id in out)) visit(n.id); });

    var floating = [];
    state.nodes.forEach(function (n) {
      if (n.type === 'LED') {
        if (!state.conns[n.id + ':0']) floating.push(n.label + ' 的输入');
      } else if (n.type !== 'SWITCH') {
        var def = GATES[n.type];
        for (var i = 0; i < def.inputs; i++) {
          if (!state.conns[n.id + ':' + i]) floating.push(n.label + ' 的输入 ' + (i + 1));
        }
      }
    });
    return { out: out, cycle: cycle, floating: floating };
  }
  function evaluateCurrent() { return evaluate(null); }

  /* ---------- 渲染 ---------- */
  function pinSvg(x, y, kind, key, text) {
    return '<g class="pinwrap">' +
      '<circle class="pin-hit" cx="' + x + '" cy="' + y + '" r="22" data-' + kind + '="' + key + '" tabindex="0" role="button" aria-label="' + text + '(按 Enter 或空格)"></circle>' +
      '<circle class="gate-pin ' + kind + '" cx="' + x + '" cy="' + y + '" r="6"></circle>' +
      '</g>';
  }
  function valueClass(v) { return v === 'X' ? 'x' : (v === 1 ? 'one' : 'zero'); }
  function renderNode(n, ev) {
    var c = cellRect(n.cell);
    var s = nodeSize(n);
    var x = c.cx - s.w / 2;
    var y = c.cy - s.h / 2;
    var val = ev.out[n.id];
    var cls = 'gate-node ' + n.type.toLowerCase() + (state.selected === n.id ? ' selected' : '');
    var parts = [];
    if (n.type === 'SWITCH') {
      parts.push('<rect class="body" x="' + x + '" y="' + y + '" width="' + s.w + '" height="' + s.h + '" rx="12"/>');
      parts.push('<text class="nlabel" x="' + c.cx + '" y="' + (y + 17) + '">' + n.label + '</text>');
      parts.push('<text class="nval ' + valueClass(n.value) + '" x="' + c.cx + '" y="' + (y + 42) + '">' + n.value + '</text>');
      parts.push(pinSvg(c.cx + s.w / 2, c.cy, 'out', n.id, '输出 ' + n.label + ',点击开始接线'));
    } else if (n.type === 'LED') {
      parts.push('<circle class="body led-body' + (val === 1 ? ' on' : '') + '" cx="' + c.cx + '" cy="' + (c.cy - 6) + '" r="27"/>');
      parts.push('<text class="nval ' + valueClass(val) + '" x="' + c.cx + '" y="' + (c.cy + 2) + '">' + val + '</text>');
      parts.push('<text class="nlabel" x="' + c.cx + '" y="' + (c.cy + 34) + '">' + n.label + '</text>');
      parts.push(pinSvg(c.cx - s.w / 2, c.cy, 'in', n.id + ':0', '输入 ' + n.label + ',点击接线'));
    } else {
      parts.push('<rect class="body" x="' + x + '" y="' + y + '" width="' + s.w + '" height="' + s.h + '" rx="12"/>');
      parts.push('<text class="ntype" x="' + c.cx + '" y="' + (c.cy - 2) + '">' + n.type + '</text>');
      parts.push('<text class="nlabel" x="' + c.cx + '" y="' + (c.cy + 17) + '">' + n.label + '</text>');
      parts.push('<text class="nval ' + valueClass(val) + '" x="' + (c.cx + 30) + '" y="' + (c.cy - 15) + '">' + val + '</text>');
      var def = GATES[n.type];
      for (var i = 0; i < def.inputs; i++) {
        var ip = inPinPos(n, i);
        parts.push(pinSvg(ip.x, ip.y, 'in', n.id + ':' + i, '输入 ' + n.label + '-' + (i + 1) + ',点击接线'));
      }
      parts.push(pinSvg(c.cx + s.w / 2, c.cy, 'out', n.id, '输出 ' + n.label + ',点击开始接线'));
    }
    return '<g class="' + cls + '" data-node="' + n.id + '" tabindex="0" role="group" aria-label="' + n.label + '">' + parts.join('') + '</g>';
  }
  function renderWires(ev) {
    var out = [];
    Object.keys(state.conns).forEach(function (target) {
      var bits = target.split(':');
      var t = byId(bits[0]);
      var s = byId(state.conns[target]);
      if (!t || !s) return;
      var p1 = outPinPos(s);
      var p2 = inPinPos(t, parseInt(bits[1], 10));
      if (!p1) return;
      var v = ev.out[s.id];
      var color = v === 1 ? '#5eead4' : (v === 0 ? '#7d8fa3' : '#fb7185');
      var dx = Math.max(30, (p2.x - p1.x) / 2);
      var d = 'M' + p1.x + ' ' + p1.y + ' C' + (p1.x + dx) + ' ' + p1.y + ' ' + (p2.x - dx) + ' ' + p2.y + ' ' + p2.x + ' ' + p2.y;
      out.push('<path class="gate-wire" d="' + d + '" stroke="' + color + '"' + (v === 'X' ? ' stroke-dasharray="5 5"' : '') + ' fill="none"/>');
      out.push('<circle cx="' + p2.x + '" cy="' + p2.y + '" r="3" fill="' + color + '"/>');
    });
    return out.join('');
  }
  function renderCells() {
    var out = [];
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var i = r * COLS + c;
        var rect = cellRect(i);
        var n = nodeAt(i);
        var cls = 'gate-cell' + (n ? ' used' : ' placeable');
        var label = '网格 第' + (r + 1) + '行第' + (c + 1) + '列,' +
          (n ? ('已放置 ' + n.label + '(' + (n.type === 'SWITCH' ? '输入开关' : n.type === 'LED' ? '输出灯' : n.type + ' 门') + ')') : '空格') +
          ',按回车或空格' + (n ? '选中' : '放置当前元件') + ',方向键移动';
        out.push('<g class="gate-cell-group" data-cell="' + i + '" tabindex="0" role="button" aria-label="' + label + '">' +
          '<rect class="' + cls + '" x="' + rect.x + '" y="' + rect.y + '" width="' + rect.w + '" height="' + rect.h + '" rx="14"/>' +
          '</g>');
      }
    }
    return out.join('');
  }
  /*
   * 无障碍关键:每次重绘 SVG 都会替换内部 DOM,焦点会掉到 BODY。
   * 先记录“焦点是谁”(按语义属性而不是 DOM 引用),重绘后按同一语义重新聚焦。
   */
  function activeDescriptor() {
    var ae = document.activeElement;
    if (!ae || ae === document.body || ae === document.documentElement) return null;
    if (ae.closest) {
      var out = ae.closest('[data-out]');
      if (out) return { kind: 'out', key: out.getAttribute('data-out') };
      var inp = ae.closest('[data-in]');
      if (inp) return { kind: 'in', key: inp.getAttribute('data-in') };
      var cell = ae.closest('[data-cell]');
      if (cell && svg.contains(cell)) return { kind: 'cell', key: cell.getAttribute('data-cell') };
      var node = ae.closest('[data-node]');
      if (node) return { kind: 'node', key: node.getAttribute('data-node') };
      var src = ae.closest('[data-source]');
      if (src) return { kind: 'source', key: src.getAttribute('data-source') };
      var tgt = ae.closest('[data-target]');
      if (tgt) return { kind: 'target', key: tgt.getAttribute('data-target') };
    }
    if (ae.id) return { kind: 'id', key: ae.id };
    return null;
  }
  function focusDescriptor(d) {
    if (!d) return;
    var sel = null;
    if (d.kind === 'out') sel = '[data-out="' + d.key + '"]';
    else if (d.kind === 'in') sel = '[data-in="' + d.key + '"]';
    else if (d.kind === 'cell') sel = '#gateSvg [data-cell="' + d.key + '"]';
    else if (d.kind === 'node') sel = '#gateSvg [data-node="' + d.key + '"]';
    else if (d.kind === 'source') sel = '[data-source="' + d.key + '"]';
    else if (d.kind === 'target') sel = '[data-target="' + d.key + '"]';
    var el = sel ? document.querySelector(sel) : (d.kind === 'id' ? document.getElementById(d.key) : null);
    if (el && el.focus) {
      try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) { /* noop */ } }
    }
  }

  function render() {
    var ev = evaluateCurrent();
    var focus = activeDescriptor();
    svg.setAttribute('viewBox', '0 0 ' + VB_W + ' ' + VB_H);
    var emptyHint = state.nodes.length ? '' : '<g class="gate-empty-state" pointer-events="none">' +
      '<text class="gate-empty" x="' + (VB_W / 2) + '" y="' + (VB_H / 2 - 12) + '">空台:选一个元件,再点一个空格放置</text>' +
      '<text class="gate-empty2" x="' + (VB_W / 2) + '" y="' + (VB_H / 2 + 16) + '">输入开关 → 逻辑门 → 输出灯,然后点引脚接线</text></g>';
    svg.innerHTML = '<g class="gate-cells">' + renderCells() + '</g>' +
      '<g class="gate-wires">' + renderWires(ev) + '</g>' +
      '<g class="gate-nodes">' + state.nodes.map(function (n) { return renderNode(n, ev); }).join('') + '</g>' + emptyHint;
    renderSignals(ev);
    renderTruth();
    renderWirePanel();
    updateStatus(ev);
    document.querySelectorAll('.gate-tool').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-tool') === state.tool);
    });
    focusDescriptor(focus);
    return ev;
  }

  function renderWirePanel() {
    var srcBox = $('#gateSourceList'), tgtBox = $('#gateTargetList'), hint = $('#gateWireHint');
    if (!srcBox || !tgtBox) return;
    var srcs = [], tgts = [];
    state.nodes.forEach(function (n) {
      if (n.type === 'SWITCH') srcs.push({ id: n.id, text: n.label + ' 开关输出' });
      else if (n.type !== 'LED') srcs.push({ id: n.id, text: n.label + ' ' + n.type + ' 输出' });
    });
    state.nodes.forEach(function (n) {
      if (n.type === 'LED') tgts.push({ id: n.id, idx: 0, text: n.label + ' 输入' });
      else if (n.type !== 'SWITCH') {
        var def = GATES[n.type];
        for (var i = 0; i < def.inputs; i++) tgts.push({ id: n.id, idx: i, text: n.label + ' 输入 ' + String.fromCharCode(65 + i) });
      }
    });
    srcBox.innerHTML = srcs.length ? srcs.map(function (s) {
      var on = state.pending && state.pending.src === s.id;
      return '<button type="button" class="gate-wire-btn' + (on ? ' on' : '') + '" data-source="' + s.id +
        '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="选择源:' + s.text + '">' + s.text + '</button>';
    }).join('') : '<span class="run-note">先放置输入开关或逻辑门。</span>';
    tgtBox.innerHTML = tgts.length ? tgts.map(function (t) {
      var cur = state.conns[t.id + ':' + t.idx];
      var labelText = t.text + (cur ? ' ← ' + label(cur) : ' (未接线)');
      return '<button type="button" class="gate-wire-btn' + (cur ? ' wired' : '') + '" data-target="' + t.id + ':' + t.idx +
        '" aria-label="目标 ' + labelText + ',按 Enter 或空格接线">' + labelText + '</button>';
    }).join('') : '<span class="run-note">先放置逻辑门或输出灯。</span>';
    if (hint) {
      hint.textContent = state.pending
        ? '已选源 ' + label(state.pending.src) + ';按 Tab 到目标输入并按 Enter 或空格完成接线,或按 Esc 取消。'
        : '先按 Enter 选一个源,再按 Enter 选目标输入完成接线;Esc 取消。';
    }
  }

  function renderSignals(ev) {
    var box = $('#gateSignals');
    if (!box) return;
    var parts = [];
    state.nodes.forEach(function (n) {
      var name = n.label;
      var kind = n.type === 'SWITCH' ? '开关' : (n.type === 'LED' ? '输出灯' : n.type + ' 输出');
      var v = n.type === 'SWITCH' ? n.value : ev.out[n.id];
      var shown = v === 'X' ? 'X(未知)' : String(v);
      parts.push('<div class="gate-sig"><span class="k">' + name + ' · ' + kind + '</span><b class="' + valueClass(v) + '">' + shown + '</b></div>');
    });
    if (!parts.length) parts.push('<div class="gate-sig muted">还没有元件。先放 2 个输入开关、1 个 AND 门和 1 个输出灯。</div>');
    box.innerHTML = parts.join('');
  }

  function truthData() {
    var sw = switches(), ls = leds();
    var rows = 1 << sw.length;
    var data = [];
    for (var i = 0; i < rows; i++) {
      var bits = [], vals = {};
      for (var j = 0; j < sw.length; j++) {
        var b = (i >> (sw.length - 1 - j)) & 1;
        bits.push(b);
        vals[sw[j].id] = b;
      }
      var e = evaluate(vals);
      data.push({ bits: bits, out: ls.map(function (l) { return e.out[l.id]; }) });
    }
    return { sw: sw, leds: ls, rows: data };
  }

  function renderTruth() {
    var table = $('#gateTruth');
    var note = $('#gateTruthNote');
    if (!table) return;
    var sw = switches(), ls = leds();
    if (!sw.length) {
      table.innerHTML = '<tr><td class="muted">先放置输入开关,真值表会按 2<sup>n</sup> 自动出现。</td></tr>';
      if (note) note.textContent = '没有开关时没有可枚举的输入。';
      return;
    }
    if (sw.length > MAX_SWITCHES) {
      table.innerHTML = '<tr><td class="bad">开关超过 ' + MAX_SWITCHES + ' 个,暂不枚举。</td></tr>';
      if (note) note.textContent = '为保持页面轻量,真值表枚举最多 ' + MAX_SWITCHES + ' 个开关(32 行)。';
      return;
    }
    if (!ls.length) {
      table.innerHTML = '<tr><td class="muted">还没有输出灯:放置输出灯并接线后,这里显示每行的输出。</td></tr>';
      if (note) note.textContent = '';
      return;
    }
    var data = truthData();
    var html = '<tr>' + sw.map(function (s) { return '<th>' + s.label + '</th>'; }).join('') +
      ls.map(function (l) { return '<th>' + l.label + '</th>'; }).join('') + '</tr>';
    data.rows.forEach(function (row, i) {
      var cur = row.bits.every(function (b, j) { return sw[j].value === b; });
      html += '<tr data-truth-row="' + i + '" tabindex="0" class="' + (cur ? 'active' : '') + '">';
      row.bits.forEach(function (b) { html += '<td>' + b + '</td>'; });
      row.out.forEach(function (v) {
        html += '<td class="' + (v === 'X' ? 'tx' : (v === 1 ? 't1' : '')) + '">' + (v === 'X' ? 'X' : v) + '</td>';
      });
      html += '</tr>';
    });
    table.innerHTML = html;
    if (note) {
      note.textContent = '共 ' + data.rows.length + ' 行(2^' + sw.length + '),全部由接线实时求值;点任意一行可把该输入组合套到开关上。';
    }
  }

  function updateStatus(ev) {
    var el = $('#gateStatus');
    if (!el) return;
    var msgs = [];
    var bad = false;
    if (state.notice) msgs.push(state.notice);
    if (!state.nodes.length) {
      msgs.push('空台:选「输入开关」点一个空格放置;再放 AND 门和输出灯,然后点输出引脚→输入引脚接线。');
    }
    if (state.pending) {
      msgs.push('接线中:已选 ' + label(state.pending.src) + ' 的输出,请点目标输入引脚;Esc 或「取消接线」退出。');
    }
    if (ev.cycle.length) {
      bad = true;
      msgs.push('错误:存在组合回路(' + ev.cycle.map(label).join(' → ') + '),回路上的信号按未知 X 处理。');
    }
    if (ev.floating.length) {
      bad = true;
      msgs.push('错误:悬空输入 ' + ev.floating.length + ' 个(' + ev.floating.slice(0, 5).join('、') + (ev.floating.length > 5 ? ' 等' : '') + '),这些输出为 X。');
    }
    if (state.nodes.length >= MAX_NODES) {
      msgs.push('提示:画布 ' + MAX_NODES + ' 个位置已满;先删除不用的元件再放置。');
    }
    if (!bad && state.nodes.length) {
      msgs.push('求值正常:' + switches().length + ' 个开关、' + gates().length + ' 个门、' + leds().length + ' 个输出灯,所有输入均已接线。');
    }
    el.innerHTML = msgs.join('<br>');
    el.className = 'gate-status ' + (bad ? 'bad' : (state.nodes.length ? 'ok' : ''));
  }

  /* ---------- 结构变更 ---------- */
  function snapshot() {
    return JSON.stringify({
      nodes: state.nodes, conns: state.conns, nextId: state.nextId,
      swCount: state.swCount, ledCount: state.ledCount, gateCount: state.gateCount
    });
  }
  function pushHistory() {
    history.push(snapshot());
    if (history.length > 40) history.shift();
  }
  function undo() {
    if (!history.length) { notice('没有可撤销的操作。', 'bad'); render(); return; }
    var s = JSON.parse(history.pop());
    state.nodes = s.nodes;
    state.conns = s.conns;
    state.nextId = s.nextId;
    state.swCount = s.swCount;
    state.ledCount = s.ledCount;
    state.gateCount = s.gateCount;
    state.selected = null;
    state.pending = null;
    notice('已撤销上一步结构操作。', '');
    render();
  }
  function notice(text, cls) { state.notice = text; state.noticeClass = cls || ''; }
  function resetState() {
    state.nodes = [];
    state.conns = {};
    state.nextId = 1;
    state.swCount = 0;
    state.ledCount = 0;
    state.gateCount = 0;
    state.selected = null;
    state.pending = null;
  }
  function place(type, cell) {
    if (nodeAt(cell)) { notice('这个格子已经有元件了,换一个空格。', 'bad'); render(); return; }
    if (state.nodes.length >= MAX_NODES) { notice('画布已满(' + MAX_NODES + ' 个位置),先删除再放。', 'bad'); render(); return; }
    pushHistory();
    var id = 'n' + (state.nextId++);
    var node = { id: id, type: type, cell: cell, value: 0, label: '' };
    if (type === 'SWITCH') {
      node.label = String.fromCharCode(65 + state.swCount);
      state.swCount++;
    } else if (type === 'LED') {
      state.ledCount++;
      node.label = 'Y' + state.ledCount;
    } else {
      state.gateCount++;
      node.label = 'G' + state.gateCount;
    }
    state.nodes.push(node);
    state.selected = id;
    notice('已放置 ' + (type === 'SWITCH' ? '输入开关 ' + node.label : type === 'LED' ? '输出灯 ' + node.label : type + ' 门 ' + node.label) + '。', '');
    render();
  }
  function removeNode(id) {
    var n = byId(id);
    if (!n) return;
    pushHistory();
    state.nodes = state.nodes.filter(function (x) { return x.id !== id; });
    Object.keys(state.conns).forEach(function (t) {
      if (t.indexOf(id + ':') === 0 || state.conns[t] === id) delete state.conns[t];
    });
    state.selected = null;
    state.pending = null;
    notice('已删除 ' + n.label + ' 及与它相连的线。', '');
    render();
  }
  function connect(targetId, inputIdx, srcId) {
    var t = byId(targetId), s = byId(srcId);
    if (!t || !s) return;
    if (t.type !== 'LED' && !GATES[t.type]) return;
    if (srcId === targetId) {
      state.pending = null;
      notice('不能把 ' + t.label + ' 的输出接回自己的输入(自身组合回路);组合逻辑必须是有向无环图。', 'bad');
      render();
      return;
    }
    var replaced = state.conns[targetId + ':' + inputIdx];
    pushHistory();
    state.conns[targetId + ':' + inputIdx] = srcId;
    state.pending = null;
    notice((replaced ? '该输入已有连线(来自 ' + label(replaced) + '),已替换为 ' + s.label + ';同一输入只能有一个驱动。' : '已接线:' + s.label + ' → ' + t.label + ' 的输入 ' + (inputIdx + 1) + '。'), replaced ? 'bad' : '');
    render();
  }
  function disconnect(targetId, inputIdx) {
    var key = targetId + ':' + inputIdx;
    if (!state.conns[key]) return;
    pushHistory();
    var src = state.conns[key];
    delete state.conns[key];
    notice('已断开 ' + label(src) + ' → ' + label(targetId) + ' 的连线。', '');
    render();
  }

  /* ---------- 交互 ---------- */
  function handlePinOut(id) {
    if (state.pending && state.pending.src === id) {
      state.pending = null; notice('已取消接线。', ''); render(); return;
    }
    state.pending = { src: id };
    state.selected = id;
    notice('已选 ' + label(id) + ' 的输出;现在点任意门的输入引脚或输出灯的输入引脚完成接线。', '');
    render();
  }
  function handlePinIn(targetId, idx) {
    if (state.pending) { connect(targetId, idx, state.pending.src); return; }
    if (state.conns[targetId + ':' + idx]) { disconnect(targetId, idx); return; }
    notice('这条输入还没有连线:先点源输出引脚(开关或门),再点这里。', '');
    render();
  }
  function handleNode(id) {
    var n = byId(id);
    if (!n) return;
    state.selected = id;
    if (n.type === 'SWITCH') {
      n.value = n.value ? 0 : 1;
      notice('开关 ' + n.label + ' 切到 ' + n.value + ';真值表当前行与中间信号已同步。', '');
    } else {
      notice('已选中 ' + n.label + '(' + n.type + ');按 Delete/Backspace 或点「删除选中」可删除。', '');
    }
    render();
  }
  function handleCell(cell) {
    var existing = nodeAt(cell);
    if (existing) { state.selected = existing.id; render(); return; }
    if (PALETTE.indexOf(state.tool) >= 0) place(state.tool, cell);
  }

  svg.addEventListener('click', function (e) {
    var out = e.target.closest('[data-out]');
    if (out) { handlePinOut(out.getAttribute('data-out')); return; }
    var inp = e.target.closest('[data-in]');
    if (inp) {
      var bits = inp.getAttribute('data-in').split(':');
      handlePinIn(bits[0], parseInt(bits[1], 10));
      return;
    }
    var node = e.target.closest('[data-node]');
    if (node) { handleNode(node.getAttribute('data-node')); return; }
    var cell = e.target.closest('[data-cell]');
    if (cell) { handleCell(parseInt(cell.getAttribute('data-cell'), 10)); return; }
    state.pending = null;
    state.selected = null;
    render();
  });

  svg.addEventListener('keydown', function (e) {
    var cellEl = e.target.closest ? e.target.closest('[data-cell]') : null;
    if (cellEl && (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar')) {
      e.preventDefault();
      handleCell(parseInt(cellEl.getAttribute('data-cell'), 10));
      return;
    }
    if (cellEl && e.key.indexOf('Arrow') === 0) {
      e.preventDefault();
      var idx = parseInt(cellEl.getAttribute('data-cell'), 10);
      var rr = Math.floor(idx / COLS), cc = idx % COLS;
      if (e.key === 'ArrowLeft') cc = Math.max(0, cc - 1);
      if (e.key === 'ArrowRight') cc = Math.min(COLS - 1, cc + 1);
      if (e.key === 'ArrowUp') rr = Math.max(0, rr - 1);
      if (e.key === 'ArrowDown') rr = Math.min(ROWS - 1, rr + 1);
      var next = svg.querySelector('[data-cell="' + (rr * COLS + cc) + '"]');
      if (next && next.focus) next.focus();
      return;
    }
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    var out = e.target.closest('[data-out]');
    if (out) { e.preventDefault(); handlePinOut(out.getAttribute('data-out')); return; }
    var inp = e.target.closest('[data-in]');
    if (inp) {
      e.preventDefault();
      var bits = inp.getAttribute('data-in').split(':');
      handlePinIn(bits[0], parseInt(bits[1], 10));
      return;
    }
    var node = e.target.closest('[data-node]');
    if (node) { e.preventDefault(); handleNode(node.getAttribute('data-node')); }
  });

  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.key === 'Escape') {
      state.pending = null; state.selected = null; notice('已取消接线/选中。', ''); render();
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && state.selected) {
      e.preventDefault();
      removeNode(state.selected);
    }
  });

  function loadPreset(name) {
    var spec = PRESETS[name];
    if (!spec) return;
    pushHistory();
    resetState();
    var map = {};
    spec.nodes.forEach(function (n) {
      var id = 'n' + (state.nextId++);
      map[n.id] = id;
      state.nodes.push({ id: id, type: n.type, cell: n.cell, label: n.label, value: 0 });
      if (n.type === 'SWITCH') state.swCount++;
      else if (n.type === 'LED') state.ledCount++;
      else state.gateCount++;
    });
    Object.keys(spec.conns).forEach(function (target) {
      var bits = target.split(':');
      state.conns[map[bits[0]] + ':' + bits[1]] = map[spec.conns[target]];
    });
    state.selected = null;
    state.pending = null;
    if (name === 'AND' || name === 'OR' || name === 'NOT' || name === 'XOR') currentTask = 'and';
    if (name === 'HALF') currentTask = 'half';
    if (name === 'FULL') currentTask = 'full';
    notice('已装载预置「' + spec.title + '」。真值表由接线实时求值;点「复位空台」可自己重搭。', '');
    if (name === 'FULL') notice('已装载预置「' + spec.title + '」。点「检查当前电路」验证 8 行全加器数据。', '');
    render();
    updateTaskHint();
  }

  /* ---------- 预置电路(只是接线样例,输出仍由求值器实时算) ---------- */
  var PRESETS = {
    AND: {
      title: 'AND 门',
      nodes: [
        { id: 'A', type: 'SWITCH', label: 'A', cell: 5 },
        { id: 'B', type: 'SWITCH', label: 'B', cell: 10 },
        { id: 'G1', type: 'AND', label: 'G1', cell: 6 },
        { id: 'Y1', type: 'LED', label: 'Y1', cell: 7 }
      ],
      conns: { 'G1:0': 'A', 'G1:1': 'B', 'Y1:0': 'G1' }
    },
    OR: {
      title: 'OR 门',
      nodes: [
        { id: 'A', type: 'SWITCH', label: 'A', cell: 5 },
        { id: 'B', type: 'SWITCH', label: 'B', cell: 10 },
        { id: 'G1', type: 'OR', label: 'G1', cell: 6 },
        { id: 'Y1', type: 'LED', label: 'Y1', cell: 7 }
      ],
      conns: { 'G1:0': 'A', 'G1:1': 'B', 'Y1:0': 'G1' }
    },
    NOT: {
      title: 'NOT 门',
      nodes: [
        { id: 'A', type: 'SWITCH', label: 'A', cell: 5 },
        { id: 'G1', type: 'NOT', label: 'G1', cell: 6 },
        { id: 'Y1', type: 'LED', label: 'Y1', cell: 7 }
      ],
      conns: { 'G1:0': 'A', 'Y1:0': 'G1' }
    },
    XOR: {
      title: 'XOR 门',
      nodes: [
        { id: 'A', type: 'SWITCH', label: 'A', cell: 5 },
        { id: 'B', type: 'SWITCH', label: 'B', cell: 10 },
        { id: 'G1', type: 'XOR', label: 'G1', cell: 6 },
        { id: 'Y1', type: 'LED', label: 'Y1', cell: 7 }
      ],
      conns: { 'G1:0': 'A', 'G1:1': 'B', 'Y1:0': 'G1' }
    },
    HALF: {
      title: '半加器',
      nodes: [
        { id: 'A', type: 'SWITCH', label: 'A', cell: 5 },
        { id: 'B', type: 'SWITCH', label: 'B', cell: 10 },
        { id: 'X1', type: 'XOR', label: 'X1', cell: 6 },
        { id: 'A1', type: 'AND', label: 'A1', cell: 11 },
        { id: 'S', type: 'LED', label: 'S', cell: 7 },
        { id: 'C', type: 'LED', label: 'Cout', cell: 12 }
      ],
      conns: {
        'X1:0': 'A', 'X1:1': 'B', 'A1:0': 'A', 'A1:1': 'B',
        'S:0': 'X1', 'C:0': 'A1'
      }
    },
    FULL: {
      title: '全加器(两个半加器 + OR)',
      nodes: [
        { id: 'A', type: 'SWITCH', label: 'A', cell: 5 },
        { id: 'B', type: 'SWITCH', label: 'B', cell: 10 },
        { id: 'CIN', type: 'SWITCH', label: 'Cin', cell: 0 },
        { id: 'X1', type: 'XOR', label: 'X1', cell: 6 },
        { id: 'A1', type: 'AND', label: 'A1', cell: 11 },
        { id: 'X2', type: 'XOR', label: 'X2', cell: 7 },
        { id: 'A2', type: 'AND', label: 'A2', cell: 12 },
        { id: 'O1', type: 'OR', label: 'O1', cell: 13 },
        { id: 'S', type: 'LED', label: 'S', cell: 8 },
        { id: 'C', type: 'LED', label: 'Cout', cell: 14 }
      ],
      conns: {
        'X1:0': 'A', 'X1:1': 'B', 'A1:0': 'A', 'A1:1': 'B',
        'X2:0': 'X1', 'X2:1': 'CIN', 'A2:0': 'X1', 'A2:1': 'CIN',
        'O1:0': 'A1', 'O1:1': 'A2', 'S:0': 'X2', 'C:0': 'O1'
      }
    }
  };

  /* ---------- 任务检查 ---------- */
  function expectedCols(n, fn) {
    var arr = [];
    for (var i = 0; i < (1 << n); i++) {
      var bits = [];
      for (var j = 0; j < n; j++) bits.push((i >> (n - 1 - j)) & 1);
      arr.push(fn.apply(null, bits));
    }
    return arr;
  }
  function eqArr(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function fail(msg) {
    var el = $('#gateTaskResult');
    if (!el) return;
    el.className = 'gate-result bad';
    el.innerHTML = '<b>未通过:</b>' + msg;
  }
  function pass(msg) {
    var el = $('#gateTaskResult');
    if (!el) return;
    el.className = 'gate-result ok';
    el.innerHTML = '<b>通过:</b>' + msg;
  }
  function runCheck() {
    var sw = switches(), ls = leds(), gs = gates();
    var ev = evaluateCurrent();
    if (ev.cycle.length) { fail('先排除组合回路(' + ev.cycle.map(label).join(' → ') + '),再提交。'); return; }
    if (ev.floating.length) { fail('还有 ' + ev.floating.length + ' 个悬空输入:' + ev.floating.join('、') + '。悬空时输出是 X,不能当答案。'); return; }
    if (!sw.length || !ls.length) { fail('至少要有输入开关和输出灯,才能比较真值表。'); return; }
    var data = truthData();
    var actual = data.leds.map(function (l, i) {
      return { name: l.label, vals: data.rows.map(function (r) { return r.out[i]; }) };
    });
    if (currentTask === 'and') {
      if (sw.length !== 2) { fail('任务 1 需要正好 2 个输入开关,当前 ' + sw.length + ' 个。'); return; }
      if (ls.length !== 1) { fail('任务 1 需要正好 1 个输出灯,当前 ' + ls.length + ' 个。'); return; }
      if (!gs.length) { fail('任务 1 要放一个逻辑门;两个开关直接连灯不是「接一个 AND」。'); return; }
      var expAnd = expectedCols(2, function (a, b) { return a & b; });
      if (eqArr(actual[0].vals, expAnd)) {
        pass('4/4 行一致(' + data.rows.length + ' 行全部枚举);' + actual[0].name + ' = A·B,任务 1 完成。');
      } else {
        var badRow = 0;
        for (var i = 0; i < expAnd.length; i++) if (expAnd[i] !== actual[0].vals[i]) { badRow = i; break; }
        fail('第 ' + (badRow + 1) + ' 行(' + data.rows[badRow].bits.join('') + ')期望 ' + expAnd[badRow] + ',实际 ' + actual[0].vals[badRow] + ';检查 AND 的两个输入是否分别接到 A、B。');
      }
      return;
    }
    if (currentTask === 'half') {
      if (sw.length !== 2) { fail('任务 2 需要正好 2 个输入开关,当前 ' + sw.length + ' 个。'); return; }
      if (ls.length !== 2) { fail('任务 2 需要正好 2 个输出灯(和、进位),当前 ' + ls.length + ' 个。'); return; }
      var expectedHalf = [
        { name: '和 S', vals: expectedCols(2, function (a, b) { return a ^ b; }) },
        { name: '进位 Cout', vals: expectedCols(2, function (a, b) { return a & b; }) }
      ];
      reportSet(actual, expectedHalf, data, 4);
      return;
    }
    if (currentTask === 'full') {
      if (sw.length !== 3) { fail('任务 3 需要正好 3 个输入开关(A、B、Cin),当前 ' + sw.length + ' 个。'); return; }
      if (ls.length !== 2) { fail('任务 3 需要正好 2 个输出灯(和、进位),当前 ' + ls.length + ' 个。'); return; }
      if (gs.length < 4) { fail('任务 3 至少需要 4 个门;标准做法是 2 个 XOR + 2 个 AND + 1 个 OR(两个半加器再或起来)。'); return; }
      var expectedFull = [
        { name: '和 S', vals: expectedCols(3, function (a, b, c) { return a ^ b ^ c; }) },
        { name: '进位 Cout', vals: expectedCols(3, function (a, b, c) { return (a & b) | (c & (a ^ b)); }) }
      ];
      reportSet(actual, expectedFull, data, 8);
      return;
    }
  }
  function reportSet(actual, expected, data, rowsWanted) {
    if (actual.length !== expected.length) { fail('输出灯数量应为 ' + expected.length + ' 个,当前 ' + actual.length + ' 个。'); return; }
    var used = {}, mapping = [];
    for (var e = 0; e < expected.length; e++) {
      var found = -1;
      for (var a = 0; a < actual.length; a++) {
        if (used[a]) continue;
        if (eqArr(actual[a].vals, expected[e].vals)) { found = a; break; }
      }
      if (found < 0) {
        var msg = '找不到与「' + expected[e].name + '」真值表一致的输出灯。';
        var firstBad = -1;
        for (var r = 0; r < expected[e].vals.length; r++) {
          if (actual.some(function (x) { return x.vals[r] === expected[e].vals[r]; })) continue;
          firstBad = r; break;
        }
        if (firstBad >= 0) {
          msg += '第 ' + (firstBad + 1) + ' 行(' + data.rows[firstBad].bits.join('') + ')期望 ' + expected[e].name + '=' +
            expected[e].vals[firstBad] + ',当前两个输出都不是这个值。';
        }
        fail(msg);
        return;
      }
      used[found] = true;
      mapping.push(expected[e].name + ' ← ' + actual[found].name);
    }
    pass(rowsWanted + '/' + rowsWanted + ' 行一致(' + data.rows.length + ' 行全部枚举);' + mapping.join('、') + '。');
  }
  function updateTaskHint() {
    var el = $('#gateTaskResult');
    if (!el) return;
    var hints = {
      and: '任务 1:放 2 个输入开关、1 个 AND 门、1 个输出灯并接线,然后点「检查当前电路」。',
      half: '任务 2:用 XOR(和)+ AND(进位)搭半加器,两个输出灯都接好后检查。',
      full: '任务 3:先搭两个半加器,再用 OR 把两个进位或起来;检查会枚举 8 行,8/8 一致才算通过。'
    };
    el.className = 'gate-result';
    el.textContent = hints[currentTask] || '先选一个任务。';
  }

  /* ---------- 按钮绑定 ---------- */
  root.addEventListener('click', function (e) {
    var t = e.target;
    var tool = t.closest ? t.closest('[data-tool]') : null;
    if (tool) {
      state.tool = tool.getAttribute('data-tool');
      state.pending = null;
      notice('已选元件「' + state.tool + '」:点一个空格放置。', '');
      render();
      return;
    }
    var preset = t.closest ? t.closest('[data-preset]') : null;
    if (preset) { loadPreset(preset.getAttribute('data-preset')); return; }
    var task = t.closest ? t.closest('[data-task]') : null;
    if (task) {
      currentTask = task.getAttribute('data-task');
      updateTaskHint();
      return;
    }
    var srcBtn = t.closest ? t.closest('[data-source]') : null;
    if (srcBtn) { handlePinOut(srcBtn.getAttribute('data-source')); return; }
    var tgtBtn = t.closest ? t.closest('[data-target]') : null;
    if (tgtBtn) {
      var parts = tgtBtn.getAttribute('data-target').split(':');
      handlePinIn(parts[0], parseInt(parts[1], 10));
      return;
    }
    if (t.id === 'gateUndo') undo();
    else if (t.id === 'gateReset') {
      pushHistory(); resetState(); notice('已复位为空台:自己放开关、门和灯试试。', ''); render(); updateTaskHint();
    } else if (t.id === 'gateCancel') {
      state.pending = null; notice('已取消接线。', ''); render();
    } else if (t.id === 'gateDelete') {
      if (state.selected) removeNode(state.selected);
      else notice('先点选一个元件,再删除;也可以按 Delete 键。', ''), render();
    } else if (t.id === 'gateCheck') runCheck();
  });

  var truthTable = $('#gateTruth');
  if (truthTable) {
    truthTable.addEventListener('click', function (e) {
      var tr = e.target.closest('[data-truth-row]');
      if (!tr) return;
      var sw = switches();
      var i = parseInt(tr.getAttribute('data-truth-row'), 10);
      sw.forEach(function (s, j) { s.value = (i >> (sw.length - 1 - j)) & 1; });
      notice('已把真值表第 ' + (i + 1) + ' 行套到输入开关上;中间信号按这一行更新。', '');
      render();
    });
  }

  window.addEventListener('resize', function () { /* SVG 自适应,不需要重绘 */ });

  /* 只读调试接口:供本地无头验收调用,不参与页面展示逻辑 */
  window.__gateLab = {
    loadPreset: loadPreset,
    reset: function () { pushHistory(); resetState(); render(); updateTaskHint(); },
    getState: function () { return JSON.parse(snapshot()); },
    getTruth: truthData,
    check: function (task) { if (task) currentTask = task; runCheck(); return $('#gateTaskResult') ? $('#gateTaskResult').textContent : ''; },
    setTask: function (t) { currentTask = t; updateTaskHint(); },
    clickCell: function (cell) { handleCell(cell); },
    clickOut: function (id) { handlePinOut(id); },
    clickIn: function (target, idx) { handlePinIn(target, idx); },
    place: place
  };

  updateTaskHint();
  render();
})();
