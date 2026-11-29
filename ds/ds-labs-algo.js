/* ds-labs-algo.js — 数据结构演示(下):堆、哈夫曼、图、查找、排序
 * 纯原生 JS,无外部库。所有步骤由算法实际运行生成。
 */
(function () {
  'use strict';
  var $id = function (id) { return document.getElementById(id); };
  function esc(s) {
    var d = document.createElement('div');
    d.textContent = String(s);
    return d.innerHTML;
  }
  function bind(root, sel, fn) {
    if (!root) return;
    root.querySelectorAll(sel).forEach(function (b) { b.addEventListener('click', fn); });
  }
  function setStatus(id, text, bad) {
    var el = $id(id);
    if (!el) return;
    el.textContent = text;
    el.className = 'demo-status' + (bad ? ' bad' : '');
  }

  /* ============ 6. 堆:插入与删除堆顶 ============ */
  (function () {
    var root = $id('lab-heap');
    if (!root) return;
    var stage = $id('heapStage');
    var base = [3, 9, 4, 12, 10, 11, 7];
    var frames = [], idx = 0;
    var POS = [[300, 34], [180, 112], [420, 112], [110, 196], [250, 196], [370, 196], [490, 196], [70, 268], [150, 268]];
    function heapOk(arr) {
      for (var i = 1; i < arr.length; i++) if (arr[(i - 1) >> 1] > arr[i]) return false;
      return true;
    }
    function render(arr, hl, msg) {
      var html = '<div class="cells">';
      arr.forEach(function (v, i) {
        html += '<div class="cell' + (hl && hl.indexOf(i) >= 0 ? ' hl' : '') + '"><span class="idx">' + i + '</span>' + v + '</div>';
      });
      html += '</div><svg class="tree-svg" viewBox="0 0 580 300" role="img" aria-label="最小堆的完全二叉树">';
      arr.forEach(function (v, i) {
        if (i > 0) {
          var p = (i - 1) >> 1;
          html += '<line x1="' + POS[p][0] + '" y1="' + POS[p][1] + '" x2="' + POS[i][0] + '" y2="' + POS[i][1] + '" stroke="#2c4257" stroke-width="1.4"/>';
        }
      });
      arr.forEach(function (v, i) {
        var active = hl && hl.indexOf(i) >= 0;
        html += '<g class="tnode' + (active ? ' cur' : '') + '"><circle cx="' + POS[i][0] + '" cy="' + POS[i][1] + '" r="22"/><text x="' + POS[i][0] + '" y="' + (POS[i][1] + 5) + '">' + v + '</text></g>';
      });
      html += '</svg>';
      stage.innerHTML = html;
      setStatus('heapStatus', msg + (heapOk(arr) ? ' 当前数组满足最小堆性质(父 ≤ 子)。' : ' 注意:当前数组不满足最小堆性质。'));
    }
    function insert(v) {
      var arr = base.slice(), list = [];
      arr.push(v);
      list.push({ arr: arr.slice(), hl: [arr.length - 1], msg: '插入 ' + v + ' 到数组末尾;然后与父结点比较,小的上浮。' });
      var i = arr.length - 1;
      while (i > 0) {
        var p = (i - 1) >> 1;
        list.push({ arr: arr.slice(), hl: [i, p], msg: '比较 arr[' + i + ']=' + arr[i] + ' 与父 arr[' + p + ']=' + arr[p] + '。' });
        if (arr[p] <= arr[i]) { list.push({ arr: arr.slice(), hl: [i, p], msg: '父 ≤ 子,停止上浮;插入完成。' }); break; }
        var tmp = arr[p]; arr[p] = arr[i]; arr[i] = tmp;
        list.push({ arr: arr.slice(), hl: [p, i], msg: '父 > 子,交换;继续向上比较。' });
        i = p;
      }
      base = arr; frames = list; idx = 0; render(arr, list[0].hl, list[0].msg);
    }
    function pop() {
      if (!base.length) { setStatus('heapStatus', '堆已空。', true); return; }
      var arr = base.slice(), list = [], top = arr[0];
      var last = arr.pop();
      list.push({ arr: arr.slice(), hl: [], msg: '删除堆顶 ' + top + ':把最后一个元素 ' + last + ' 移到根,再向下调整。' });
      if (arr.length) {
        arr[0] = last;
        var i = 0;
        while (true) {
          var l = i * 2 + 1, r = i * 2 + 2, small = i;
          if (l < arr.length) { list.push({ arr: arr.slice(), hl: [i, l], msg: '比较当前结点与左孩子。' }); if (arr[l] < arr[small]) small = l; }
          if (r < arr.length) { list.push({ arr: arr.slice(), hl: [i, r], msg: '比较当前较小者与右孩子。' }); if (arr[r] < arr[small]) small = r; }
          if (small === i) { list.push({ arr: arr.slice(), hl: [i], msg: '父 ≤ 两个孩子,停止下沉;删除完成。' }); break; }
          var tmp = arr[i]; arr[i] = arr[small]; arr[small] = tmp;
          list.push({ arr: arr.slice(), hl: [i, small], msg: '父 > 较小孩子,交换;继续向下。' });
          i = small;
        }
      }
      base = arr; frames = list; idx = 0; render(arr, list[0].hl, list[0].msg);
    }
    if (!root.querySelector('#heapStep')) return;
    $id('heapInsert1').addEventListener('click', function () { insert(1); });
    $id('heapInsert6').addEventListener('click', function () { insert(6); });
    $id('heapDelete').addEventListener('click', pop);
    $id('heapStep').addEventListener('click', function () {
      if (!frames.length) return;
      if (idx < frames.length - 1) { idx++; render(frames[idx].arr, frames[idx].hl, frames[idx].msg); }
      else setStatus('heapStatus', '这一操作已播放完;当前数组:' + base.join(', '));
    });
    $id('heapReset').addEventListener('click', function () { base = [3, 9, 4, 12, 10, 11, 7]; frames = []; idx = 0; render(base, [], '已复位为最小堆数组。'); });
    render(base, [], '最小堆:根 3,父结点总不大于孩子。点“插入 1”或“删除堆顶”看调整过程。');
  })();

  /* ============ 7. 哈夫曼树 ============ */
  (function () {
    var root = $id('lab-huffman');
    if (!root) return;
    var stage = $id('hufStage'), codesEl = $id('hufCodes');
    var SYMS = [['传', 12], ['感', 9], ['器', 8], ['报', 6], ['警', 5], ['通', 4]];
    var frames = [], idx = 0;
    function build() {
      var forest = SYMS.map(function (s) { return { ch: s[0], w: s[1], left: null, right: null }; });
      var list = [];
      list.push({ forest: forest.map(function (n) { return n.ch + n.w; }).join('  '), msg: '初始:6 个字符按频次排队,每次取最小的两个合并。' });
      var guard = 0;
      while (forest.length > 1 && guard++ < 20) {
        forest.sort(function (a, b) { return a.w - b.w || String(a.ch).localeCompare(String(b.ch)); });
        var a = forest.shift(), b = forest.shift();
        var parent = { ch: a.ch + b.ch, w: a.w + b.w, left: a, right: b };
        forest.push(parent);
        list.push({ forest: forest.slice().sort(function (x, y) { return x.w - y.w; }).map(function (n) { return n.ch + n.w; }).join('  '), msg: '合并最小的 ' + a.ch + '(' + a.w + ') 与 ' + b.ch + '(' + b.w + ') → ' + parent.ch + '(' + parent.w + ')。' });
      }
      var finalTree = forest[0], codes = {}, depths = {};
      (function walk(n, prefix, d) {
        if (!n.left && !n.right) { codes[n.ch] = prefix || '0'; depths[n.ch] = d; return; }
        walk(n.left, prefix + '0', d + 1);
        walk(n.right, prefix + '1', d + 1);
      })(finalTree, '', 0);
      var wpl = 0;
      SYMS.forEach(function (s) { wpl += s[1] * (depths[s[0]] || 0); });
      list.push({ forest: '完成', msg: '哈夫曼树完成。编码:左 0、右 1;加权路径长度 WPL=' + wpl + '(越小越省)。', final: true });
      return { list: list, codes: codes, wpl: wpl };
    }
    function render(f) {
      var html = '<div class="forest">';
      f.forest.split('  ').forEach(function (x) { if (x) html += '<span class="forest-node">' + esc(x) + '</span>'; });
      html += '</div>';
      stage.innerHTML = html;
      setStatus('hufStatus', f.msg);
    }
    function run() {
      var built = build();
      frames = built.list; idx = 0; render(frames[0]);
      if (codesEl) {
        var html = '<table><tr><th>字符</th><th>频次</th><th>编码</th></tr>';
        SYMS.forEach(function (s) { html += '<tr><td>' + s[0] + '</td><td>' + s[1] + '</td><td><code>' + built.codes[s[0]] + '</code></td></tr>'; });
        html += '</table><p class="demo-log">WPL = Σ 频次×码长 = ' + built.wpl + ';频次高的字符码更短。</p>';
        codesEl.innerHTML = html;
      }
      return built;
    }
    if (!root.querySelector('#hufStep')) return;
    $id('hufStep').addEventListener('click', function () {
      if (!frames.length) { run(); return; }
      if (idx < frames.length - 1) { idx++; render(frames[idx]); }
      else setStatus('hufStatus', frames[frames.length - 1].msg);
    });
    $id('hufRun').addEventListener('click', function () { run(); idx = frames.length - 1; render(frames[idx]); });
    $id('hufReset').addEventListener('click', function () { frames = []; idx = 0; stage.innerHTML = ''; if (codesEl) codesEl.innerHTML = ''; setStatus('hufStatus', '已复位:点“下一步构建”或“直接完成”。'); });
    render({ forest: '通4 警5 报6 器8 感9 传12', msg: '初始:6 个字符按频次排队。点“下一步构建”看每次合并,或点“直接完成”看编码与 WPL。' });
  })();

  /* ============ 8. 图:BFS / DFS ============ */
  (function () {
    var root = $id('lab-graph');
    if (!root) return;
    var stage = $id('graphStage');
    var nodes = { A: { x: 80, y: 70 }, B: { x: 230, y: 40 }, C: { x: 180, y: 170 }, D: { x: 340, y: 120 }, E: { x: 420, y: 230 }, F: { x: 280, y: 250 } };
    var adj = { A: ['B', 'C'], B: ['A', 'C', 'D'], C: ['A', 'B', 'D', 'E'], D: ['B', 'C', 'E', 'F'], E: ['C', 'D', 'F'], F: ['D', 'E'] };
    var edges = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['B', 'D'], ['C', 'D'], ['C', 'E'], ['D', 'E'], ['D', 'F'], ['E', 'F']];
    var frames = [], idx = 0;
    function build(mode) {
      var list = [], visited = [], order = [], struct = ['A'];
      while (struct.length) {
        var cur = mode === 'bfs' ? struct.shift() : struct.pop();
        if (visited.indexOf(cur) >= 0) continue;
        visited.push(cur); order.push(cur);
        var next = adj[cur].filter(function (x) { return visited.indexOf(x) < 0; });
        if (mode === 'bfs') struct = struct.concat(next);
        else struct = struct.concat(next);
        list.push({ visited: visited.slice(), cur: cur, struct: struct.slice(), msg: '访问 ' + cur + ';把未访问邻居 ' + (next.join('、') || '无') + ' 放入' + (mode === 'bfs' ? '队列' : '栈') + '。' });
      }
      list.push({ visited: visited.slice(), cur: null, struct: [], msg: '遍历结束:访问顺序 ' + order.join(' → ') + '。BFS 用队列分层,DFS 用栈一条路走到底。' });
      return list;
    }
    function render(f) {
      var html = '<svg class="graph-svg" viewBox="0 0 520 300" role="img" aria-label="六个顶点的无向图">';
      edges.forEach(function (e) {
        var a = nodes[e[0]], b = nodes[e[1]];
        var active = f.cur && (e[0] === f.cur || e[1] === f.cur);
        html += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="' + (active ? '#5eead4' : '#2c4257') + '" stroke-width="' + (active ? 2.2 : 1.4) + '"/>';
      });
      Object.keys(nodes).forEach(function (id) {
        var n = nodes[id], v = f.visited.indexOf(id) >= 0, cur = f.cur === id;
        html += '<g class="gnode' + (v ? ' visited' : '') + (cur ? ' cur' : '') + '"><circle cx="' + n.x + '" cy="' + n.y + '" r="20"/>' +
          '<text x="' + n.x + '" y="' + (n.y + 5) + '">' + id + '</text></g>';
      });
      html += '</svg>';
      html += '<p class="demo-log">已访问:' + (f.visited.join(' → ') || '(空)') + ';' + (f.cur ? '当前 ' + f.cur + ';' : '') + '容器内容:[' + f.struct.join(', ') + ']</p>';
      stage.innerHTML = html;
      setStatus('graphStatus', f.msg);
    }
    function start(mode) {
      root.querySelectorAll('[data-gmode]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-gmode') === mode); });
      frames = build(mode); idx = 0; render(frames[0]);
    }
    function step() {
      if (!frames.length) { setStatus('graphStatus', '先选 BFS 或 DFS。'); return; }
      if (idx < frames.length - 1) { idx++; render(frames[idx]); }
      else setStatus('graphStatus', frames[frames.length - 1].msg);
    }
    bind(root, '[data-gmode]', function (e) { start(e.currentTarget.getAttribute('data-gmode')); });
    $id('graphStep').addEventListener('click', step);
    $id('graphReset').addEventListener('click', function () { frames = []; idx = 0; stage.innerHTML = ''; setStatus('graphStatus', '已复位:选 BFS 或 DFS 从 A 开始。'); });
    render({ visited: [], cur: null, struct: [], msg: '无向图 A–F。先选 BFS/DFS,再点“下一步”;注意队列与栈里内容的区别。' });
  })();

  /* ============ 9. 查找:二分查找 ============ */
  (function () {
    var root = $id('lab-search');
    if (!root) return;
    var stage = $id('searchStage');
    var DATA = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
    var frames = [], idx = 0;
    function build(target) {
      var list = [], low = 0, high = DATA.length - 1, comps = 0;
      list.push({ low: low, high: high, mid: null, comps: 0, msg: '在有序数组里找 ' + target + ':low=0、high=' + high + ';每次比较中间元素。' });
      while (low <= high) {
        var mid = (low + high) >> 1; comps++;
        if (DATA[mid] === target) {
          list.push({ low: low, high: high, mid: mid, comps: comps, msg: '中间下标 mid=' + mid + ',值 ' + DATA[mid] + ' 等于目标 → 找到,共 ' + comps + ' 次比较。' });
          return list;
        }
        if (DATA[mid] < target) {
          list.push({ low: low, high: high, mid: mid, comps: comps, msg: 'mid=' + mid + ' 的值 ' + DATA[mid] + ' < ' + target + ' → 目标在右半边,low=' + (mid + 1) + '。' });
          low = mid + 1;
        } else {
          list.push({ low: low, high: high, mid: mid, comps: comps, msg: 'mid=' + mid + ' 的值 ' + DATA[mid] + ' > ' + target + ' → 目标在左半边,high=' + (mid - 1) + '。' });
          high = mid - 1;
        }
      }
      list.push({ low: low, high: high, mid: null, comps: comps, msg: 'low > high:数组中没有 ' + target + ';按序应插在下标 ' + low + ' 前,共 ' + comps + ' 次比较。', bad: true });
      return list;
    }
    function render(f) {
      var html = '<div class="cells">';
      DATA.forEach(function (v, i) {
        var inRange = f.low <= i && i <= f.high;
        var cls = 'cell' + (f.mid === i ? ' hl' : '') + (inRange ? '' : ' dim');
        html += '<div class="' + cls + '"><span class="idx">' + i + '</span>' + v + '</div>';
      });
      html += '</div>';
      html += '<p class="demo-log">low=' + f.low + ';high=' + f.high + ';mid=' + (f.mid === null ? '—' : f.mid) + ';比较 ' + f.comps + ' 次。</p>';
      stage.innerHTML = html;
      setStatus('searchStatus', f.msg, f.bad);
    }
    function start(target) { frames = build(target); idx = 0; render(frames[0]); }
    root.querySelectorAll('[data-target]').forEach(function (b) {
      b.addEventListener('click', function () { start(parseInt(b.getAttribute('data-target'), 10)); });
    });
    $id('searchStep').addEventListener('click', function () {
      if (!frames.length) { setStatus('searchStatus', '先选一个目标值。'); return; }
      if (idx < frames.length - 1) { idx++; render(frames[idx]); }
      else setStatus('searchStatus', frames[frames.length - 1].msg, frames[frames.length - 1].bad);
    });
    $id('searchReset').addEventListener('click', function () { frames = []; idx = 0; stage.innerHTML = ''; setStatus('searchStatus', '已复位:选一个目标值开始。'); });
    render({ low: 0, high: DATA.length - 1, mid: null, comps: 0, msg: '数组已排序(这是二分的前提)。选目标 23 / 2 / 91 / 40,再点“下一步”。' });
  })();

  /* ============ 10. 排序:多种算法同台 ============ */
  (function () {
    var root = $id('lab-sort');
    if (!root) return;
    var stage = $id('sortStage');
    var BASE = [{ v: 5, t: '' }, { v: 2, t: '' }, { v: 9, t: '' }, { v: 1, t: '' }, { v: 7, t: '' }, { v: 3, t: 'a' }, { v: 8, t: '' }, { v: 3, t: 'b' }];
    var frames = [], idx = 0, current = 'bubble';

    function clone(a) { return a.map(function (x) { return { v: x.v, t: x.t }; }); }
    function snap(arr, hl, msg, comps, swaps) {
      frames.push({ arr: clone(arr), hl: hl || [], msg: msg, comps: comps, swaps: swaps });
    }
    function bubble() {
      var a = clone(BASE), comps = 0, swaps = 0, n = a.length;
      snap(a, [], '冒泡排序:每趟把最大的“冒”到末尾;带 a/b 标签的两个 3 用来观察稳定性。', comps, swaps);
      for (var i = 0; i < n - 1; i++) {
        for (var j = 0; j < n - 1 - i; j++) {
          comps++;
          if (a[j].v > a[j + 1].v) { var t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swaps++; }
        }
        snap(a, [n - 1 - i], '第 ' + (i + 1) + ' 趟结束:位置 ' + (n - 1 - i) + ' 已确定。', comps, swaps);
      }
      return frames;
    }
    function insertion() {
      var a = clone(BASE), comps = 0, moves = 0;
      snap(a, [], '插入排序:把当前元素插入左边已排好序的部分;相等元素不交换,天然稳定。', comps, moves);
      for (var i = 1; i < a.length; i++) {
        var key = a[i], j = i - 1;
        while (j >= 0 && a[j].v > key.v) { comps++; a[j + 1] = a[j]; j--; moves++; }
        if (j >= 0) comps++;
        a[j + 1] = key;
        snap(a, [i], '插入第 ' + i + ' 个元素;比较 ' + comps + ' 次、移动 ' + moves + ' 次。', comps, moves);
      }
      return frames;
    }
    function selection() {
      var a = clone(BASE), comps = 0, swaps = 0;
      snap(a, [], '选择排序:每趟从无序区找最小值,与无序区首位交换;交换跨距离,可能不稳定。', comps, swaps);
      for (var i = 0; i < a.length - 1; i++) {
        var min = i;
        for (var j = i + 1; j < a.length; j++) { comps++; if (a[j].v < a[min].v) min = j; }
        if (min !== i) { var t = a[i]; a[i] = a[min]; a[min] = t; swaps++; }
        snap(a, [i], '第 ' + (i + 1) + ' 趟:选定位置 ' + i + '。', comps, swaps);
      }
      return frames;
    }
    function mergeSort() {
      var a = clone(BASE), comps = 0, moves = 0;
      snap(a, [], '归并排序:先分到单元素,再两两合并;合并时相等取左边,因此稳定。', comps, moves);
      function ms(lo, hi) {
        if (hi - lo <= 1) return a.slice(lo, hi);
        var mid = (lo + hi) >> 1;
        var left = ms(lo, mid), right = ms(mid, hi), out = [], i = 0, j = 0;
        while (i < left.length && j < right.length) {
          comps++;
          if (left[i].v <= right[j].v) out.push(left[i++]);
          else { out.push(right[j++]); moves++; }
        }
        while (i < left.length) out.push(left[i++]);
        while (j < right.length) out.push(right[j++]);
        for (var k = 0; k < out.length; k++) a[lo + k] = out[k];
        snap(a, [lo, hi - 1], '合并区间 [' + lo + ',' + (hi - 1) + '];比较 ' + comps + ' 次、移动 ' + moves + ' 次。', comps, moves);
        return out;
      }
      ms(0, a.length);
      return frames;
    }
    function quickSort() {
      var a = clone(BASE), comps = 0, swaps = 0;
      snap(a, [], '快速排序(以末元素为基准):分区后基准归位;相等元素可能被跨距离交换,所以不稳定。', comps, swaps);
      function qs(lo, hi) {
        if (lo >= hi) return;
        var pivot = a[hi], i = lo - 1;
        for (var j = lo; j < hi; j++) {
          comps++;
          if (a[j].v <= pivot.v) { i++; var t = a[i]; a[i] = a[j]; a[j] = t; swaps++; }
        }
        var t2 = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t2; swaps++;
        snap(a, [i + 1], '基准 ' + pivot.v + ' 归位到 ' + (i + 1) + '。', comps, swaps);
        qs(lo, i); qs(i + 2, hi);
      }
      qs(0, a.length - 1);
      return frames;
    }
    function heapSort() {
      var a = clone(BASE), comps = 0, swaps = 0;
      snap(a, [], '堆排序:先建大顶堆,再不断把堆顶换到末尾并缩小堆。', comps, swaps);
      function sift(n, i) {
        while (true) {
          var l = 2 * i + 1, r = 2 * i + 2, big = i;
          if (l < n) { comps++; if (a[l].v > a[big].v) big = l; }
          if (r < n) { comps++; if (a[r].v > a[big].v) big = r; }
          if (big === i) return;
          var t = a[i]; a[i] = a[big]; a[big] = t; swaps++;
          i = big;
        }
      }
      for (var i = (a.length >> 1) - 1; i >= 0; i--) sift(a.length, i);
      snap(a, [], '建堆完成:根是最大值;开始逐个把堆顶换到末尾。', comps, swaps);
      for (var end = a.length - 1; end > 0; end--) {
        var t = a[0]; a[0] = a[end]; a[end] = t; swaps++;
        sift(end, 0);
        snap(a, [end], '把最大值放到位置 ' + end + '。', comps, swaps);
      }
      return frames;
    }
    function render(f) {
      var html = '<div class="cells">';
      f.arr.forEach(function (x, i) {
        html += '<div class="cell' + (f.hl.indexOf(i) >= 0 ? ' hl' : '') + '"><span class="idx">' + i + '</span>' + x.v +
          (x.t ? '<span class="tag">' + x.t + '</span>' : '') + '</div>';
      });
      html += '</div>';
      var tags = f.arr.filter(function (x) { return x.t; }).map(function (x) { return x.v + x.t; }).join(' ');
      html += '<p class="demo-log">比较 ' + f.comps + ' 次、交换/移动 ' + f.swaps + ' 次;标签顺序:[' + tags + ']</p>';
      stage.innerHTML = html;
      setStatus('sortStatus', f.msg + (idx === frames.length - 1 ? ' 最终数组:' + f.arr.map(function (x) { return x.v; }).join(', ') + '。' : ''));
    }
    function start(type) {
      current = type;
      root.querySelectorAll('[data-sort]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-sort') === type); });
      frames = [];
      ({ bubble: bubble, insertion: insertion, selection: selection, merge: mergeSort, quick: quickSort, heap: heapSort }[type])();
      idx = 0; render(frames[0]);
    }
    function step() {
      if (!frames.length) { setStatus('sortStatus', '先选一种排序算法。'); return; }
      if (idx < frames.length - 1) { idx++; render(frames[idx]); }
      else setStatus('sortStatus', frames[frames.length - 1].msg);
    }
    bind(root, '[data-sort]', function (e) { start(e.currentTarget.getAttribute('data-sort')); });
    $id('sortStep').addEventListener('click', step);
    $id('sortRun').addEventListener('click', function () { if (!frames.length) start(current); idx = frames.length - 1; render(frames[idx]); });
    $id('sortReset').addEventListener('click', function () { frames = []; idx = 0; stage.innerHTML = ''; setStatus('sortStatus', '已复位:选一种排序算法开始。'); });
    render({ arr: BASE, hl: [], comps: 0, swaps: 0, msg: '同一组 8 个数(两个 3 带 a/b 标签)。先选一种算法,点“下一步”逐趟看,或点“跑完”。' });
  })();

  window.__dsLabs = window.__dsLabs || { ready: true };
  window.__dsLabs.algo = true;
})();
