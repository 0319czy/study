/* ds-labs-seq.js — 第 3 章固定夹具演示 + 第 1 章自查小部件(纯原生 JS)
 * 固定夹具:容量 5,初始 [10,30,40];索引 1 插入 20;再删除下标 2。
 * 逐步显示:数组内容、长度、移动次数、返回值/界限。
 */
(function () {
  'use strict';

  /* ---------- 第 1 章:点选自查 ---------- */
  document.querySelectorAll('[data-selfcheck]').forEach(function (root) {
    var status = root.querySelector('.selfcheck-status');
    var answered = false;
    function reset() {
      answered = false;
      root.querySelectorAll('[data-answer]').forEach(function (b) { b.classList.remove('correct', 'wrong'); });
      if (status) { status.textContent = '选一个答案。'; status.className = 'demo-status selfcheck-status'; }
    }
    root.querySelectorAll('[data-answer]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (answered) return;
        answered = true;
        var ok = b.getAttribute('data-correct') === '1';
        b.classList.add(ok ? 'correct' : 'wrong');
        if (status) {
          status.textContent = ok
            ? '对:哈希表平均 O(1) 定位,适合反复按键查询;数组线性查找平均 O(n),链表还要走指针。'
            : '再想:反复按 ID 查询要的是平均接近常数;数组顺序查找是 O(n)。正确答案是哈希表。';
          status.className = 'demo-status selfcheck-status ' + (ok ? 'ok' : 'bad');
        }
      });
    });
    var r = root.querySelector('.js-selfcheck-reset');
    if (r) r.addEventListener('click', reset);
  });

  /* ---------- 第 3 章:顺序表固定夹具 ---------- */
  var root = document.getElementById('lab-seq-fixed');
  if (!root) return;
  var CAP = 5;
  var stage = document.getElementById('seqStage');
  var status = document.getElementById('seqStatus');
  var log = document.getElementById('seqLog');
  var frames = [], idx = 0;
  var current = { data: [10, 30, 40, null, null], len: 3 };

  function setStatus(text, cls) {
    if (!status) return;
    status.textContent = text;
    status.className = 'demo-status ' + (cls || '');
  }
  function clone(a) { return a.slice(); }
  function frame(data, len, msg, opt) {
    var f = { data: clone(data), len: len, msg: msg, hl: (opt && opt.hl) || [], moves: (opt && opt.moves) || 0, ret: opt && opt.ret !== undefined ? opt.ret : null };
    frames.push(f);
  }
  function render(f) {
    if (!stage) return;
    var html = '<div class="cells">';
    f.data.forEach(function (v, i) {
      var cls = 'cell' + (v === null ? ' empty' : '') + (f.hl.indexOf(i) >= 0 ? ' hl' : '');
      html += '<div class="' + cls + '"><span class="idx">' + i + '</span>' + (v === null ? '·' : v) + '</div>';
    });
    html += '</div>';
    html += '<p class="demo-log">length=' + f.len + ' / cap=' + CAP + ';本次移动=' + f.moves +
      ';返回值=' + (f.ret === null ? '—' : f.ret) + ';下标范围 0..' + f.len + '(插入),0..' + (f.len - 1) + '(删除/读)。</p>';
    stage.innerHTML = html;
    setStatus(f.msg);
  }
  function play(list) {
    if (!list.length) return;
    frames = list;
    idx = 0;
    render(frames[0]);
  }
  function next() {
    if (!frames.length) { setStatus('先点一个操作。'); return; }
    if (idx < frames.length - 1) { idx++; render(frames[idx]); }
    else setStatus(frames[frames.length - 1].msg + ' 已到最后一帧;可复位重做。');
  }
  function reset() {
    current = { data: [10, 30, 40, null, null], len: 3 };
    frames = [];
    idx = 0;
    if (stage) stage.innerHTML = '';
    if (log) log.textContent = '夹具:容量 5,初始 [10,30,40],length=3;索引 1 插入 20,再删除下标 2。';
    setStatus('已复位:容量 5,[10,30,40]。点“插入 20 到索引 1”,再逐步点“下一步”。');
    if (window.__seqLab) window.__seqLab.current = current;
  }
  function doInsert() {
    var a = current.data.slice();
    var len = current.len;
    var list = [];
    if (len >= CAP) {
      list.push({ data: a, len: len, msg: '插入失败:容量已满(5/5),返回 0,数组与长度不变。', hl: [], moves: 0, ret: 0 });
      play(list);
      return;
    }
    if (1 < 0 || 1 > len) {
      list.push({ data: a, len: len, msg: '插入失败:索引越界,返回 0,不移动。', hl: [], moves: 0, ret: 0 });
      play(list);
      return;
    }
    list.push({ data: a.slice(), len: len, msg: '插入 20 到索引 1:容量 5 足够,索引 1 在 0..' + len + ' 内。从尾部开始右移。', hl: [1], moves: 0, ret: null });
    var moves = 0;
    for (var i = len; i > 1; i--) {
      a[i] = a[i - 1];
      a[i - 1] = null;
      moves++;
      list.push({ data: a.slice(), len: len, msg: '把原索引 ' + (i - 1) + ' 的值右移到 ' + i + ';本次移动 ' + moves + ' 次;length 暂不变。', hl: [i - 1, i], moves: moves, ret: null });
    }
    a[1] = 20;
    current = { data: a, len: len + 1 };
    list.push({ data: a.slice(), len: len + 1, msg: '写入索引 1=20,length 从 ' + len + ' 变 ' + (len + 1) + ';返回 1。结果 [10,20,30,40]。', hl: [1], moves: moves, ret: 1 });
    play(list);
    if (window.__seqLab) window.__seqLab.current = current;
  }
  function doDelete() {
    var a = current.data.slice();
    var len = current.len;
    var list = [];
    if (len === 0) {
      list.push({ data: a, len: 0, msg: '删除失败:表为空,返回 0。', hl: [], moves: 0, ret: 0 });
      play(list);
      return;
    }
    var index = 2;
    if (index < 0 || index >= len) {
      list.push({ data: a, len: len, msg: '删除失败:索引 ' + index + ' 越界(合法 0..' + (len - 1) + '),返回 0。', hl: [], moves: 0, ret: 0 });
      play(list);
      return;
    }
    var value = a[index];
    list.push({ data: a.slice(), len: len, msg: '删除下标 2:先读返回值 ' + value + ';length 暂不变,准备左移。', hl: [2], moves: 0, ret: null });
    var moves = 0;
    for (var i = index; i < len - 1; i++) {
      a[i] = a[i + 1];
      a[i + 1] = null;
      moves++;
      list.push({ data: a.slice(), len: len, msg: '把索引 ' + (i + 1) + ' 的值左移到 ' + i + ';本次移动 ' + moves + ' 次。', hl: [i, i + 1], moves: moves, ret: null });
    }
    current = { data: a, len: len - 1 };
    list.push({ data: a.slice(), len: len - 1, msg: 'length 从 ' + len + ' 变 ' + (len - 1) + ';删除返回值为 ' + value + ';返回状态 1。结果 [10,20,40]。', hl: [], moves: moves, ret: 1 });
    play(list);
    if (window.__seqLab) window.__seqLab.current = current;
  }
  function doBad() {
    var a = current.data.slice();
    play([{ data: a.slice(), len: current.len, msg: '越界示例:在索引 9 插入 → 合法范围是 0..' + current.len + ',返回 0;length/数组不变。', hl: [], moves: 0, ret: 0 }]);
  }
  function doFill() {
    var a = current.data.slice();
    var len = current.len;
    var list = [];
    if (len < 4) {
      a[len] = 40; len++;
    }
    if (len < 5) {
      a[len] = 50; len++;
    }
    list.push({ data: a.slice(), len: len, msg: '填到 length=' + len + '/5(没有移动);再插 60 应因满失败。', hl: [], moves: 0, ret: null });
    if (len >= CAP) {
      list.push({ data: a.slice(), len: len, msg: '容量满:插入 60 到索引 ' + len + ' 失败,返回 0;数组与 length 不变(5/5)。', hl: [], moves: 0, ret: 0 });
    } else {
      list.push({ data: a.slice(), len: len, msg: '容量未满,仍可插入;本演示仅展示满判定。', hl: [], moves: 0, ret: null });
    }
    current = { data: a, len: len };
    play(list);
    if (window.__seqLab) window.__seqLab.current = current;
  }

  var ins = document.getElementById('seqInsert');
  var del = document.getElementById('seqDelete');
  var bad = document.getElementById('seqBad');
  var fill = document.getElementById('seqFill');
  var step = document.getElementById('seqStep');
  var rst = document.getElementById('seqReset');
  if (ins) ins.addEventListener('click', doInsert);
  if (del) del.addEventListener('click', doDelete);
  if (bad) bad.addEventListener('click', doBad);
  if (fill) fill.addEventListener('click', doFill);
  if (step) step.addEventListener('click', next);
  if (rst) rst.addEventListener('click', reset);

  window.__seqLab = { current: current, reset: reset, step: next, insert: doInsert, del: doDelete, bad: doBad, fill: doFill };
  reset();
})();
