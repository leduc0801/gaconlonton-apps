/* Khối lập phương 3x3: mô hình, nước đi và bộ giải theo cách cho người mới (từng lớp).
   Chạy được cả trong app (window.KHOI) lẫn Node (module.exports) để kiểm thử. */
(function (root) {
  'use strict';
  // Toạ độ toán học: x sang phải, y lên trên, z về phía người cầm.
  var FACES = ['U', 'R', 'F', 'D', 'L', 'B'];
  var NORMAL = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };
  // Màu ban đầu: vàng trên, trắng dưới, xanh lá trước, xanh dương sau, cam phải, đỏ trái.
  var COLOR = { U: 'Y', D: 'W', F: 'G', B: 'B', R: 'O', L: 'R' };

  // 54 ô màu, xếp theo mặt U R F D L B, mỗi mặt đọc từ trái sang phải, trên xuống dưới (như hình trải phẳng).
  var ST = [];
  function faceCells(f) {
    var out = [], r, c;
    for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) {
      var a = c - 1, b = 1 - r, p;
      switch (f) {
        case 'U': p = [a, 1, -b]; break;        // hàng trên là phía sau
        case 'D': p = [a, -1, b]; break;        // nhìn từ dưới, hàng trên là phía trước
        case 'F': p = [a, b, 1]; break;
        case 'B': p = [-a, b, -1]; break;
        case 'R': p = [1, b, -a]; break;
        case 'L': p = [-1, b, a]; break;
      }
      out.push(p);
    }
    return out;
  }
  FACES.forEach(function (f) { faceCells(f).forEach(function (p) { ST.push({ p: p, n: NORMAL[f], f: f }); }); });
  function key(p, n) { return p.join(',') + '|' + n.join(','); }
  var IDX = {}; ST.forEach(function (s, i) { IDX[key(s.p, s.n)] = i; });
  function at(p, n) { return IDX[key(p, n)]; }

  // Quay 90° quanh trục toạ độ: dir = +1 là chiều dương theo quy tắc bàn tay phải.
  function rot(v, ax, dir) {
    var x = v[0], y = v[1], z = v[2];
    if (ax === 0) return dir > 0 ? [x, -z, y] : [x, z, -y];
    if (ax === 1) return dir > 0 ? [z, y, -x] : [-z, y, x];
    return dir > 0 ? [-y, x, z] : [y, -x, z];
  }
  // Mỗi nước đi cơ bản: trục, lớp được chọn, chiều (theo chiều kim đồng hồ khi nhìn thẳng vào mặt đó).
  var BASE = {
    R: [0, [1], -1], L: [0, [-1], 1], U: [1, [1], -1], D: [1, [-1], 1], F: [2, [1], -1], B: [2, [-1], 1],
    M: [0, [0], 1], E: [1, [0], 1], S: [2, [0], -1],
    x: [0, [-1, 0, 1], -1], y: [1, [-1, 0, 1], -1], z: [2, [-1, 0, 1], -1]
  };
  var PERM = {};
  function makePerm(name) {
    var b = BASE[name], ax = b[0], layers = b[1], dir = b[2];
    var perm = new Array(54);
    ST.forEach(function (s, i) {
      if (layers.indexOf(s.p[ax]) < 0) { perm[i] = i; return; }
      perm[i] = at(rot(s.p, ax, dir), rot(s.n, ax, dir));
    });
    return perm;
  }
  Object.keys(BASE).forEach(function (m) {
    var p = makePerm(m), p2 = p.map(function (j) { return p[j]; }), p3 = p2.map(function (j) { return p[j]; });
    PERM[m] = p; PERM[m + '2'] = p2; PERM[m + "'"] = p3;
  });

  function solved() { return ST.map(function (s) { return COLOR[s.f]; }); }
  function apply(state, m) {
    var p = PERM[m];
    if (!p) throw new Error('Nước đi lạ: ' + m);
    var out = new Array(54);
    for (var i = 0; i < 54; i++) out[p[i]] = state[i];
    return out;
  }
  function parse(seq) {
    if (Array.isArray(seq)) return seq.slice();
    return String(seq).replace(/’/g, "'").trim().split(/\s+/).filter(Boolean);
  }
  function run(state, seq) { parse(seq).forEach(function (m) { state = apply(state, m); }); return state; }
  function inverse(seq) {
    return parse(seq).reverse().map(function (m) {
      if (/2$/.test(m)) return m;
      return /'$/.test(m) ? m.slice(0, -1) : m + "'";
    });
  }
  function same(a, b) { for (var i = 0; i < 54; i++) if (a[i] !== b[i]) return false; return true; }
  function isSolved(s) {
    for (var f = 0; f < 6; f++) for (var i = 1; i < 9; i++) if (s[f * 9 + i] !== s[f * 9]) return false;
    return true;
  }

  // ---- Các khối nhỏ: cạnh (2 màu) và góc (3 màu) ----
  var CENTER = {}; FACES.forEach(function (f) { CENTER[f] = at(NORMAL[f], NORMAL[f]); });
  function faceOfNormal(n) { for (var f in NORMAL) if (NORMAL[f].join() === n.join()) return f; }
  var EDGES = [], CORNERS = [];
  (function () {
    var x, y, z;
    for (x = -1; x <= 1; x++) for (y = -1; y <= 1; y++) for (z = -1; z <= 1; z++) {
      var p = [x, y, z], k = Math.abs(x) + Math.abs(y) + Math.abs(z);
      if (k < 2) continue;
      var ns = [];
      if (x) ns.push([x, 0, 0]); if (y) ns.push([0, y, 0]); if (z) ns.push([0, 0, z]);
      var piece = { p: p, st: ns.map(function (n) { return at(p, n); }), faces: ns.map(faceOfNormal) };
      (k === 2 ? EDGES : CORNERS).push(piece);
    }
  })();
  function centerColor(s, f) { return s[CENTER[f]]; }
  function pieceOk(s, pc) {
    for (var i = 0; i < pc.st.length; i++) if (s[pc.st[i]] !== centerColor(s, pc.faces[i])) return false;
    return true;
  }
  function layer(pcs, y) { return pcs.filter(function (pc) { return pc.p[1] === y; }); }
  var D_EDGES = layer(EDGES, -1), U_EDGES = layer(EDGES, 1), E_EDGES = layer(EDGES, 0);
  var D_CORNERS = layer(CORNERS, -1), U_CORNERS = layer(CORNERS, 1);
  function count(s, pcs) { var n = 0; pcs.forEach(function (pc) { if (pieceOk(s, pc)) n++; }); return n; }
  function stickerOn(pc, f) { return pc.st[pc.faces.indexOf(f)]; }

  var M = {
    daisy: function (s) { // cạnh trắng ở tầng trên, ô trắng hướng lên
      var w = centerColor(s, 'D'), n = 0;
      U_EDGES.forEach(function (pc) { if (s[stickerOn(pc, 'U')] === w) n++; });
      return n;
    },
    cross: function (s) { return count(s, D_EDGES); },
    corners: function (s) { return count(s, D_CORNERS); },
    middle: function (s) { return count(s, E_EDGES); },
    firstLayer: function (s) { return M.cross(s) === 4 && M.corners(s) === 4; },
    f2l: function (s) { return M.firstLayer(s) && M.middle(s) === 4; },
    yellowUp: function (s) { // số cạnh tầng trên có ô vàng hướng lên
      var yc = centerColor(s, 'U'), n = 0;
      U_EDGES.forEach(function (pc) { if (s[stickerOn(pc, 'U')] === yc) n++; });
      return n;
    },
    yellowEdges: function (s) { return count(s, U_EDGES); },
    cornerPlaced: function (s, pc) {
      var want = pc.faces.map(function (f) { return centerColor(s, f); }).sort().join();
      var have = pc.st.map(function (i) { return s[i]; }).sort().join();
      return want === have;
    },
    placed: function (s) { var n = 0; U_CORNERS.forEach(function (pc) { if (M.cornerPlaced(s, pc)) n++; }); return n; },
    ufrUp: function (s) { return s[at([1, 1, 1], [0, 1, 0])] === centerColor(s, 'U'); },
    cornersUp: function (s) {
      var yc = centerColor(s, 'U'), n = 0;
      U_CORNERS.forEach(function (pc) { if (s[stickerOn(pc, 'U')] === yc) n++; });
      return n;
    }
  };

  // ---- Các bước giải: mỗi bước có bộ "nước lớn" (thao tác bé làm một lượt) và điều kiện xong ----
  var T = ["R", "U", "R'", "U'"];                       // Đi ra đi vào
  function rep(seq, k) { var o = []; for (var i = 0; i < k; i++) o = o.concat(seq); return o; }
  var MAC = {
    U: { seq: ['U'], k: 'turnU' }, Ui: { seq: ["U'"], k: 'turnU' }, U2: { seq: ['U2'], k: 'turnU' },
    D: { seq: ['D'], k: 'turnD' }, Di: { seq: ["D'"], k: 'turnD' }, D2: { seq: ['D2'], k: 'turnD' },
    y: { seq: ['y'], k: 'turnCube' }, yi: { seq: ["y'"], k: 'turnCube' }, y2: { seq: ['y2'], k: 'turnCube' },
    F2: { seq: ['F2'], k: 'down' }, R2: { seq: ['R2'], k: 'down' }, B2: { seq: ['B2'], k: 'down' }, L2: { seq: ['L2'], k: 'down' },
    T1: { seq: T, k: 'trigger', n: 1 }, T2: { seq: rep(T, 2), k: 'trigger', n: 2 }, T3: { seq: rep(T, 3), k: 'trigger', n: 3 },
    T4: { seq: rep(T, 4), k: 'trigger', n: 4 }, T5: { seq: rep(T, 5), k: 'trigger', n: 5 },
    MR: { seq: parse("U R U' R' U' F' U F"), k: 'midRight' },
    ML: { seq: parse("U' L' U L U F U' F'"), k: 'midLeft' },
    A: { seq: parse("F R U R' U' F'"), k: 'yCross' },
    S: { seq: parse("R U R' U R U2 R'"), k: 'yEdges' },
    N: { seq: parse("U R U' L' U R' U' L"), k: 'yPlace' },
    O2: { seq: rep(parse("R' D' R D"), 2), k: 'yTwist', n: 2 },
    O4: { seq: rep(parse("R' D' R D"), 4), k: 'yTwist', n: 4 }
  };
  var FACE18 = [];
  'URFDLB'.split('').forEach(function (f) { FACE18.push(f, f + "'", f + '2'); });

  var STAGES = [
    { id: 'daisy', done: function (s) { return M.daisy(s) + M.cross(s) === 4; },
      ok: function (s) { return true; }, score: function (s) { return M.daisy(s) + M.cross(s); }, free: true, depth: 6 },
    { id: 'cross', done: function (s) { return M.cross(s) === 4; },
      ok: function (s) { return M.daisy(s) + M.cross(s) === 4; }, score: M.cross, macros: ['U', 'Ui', 'U2', 'F2', 'R2', 'B2', 'L2'], depth: 3 },
    { id: 'corners', done: M.firstLayer,
      ok: function (s) { return M.cross(s) === 4; }, score: M.corners,
      macros: ['U', 'Ui', 'U2', 'y', 'yi', 'y2', 'T1', 'T2', 'T3', 'T4', 'T5'], depth: 6 },
    { id: 'middle', done: M.f2l, ok: M.firstLayer, score: M.middle,
      macros: ['U', 'Ui', 'U2', 'y', 'yi', 'y2', 'MR', 'ML'], depth: 6 },
    { id: 'ycross', done: function (s) { return M.f2l(s) && M.yellowUp(s) === 4; }, ok: M.f2l,
      score: function (s) { return M.yellowUp(s) === 4 ? 1 : 0; }, macros: ['U', 'Ui', 'U2', 'A'], depth: 6 },
    { id: 'yedges', done: function (s) { return M.f2l(s) && M.yellowEdges(s) === 4; },
      ok: function (s) { return M.f2l(s) && M.yellowUp(s) === 4; },
      score: function (s) { return M.yellowEdges(s) === 4 ? 1 : 0; }, macros: ['U', 'Ui', 'U2', 'y', 'yi', 'y2', 'S'], depth: 6 },
    { id: 'yplace', done: function (s) { return M.f2l(s) && M.yellowEdges(s) === 4 && M.placed(s) === 4; },
      ok: function (s) { return M.f2l(s) && M.yellowEdges(s) === 4; },
      score: function (s) { return M.placed(s) === 4 ? 1 : 0; }, macros: ['y', 'yi', 'y2', 'N'], depth: 5 },
    { id: 'ytwist', done: isSolved, ok: function () { return true; } }
  ];

  function stageOf(s) {
    for (var i = 0; i < STAGES.length; i++) if (!STAGES[i].done(s)) return i;
    return STAGES.length;
  }

  // Tìm chuỗi nước lớn ngắn nhất để bước hiện tại tiến thêm một nấc (thêm một khối đúng chỗ).
  function search(s, st) {
    var base = st.score(s);
    var macros = st.free ? FACE18 : st.macros;
    var kinds = {};
    function kindOf(m) { return st.free ? m[0] : (MAC[m].k === 'trigger' ? 'T' : m[0]); }
    function opp(a, b) { return st.free && ((a === 'D' && b === 'U') || (a === 'L' && b === 'R') || (a === 'B' && b === 'F')); }
    var path = [];
    function dfs(state, d, last) {
      if (d === 0) return st.ok(state) && st.score(state) > base;
      for (var i = 0; i < macros.length; i++) {
        var m = macros[i], k = kindOf(m);
        if ((k === last && (st.free || /^[UDyFRBLT]$/.test(k))) || opp(k, last)) continue;
        var nx = st.free ? apply(state, m) : run(state, MAC[m].seq);
        path.push(m);
        if (dfs(nx, d - 1, k)) return true;
        path.pop();
      }
      return false;
    }
    for (var d = 1; d <= st.depth; d++) { path = []; if (dfs(s, d, '')) return path.slice(); }
    return null;
  }

  // Bước cuối: giữ nguyên cách cầm, xoay góc ở trước-phải-trên bằng R' D' R D cho tới khi ô vàng lên trên.
  function twistPlan(s) {
    var plan = [], k;
    for (var guard = 0; guard < 12 && !isSolved(s); guard++) {
      if (M.cornersUp(s) === 4) {
        for (k = 0; k < 3 && !isSolved(s); k++) { s = apply(s, 'U'); plan.push('U'); }
        if (!isSolved(s)) return null;
        break;
      }
      if (!M.ufrUp(s)) {
        var a = run(s, MAC.O2.seq);
        if (M.ufrUp(a)) { s = a; plan.push('O2'); } else { s = run(s, MAC.O4.seq); plan.push('O4'); }
      } else { s = apply(s, 'U'); plan.push('U'); }
    }
    // gộp các nước U liền nhau
    var out = [];
    plan.forEach(function (m) {
      if (m === 'U' && out.length && /^U/.test(out[out.length - 1]) && MAC[out[out.length - 1]].k === 'turnU') {
        var q = { U: 1, U2: 2, Ui: 3 }[out[out.length - 1]] + 1;
        out.pop(); if (q % 4) out.push(['', 'U', 'U2', 'Ui'][q % 4]);
      } else out.push(m);
    });
    return isSolved(s) ? out : null;
  }

  // Kế hoạch cho bước hiện tại: danh sách nước lớn đến khi bước này xong.
  function plan(s, stage) {
    if (stage == null) stage = stageOf(s);
    if (stage >= STAGES.length) return { stage: stage, steps: [] };
    var st = STAGES[stage];
    if (st.id === 'ytwist') { var tp = twistPlan(s); return tp ? { stage: stage, steps: tp } : null; }
    if (!st.ok(s)) return null;
    var steps = [], guard = 0;
    while (!st.done(s) && guard++ < 12) {
      var p = search(s, st);
      if (!p) return null;
      p.forEach(function (m) { steps.push(m); s = st.free ? apply(s, m) : run(s, MAC[m].seq); });
    }
    return { stage: stage, steps: steps };
  }
  // Đoạn ngắn tiếp theo cho gợi ý: đường đi để bước hiện tại tiến thêm một nấc.
  function next(s, stage) {
    if (stage == null) stage = stageOf(s);
    if (stage >= STAGES.length) return [];
    var st = STAGES[stage];
    if (st.id === 'ytwist') { var tp = twistPlan(s); return tp ? tp.slice(0, 1) : null; }
    if (!st.ok(s)) return null;
    return search(s, st);
  }
  function seqOf(m) { return MAC[m] ? MAC[m].seq.slice() : [m]; }

  // Giải trọn vẹn: trả về danh sách {stage, macro}
  function solve(s) {
    var all = [];
    for (var guard = 0; guard < 20; guard++) {
      var sg = stageOf(s);
      if (sg >= STAGES.length) return all;
      var p = plan(s, sg);
      if (!p) return null;
      p.steps.forEach(function (m) { all.push({ stage: sg, m: m }); s = run(s, seqOf(m)); });
    }
    return null;
  }

  function scramble(n, rnd) {
    rnd = rnd || Math.random; n = n || 20;
    var out = [], last = '', prev = '';
    while (out.length < n) {
      var f = 'URFDLB'[Math.floor(rnd() * 6)];
      if (f === last) continue;
      if (f === prev && ({ U: 'D', D: 'U', R: 'L', L: 'R', F: 'B', B: 'F' })[f] === last) continue;
      out.push(f + ['', "'", '2'][Math.floor(rnd() * 3)]);
      prev = last; last = f;
    }
    return out;
  }

  var api = {
    FACES: FACES, ST: ST, COLOR: COLOR, NORMAL: NORMAL, BASE: BASE, PERM: PERM, MAC: MAC, STAGES: STAGES,
    EDGES: EDGES, CORNERS: CORNERS, M: M,
    solved: solved, apply: apply, run: run, parse: parse, inverse: inverse, same: same, isSolved: isSolved,
    stageOf: stageOf, plan: plan, next: next, solve: solve, seqOf: seqOf, scramble: scramble, at: at
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KHOI = api;
})(this);
