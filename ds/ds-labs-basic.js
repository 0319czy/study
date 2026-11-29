/* ds-labs-basic.js — 数据结构演示(上):复杂度、线性表、栈、字符串/KMP、树
 * 纯原生 JS,无外部库、无后端。每步保留状态快照,数字由算法实际运行得出。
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

  /* ============ 1. 复杂度对比 ============ */
  (function () {
    var root = $id('lab-complexity');
    if (!root) return;
    var out = $id('cplxOut');
    function render(n) {
      var logn = Math.ceil(Math.log2(n));
      var rows = [
        ['O(1) 常数', 1, '哈希/按下标访问'],
        ['O(log n) 对数', logn, '二分查找/平衡树'],
        ['O(n) 线性', n, '顺序扫描/链表遍历'],
        ['O(n²) 平方', n * n, '双重循环/冒泡排序']
      ];
      var max = n * n;
      var html = '<table><tr><th>量级</th><th>n=' + n + ' 时的操作数</th><th>典型例子</th><th>相对量</th></tr>';
      rows.forEach(function (r) {
        var pct = Math.max(0.6, (r[1] / max) * 100);
        html += '<tr><td>' + r[0] + '</td><td class="num">' + r[1] + '</td><td>' + r[2] +
          '</td><td><span class="cplx-bar" style="width:' + pct.toFixed(1) + '%"></span></td></tr>';
      });
      html += '</table>';
      out.innerHTML = html;
      setStatus('cplxStatus', 'n=' + n + ':O(1) 1 次、O(log n) 约 ' + logn + ' 次、O(n) ' + n + ' 次、O(n²) ' + (n * n) + ' 次。换 n 看倍数——复杂度描述的是增长趋势,不是具体秒数。');
    }
    bind(root, '[data-n]', function (e) {
      var n = parseInt(e.currentTarget.getAttribute('data-n'), 10);
      root.querySelectorAll('[data-n]').forEach(function (b) { b.classList.toggle('on', b === e.currentTarget); });
      render(n);
    });
    var defBtn = root.querySelector('[data-n="100"]');
    if (defBtn) defBtn.classList.add('on');
    render(100);
  })();

  /* ============ 2. 线性表:顺序表的插入与删除 ============ */
  (function () {
    var root = $id('lab-array');
    if (!root) return;
    var stage = $id('arrStage'), log = $id('arrLog');
    var base = ['A', 'B', 'C', 'D', 'E'];
    var frames = [], idx = 0, totalMoves = 0, nextLetter = 'F';

    function renderFrame(f) {
      var html = '<div class="cells">';
      f.arr.forEach(function (v, i) {
        var cls = 'cell' + (v === null ? ' empty' : '') + (f.hl && f.hl.indexOf(i) >= 0 ? ' hl' : '');
        html += '<div class="' + cls + '"><span class="idx">' + i + '</span>' + (v === null ? '·' : esc(v)) + '</div>';
      });
      html += '</div>';
      stage.innerHTML = html;
      setStatus('arrStatus', f.msg);
      if (log) log.textContent = '本次操作移动元素 ' + f.moves + ' 次;总移动 ' + totalMoves + ' 次。留一个空槽表示正在腾位置。';
    }
    function playFrames(list) {
      if (!list.length) return;
      frames = list; idx = 0;
      totalMoves += list[list.length - 1].moves;
      renderFrame(frames[0]);
    }
    function nextFrame() {
      if (!frames.length) { setStatus('arrStatus', '先选一个操作,再点“下一步”。'); return; }
      if (idx < frames.length - 1) { idx++; renderFrame(frames[idx]); }
      else setStatus('arrStatus', frames[frames.length - 1].msg + ' 已到最后一帧;可继续插入/删除,或点“复位”。');
    }
    function insertFront() {
      var v = nextLetter++;
      var cur = base.slice(), list = [], moves = 0;
      list.push({ arr: [null].concat(cur), hl: [0], moves: 0, msg: '在队首插入 ' + v + ':先腾出 0 号位,后面的元素要依次右移。' });
      for (var i = cur.length - 1; i >= 0; i--) {
        cur[i + 1] = cur[i]; cur[i] = null; moves++;
        list.push({ arr: cur.slice(), hl: [i, i + 1], moves: moves, msg: '把 data[' + i + ']=' + cur[i + 1] + ' 移到 data[' + (i + 1) + '];本次已移动 ' + moves + ' 次。' });
      }
      cur[0] = v;
      list.push({ arr: cur.slice(), hl: [0], moves: moves, msg: '写入 data[0]=' + v + '。顺序表插入到队首需要搬移 ' + moves + ' 个元素,复杂度 O(n)。' });
      base = cur.filter(function (x) { return x !== null; });
      playFrames(list);
    }
    function deleteFront() {
      if (!base.length) { setStatus('arrStatus', '表已空,没有可删除的元素。', true); return; }
      var cur = base.slice(), list = [], moves = 0;
      var removed = cur[0];
      list.push({ arr: cur.slice(), hl: [0], moves: 0, msg: '删除队首 ' + removed + ':先用空槽表示被删除的位置。' });
      for (var i = 1; i < cur.length; i++) {
        cur[i - 1] = cur[i]; cur[i] = null; moves++;
        list.push({ arr: cur.slice(), hl: [i - 1, i], moves: moves, msg: '把 data[' + i + ']=' + cur[i - 1] + ' 左移一格;本次已移动 ' + moves + ' 次。' });
      }
      list.push({ arr: cur.slice(), hl: [], moves: moves, msg: '删除完成:共移动 ' + moves + ' 个元素,复杂度 O(n)。若已知结点位置,链表删除可做到 O(1),代价是查找 O(n)。' });
      base = cur.filter(function (x) { return x !== null; });
      playFrames(list);
    }
    function insertEnd() {
      var v = nextLetter++;
      base.push(v);
      playFrames([{ arr: base.slice(), hl: [base.length - 1], moves: 0, msg: '在队尾插入 ' + v + ':不需要移动任何元素,复杂度 O(1)(前提是容量足够)。' }]);
    }
    if (!root.querySelector('#arrStep')) return;
    $id('arrInsertFront').addEventListener('click', insertFront);
    $id('arrDeleteFront').addEventListener('click', deleteFront);
    $id('arrInsertEnd').addEventListener('click', insertEnd);
    $id('arrStep').addEventListener('click', nextFrame);
    $id('arrReset').addEventListener('click', function () {
      base = ['A', 'B', 'C', 'D', 'E']; frames = []; idx = 0; totalMoves = 0; nextLetter = 'F';
      stage.innerHTML = ''; setStatus('arrStatus', '已复位:A–E 按顺序放在 0–4 号位。点“在队首插入”体验移动。');
      if (log) log.textContent = '';
    });
    renderFrame({ arr: base.slice(), hl: [], moves: 0, msg: '初始:A–E 按顺序放在 0–4 号位。点“在队首插入”体验搬移,或点“在队尾插入”对比 0 次移动。' });
  })();

  /* ============ 3. 栈:括号匹配 ============ */
  (function () {
    var root = $id('lab-stack');
    if (!root) return;
    var stage = $id('stkStage');
    var cases = {
      ok: { text: '((a+b)*[c-d])' },
      missing: { text: '((a+b)*[c-d]' },
      cross: { text: '([a+b)]' }
    };
    var frames = [], idx = 0;
    function build(text) {
      var list = [], stack = [], pairs = { ')': '(', ']': '[' };
      list.push({ text: text, pos: -1, stack: [], msg: '开始:从左到右读字符,遇到左括号压栈,遇到右括号与栈顶比较。', bad: false });
      for (var i = 0; i < text.length; i++) {
        var ch = text[i];
        if (ch === '(' || ch === '[') {
          stack.push(ch);
          list.push({ text: text, pos: i, stack: stack.slice(), msg: '读入 "' + ch + '":左括号,压栈。栈深 ' + stack.length + '。', bad: false });
        } else if (ch === ')' || ch === ']') {
          if (!stack.length) {
            list.push({ text: text, pos: i, stack: [], msg: '读入 "' + ch + '":栈空,没有对应的左括号 → 不匹配。', bad: true });
            break;
          }
          if (stack[stack.length - 1] !== pairs[ch]) {
            list.push({ text: text, pos: i, stack: stack.slice(), msg: '读入 "' + ch + '":栈顶是 "' + stack[stack.length - 1] + '",类型不同 → 括号交叉,不匹配。', bad: true });
            break;
          }
          stack.pop();
          list.push({ text: text, pos: i, stack: stack.slice(), msg: '读入 "' + ch + '":与栈顶 "' + pairs[ch] + '" 配对,弹栈。栈深 ' + stack.length + '。', bad: false });
        }
      }
      if (!list[list.length - 1].bad) {
        list.push({
          text: text, pos: text.length, stack: stack.slice(),
          msg: stack.length ? '读完:栈里还剩 ' + stack.length + ' 个左括号 → 缺少右括号,不匹配。' : '读完:栈空,且没有类型冲突 → 括号完全匹配。',
          bad: stack.length > 0
        });
      }
      return list;
    }
    function render(f) {
      var html = '<div class="str-row">';
      for (var i = 0; i < f.text.length; i++) {
        html += '<span class="ch' + (i === f.pos ? ' cur' : '') + '">' + esc(f.text[i]) + '</span>';
      }
      html += '</div><div class="stack-box"><div class="stack-label">栈顶 →</div><div class="stack-list">';
      if (!f.stack.length) html += '<span class="muted">(空)</span>';
      for (var k = f.stack.length - 1; k >= 0; k--) html += '<span class="stack-item">' + esc(f.stack[k]) + '</span>';
      html += '</div></div>';
      stage.innerHTML = html;
      setStatus('stkStatus', f.msg, f.bad);
    }
    function play(list) { frames = list; idx = 0; render(frames[0]); }
    function step() {
      if (!frames.length) { setStatus('stkStatus', '先选一个表达式。'); return; }
      if (idx < frames.length - 1) { idx++; render(frames[idx]); }
      else setStatus('stkStatus', frames[frames.length - 1].msg + ' 已到最后一帧;换一个表达式或点“复位”再看。', frames[frames.length - 1].bad);
    }
    root.querySelectorAll('[data-case]').forEach(function (b) {
      b.addEventListener('click', function () { play(build(cases[b.getAttribute('data-case')].text)); });
    });
    $id('stkStep').addEventListener('click', step);
    $id('stkReset').addEventListener('click', function () {
      frames = []; idx = 0; stage.innerHTML = ''; setStatus('stkStatus', '已复位:选一个表达式开始单步。');
    });
    frames = build(cases.ok.text); idx = 0; render(frames[0]);
  })();

  /* ============ 4. 字符串:KMP 与朴素匹配 ============ */
  (function () {
    var root = $id('lab-string');
    if (!root) return;
    var stage = $id('strStage');
    var TEXT = 'ABABABC', PATTERN = 'ABABC', NEXT = [0, 0, 1, 2, 0];
    var frames = [], idx = 0;
    function buildNaive() {
      var list = [], comps = 0, n = TEXT.length, m = PATTERN.length;
      for (var s = 0; s + m <= n; s++) {
        list.push({ off: s, j: -1, comps: comps, msg: '把模式移到文本第 ' + s + ' 位,开始逐字比较。', bad: false });
        var ok = true;
        for (var j = 0; j < m; j++) {
          comps++;
          if (TEXT[s + j] === PATTERN[j]) {
            list.push({ off: s, j: j, comps: comps, msg: '比较 text[' + (s + j) + '] 与模式第 ' + j + ' 位:相同(' + comps + ' 次比较)。', bad: false });
          } else {
            list.push({ off: s, j: j, comps: comps, msg: '比较 text[' + (s + j) + '] 与模式第 ' + j + ' 位:不同,这一轮失败,整体右移 1 位。', bad: true });
            ok = false;
            break;
          }
        }
        if (ok) {
          list.push({ off: s, j: m - 1, comps: comps, msg: '匹配成功:起始下标 ' + s + ',比较 ' + comps + ' 次。朴素算法在最坏情况下会回退。', bad: false });
          return list;
        }
      }
      return list;
    }
    function buildKMP() {
      var list = [], comps = 0, i = 0, j = 0, n = TEXT.length, m = PATTERN.length;
      list.push({ off: 0, j: -1, comps: 0, msg: 'i 指向文本、j 指向模式。失配时 j 回退到 next[j-1],文本指针 i 不回退。', bad: false });
      while (i < n) {
        if (TEXT[i] === PATTERN[j]) {
          comps++;
          list.push({ off: i - j, j: j, comps: comps, msg: 'text[' + i + '] 与模式[' + j + '] 相同,i++、j++(第 ' + comps + ' 次比较)。', bad: false });
          i++; j++;
          if (j === m) {
            list.push({ off: i - m, j: m - 1, comps: comps, msg: '匹配成功:起始下标 ' + (i - m) + ',比较 ' + comps + ' 次;KMP 不回退文本指针。', bad: false });
            return list;
          }
        } else if (j > 0) {
          comps++;
          var nj = NEXT[j - 1];
          list.push({ off: i - j, j: j, comps: comps, msg: '失配:模式[' + j + '] vs text[' + i + '];j 从 ' + j + ' 回退到 next[' + (j - 1) + ']=' + nj + '(第 ' + comps + ' 次比较)。', bad: true });
          j = nj;
        } else {
          comps++;
          list.push({ off: i, j: 0, comps: comps, msg: '首字符就失配,j 已在 0:i++ 右移文本(第 ' + comps + ' 次比较)。', bad: true });
          i++;
        }
      }
      return list;
    }
    function render(f) {
      var n = TEXT.length, m = PATTERN.length, html = '';
      html += '<div class="str-row">';
      for (var i = 0; i < n; i++) html += '<span class="ch' + (i >= f.off && i < f.off + m && f.j >= 0 && i === f.off + f.j ? ' cur' : '') + '">' + TEXT[i] + '</span>';
      html += '<span class="muted" style="margin-left:8px">文本 text</span></div>';
      html += '<div class="str-row">';
      for (var k = 0; k < n; k++) {
        var p = k - f.off;
        var ch = (p >= 0 && p < m) ? PATTERN[p] : '·';
        var cls = (p >= 0 && p < m) ? (p === f.j ? ' pat cur' : ' pat') : ' blank';
        html += '<span class="ch' + cls + '">' + esc(ch) + '</span>';
      }
      html += '<span class="muted" style="margin-left:8px">模式 pattern(对齐偏移 ' + f.off + ')</span></div>';
      html += '<p class="demo-log">next 表:[' + NEXT.join(', ') + '];当前比较次数 ' + f.comps + '。</p>';
      stage.innerHTML = html;
      setStatus('strStatus', f.msg, f.bad);
    }
    function start(m) {
      root.querySelectorAll('[data-mode]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-mode') === m); });
      frames = m === 'naive' ? buildNaive() : buildKMP(); idx = 0; render(frames[0]);
    }
    function step() {
      if (!frames.length) { setStatus('strStatus', '先选“朴素”或“KMP”开始。'); return; }
      if (idx < frames.length - 1) { idx++; render(frames[idx]); }
      else setStatus('strStatus', frames[frames.length - 1].msg + ' 已到最后一帧;可切换算法或点“复位”。', frames[frames.length - 1].bad);
    }
    bind(root, '[data-mode]', function (e) { start(e.currentTarget.getAttribute('data-mode')); });
    $id('strStep').addEventListener('click', step);
    $id('strReset').addEventListener('click', function () { frames = []; idx = 0; stage.innerHTML = ''; setStatus('strStatus', '已复位:选“朴素”或“KMP”开始。'); });
    start('naive');
  })();

  /* ============ 5. 树:前/中/后/层序遍历 ============ */
  (function () {
    var root = $id('lab-tree');
    if (!root) return;
    var stage = $id('treeStage'), seqEl = $id('treeSeq');
    var nodes = [
      { id: 'n8', v: 8, x: 300, y: 40, parent: null },
      { id: 'n4', v: 4, x: 170, y: 130, parent: 'n8' },
      { id: 'n12', v: 12, x: 430, y: 130, parent: 'n8' },
      { id: 'n2', v: 2, x: 100, y: 220, parent: 'n4' },
      { id: 'n6', v: 6, x: 240, y: 220, parent: 'n4' },
      { id: 'n10', v: 10, x: 360, y: 220, parent: 'n12' },
      { id: 'n14', v: 14, x: 500, y: 220, parent: 'n12' }
    ];
    var children = { n8: ['n4', 'n12'], n4: ['n2', 'n6'], n12: ['n10', 'n14'], n2: [], n6: [], n10: [], n14: [] };
    var frames = [], idx = 0;
    function byId(id) { return nodes.find(function (n) { return n.id === id; }); }
    function orderNodes(type) {
      var out = [];
      function walk(id) {
        if (!id) return;
        if (type === 'pre') out.push(id);
        walk(children[id][0]);
        if (type === 'in') out.push(id);
        walk(children[id][1]);
        if (type === 'post') out.push(id);
      }
      if (type === 'level') {
        var q = ['n8'];
        while (q.length) { var id = q.shift(); out.push(id); q = q.concat(children[id]); }
      } else walk('n8');
      return out;
    }
    function build(type) {
      var order = orderNodes(type), list = [], visited = [];
      order.forEach(function (id) {
        visited.push(id);
        list.push({ visited: visited.slice(), cur: id, msg: '访问结点 ' + byId(id).v + ';已访问顺序见下方。' });
      });
      return list;
    }
    function render(f) {
      var html = '<svg class="tree-svg" viewBox="0 0 600 270" role="img" aria-label="二叉搜索树,根 8,左子树 4,右子树 12">';
      nodes.forEach(function (n) {
        if (n.parent) {
          var p = byId(n.parent);
          html += '<line x1="' + p.x + '" y1="' + p.y + '" x2="' + n.x + '" y2="' + n.y + '" stroke="#2c4257" stroke-width="1.5"/>';
        }
      });
      nodes.forEach(function (n) {
        var visited = f.visited.indexOf(n.id) >= 0, cur = f.cur === n.id;
        html += '<g class="tnode' + (visited ? ' visited' : '') + (cur ? ' cur' : '') + '" data-node="' + n.id + '" tabindex="0" role="button">' +
          '<circle cx="' + n.x + '" cy="' + n.y + '" r="24"/>' +
          '<text x="' + n.x + '" y="' + (n.y + 5) + '">' + n.v + '</text>' +
          (visited ? '<text class="mark" x="' + (n.x + 18) + '" y="' + (n.y - 16) + '">✓</text>' : '') +
          '</g>';
      });
      html += '</svg>';
      stage.innerHTML = html;
      if (seqEl) seqEl.textContent = '已访问:' + f.visited.map(function (id) { return byId(id).v; }).join(' → ');
      setStatus('treeStatus', f.msg);
      stage.querySelectorAll('[data-node]').forEach(function (g) {
        g.addEventListener('click', function () {
          var id = g.getAttribute('data-node'), n = byId(id);
          var p = n.parent ? byId(n.parent).v : '无(根)';
          var kids = children[id].map(function (k) { return byId(k).v; }).join('、') || '无(叶)';
          setStatus('treeStatus', '结点 ' + n.v + ':父结点 ' + p + ';孩子 ' + kids + ';二叉搜索树满足 左<自己<右。');
        });
      });
    }
    function start(type) {
      root.querySelectorAll('[data-order]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-order') === type); });
      frames = build(type); idx = 0; render(frames[0]);
    }
    function step() {
      if (!frames.length) { setStatus('treeStatus', '先选一种遍历顺序。'); return; }
      if (idx < frames.length - 1) { idx++; render(frames[idx]); }
      else setStatus('treeStatus', '遍历结束:' + (seqEl ? seqEl.textContent : ''));
    }
    bind(root, '[data-order]', function (e) { start(e.currentTarget.getAttribute('data-order')); });
    $id('treeStep').addEventListener('click', step);
    $id('treeReset').addEventListener('click', function () { frames = []; idx = 0; stage.innerHTML = ''; if (seqEl) seqEl.textContent = ''; setStatus('treeStatus', '已复位:选一种遍历顺序开始。'); });
    render({ visited: [], cur: null, msg: '这棵二叉搜索树:根 8,左子树 4(子 2、6),右子树 12(子 10、14)。选一种遍历,点“下一步”;点结点可看父子关系。' });
  })();

  window.__dsLabs = window.__dsLabs || { ready: true };
})();
