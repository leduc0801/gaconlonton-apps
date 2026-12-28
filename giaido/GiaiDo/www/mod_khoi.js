/* Trò 1: Khối lập phương 3x3, giải theo cách cho người mới (từng lớp, 8 bước). */
(function () {
  'use strict';
  var K = window.KHOI;
  var LAB = {
    R: ['↑', LX('Phải lên', 'Right up')], "R'": ['↓', LX('Phải xuống', 'Right down')],
    L: ['↓', LX('Trái xuống', 'Left down')], "L'": ['↑', LX('Trái lên', 'Left up')],
    U: ['←', LX('Trên sang trái', 'Top to left')], "U'": ['→', LX('Trên sang phải', 'Top to right')],
    D: ['→', LX('Dưới sang phải', 'Bottom to right')], "D'": ['←', LX('Dưới sang trái', 'Bottom to left')],
    F: ['↻', LX('Trước xuôi', 'Front clockwise')], "F'": ['↺', LX('Trước ngược', 'Front anticlockwise')],
    B: ['↺', LX('Sau (thấy ngược)', 'Back (looks anticlockwise)')], "B'": ['↻', LX('Sau (thấy xuôi)', 'Back (looks clockwise)')],
    y: ['⟲', LX('Cả khối sang trái', 'Whole cube to left')], "y'": ['⟳', LX('Cả khối sang phải', 'Whole cube to right')]
  };
  var FNAME = { F: LX('Trước', 'Front'), R: LX('Phải', 'Right'), B: LX('Sau', 'Back'), L: LX('Trái', 'Left') };
  function singles(seq) { var o = []; seq.forEach(function (m) { if (/2$/.test(m)) o.push(m[0], m[0]); else o.push(m); }); return o; }
  function chip(m, cls) { var l = LAB[m] || ['', '']; return '<span class="mv ' + (cls || '') + '"><b>' + m.replace("'", '′') + '</b><i>' + l[0] + '</i></span>'; }
  function chips(seq) { return '<span class="mvs">' + singles(seq).map(function (m) { return chip(m); }).join('') + '</span>'; }
  var NAMES = {
    T: LX('“Đi ra đi vào”', '“Out and in”'), MR: LX('“Sang phải”', '“Go right”'), ML: LX('“Sang trái”', '“Go left”'),
    A: LX('“Dấu cộng”', '“Plus sign”'), S: LX('“Cạnh vàng”', '“Yellow edges”'), N: LX('“Đổi góc”', '“Swap corners”'), O: LX('“Xoay góc”', '“Twist corner”')
  };
  function macroText(m) {
    var mac = K.MAC[m], seq = K.seqOf(m);
    if (!mac) return LX('Quay: ', 'Turn: ') + chips(seq);
    switch (mac.k) {
      case 'turnU': return m === 'U2' ? LX('Xoay mặt Trên 2 lần ', 'Turn the top twice ') + chips(seq) : (m === 'U' ? LX('Xoay mặt Trên sang trái ', 'Turn the top to the left ') : LX('Xoay mặt Trên sang phải ', 'Turn the top to the right ')) + chips(seq);
      case 'turnD': return LX('Xoay mặt Dưới ', 'Turn the bottom ') + chips(seq);
      case 'turnCube': return (m === 'y2' ? LX('Xoay cả khối nửa vòng ', 'Turn the whole cube half way ') : m === 'y' ? LX('Xoay cả khối sang trái (mặt phải ra trước) ', 'Turn the whole cube left (right side comes to front) ') : LX('Xoay cả khối sang phải (mặt trái ra trước) ', 'Turn the whole cube right (left side comes to front) ')) + chips(seq);
      case 'down': return LX('Màu đã khớp! Quay mặt ' + FNAME[m[0]] + ' 2 lần để cánh hoa xuống dưới ', 'Colours match! Turn the ' + FNAME[m[0]] + ' side twice to drop the petal ') + chips(seq);
      case 'trigger': return NAMES.T + ' × ' + mac.n + ' ' + chips(K.MAC.T1.seq);
      case 'midRight': return LX('Công thức ', 'Recipe ') + NAMES.MR + ' ' + chips(seq);
      case 'midLeft': return LX('Công thức ', 'Recipe ') + NAMES.ML + ' ' + chips(seq);
      case 'yCross': return LX('Công thức ', 'Recipe ') + NAMES.A + ' ' + chips(seq);
      case 'yEdges': return LX('Công thức ', 'Recipe ') + NAMES.S + ' ' + chips(seq);
      case 'yPlace': return LX('Công thức ', 'Recipe ') + NAMES.N + ' ' + chips(seq);
      case 'yTwist': return NAMES.O + ' × ' + mac.n + ' ' + chips(K.parse("R' D' R D"));
    }
    return chips(seq);
  }

  // Các bước của phương pháp (khớp với KHOI.STAGES)
  var GOAL = [
    [LX('Cánh hoa trắng', 'White petals'), function (s) { return K.M.daisy(s) + K.M.cross(s); }],
    [LX('Dấu cộng trắng', 'White cross'), K.M.cross],
    [LX('Góc trắng', 'White corners'), K.M.corners],
    [LX('Cạnh tầng giữa', 'Middle edges'), K.M.middle],
    [LX('Cạnh vàng hướng lên', 'Yellow edges up'), K.M.yellowUp],
    [LX('Cạnh vàng khớp màu', 'Yellow edges matched'), K.M.yellowEdges],
    [LX('Góc vàng đúng chỗ', 'Yellow corners placed'), K.M.placed],
    [LX('Góc vàng đúng màu', 'Yellow corners turned'), K.M.cornersUp]
  ];
  var ALL = ['U', "U'", 'D', "D'", 'R', "R'", 'L', "L'", 'F', "F'", 'B', "B'", 'y', "y'"];
  var PADS = [
    ['U', "U'", 'D', "D'", 'R', "R'", 'L', "L'", 'F', "F'", 'B', "B'"],
    ['U', "U'", 'F', 'R', 'B', 'L'],
    ['U', "U'", 'R', "R'", 'y', "y'"],
    ['U', "U'", 'R', "R'", 'L', "L'", 'F', "F'", 'y', "y'"],
    ['U', "U'", 'R', "R'", 'F', "F'"],
    ['U', "U'", 'R', "R'", 'y', "y'"],
    ['U', "U'", 'R', "R'", 'L', "L'", 'y', "y'"],
    ['U', "U'", 'R', "R'", 'D', "D'"]
  ];
  function caseFor(stage) {
    for (var t = 0; t < 30; t++) {
      var s = K.run(K.solved(), K.scramble(22));
      var ok = true;
      for (var j = 0; j < stage && ok; j++) {
        var p = K.plan(s, j);
        if (!p) { ok = false; break; }
        p.steps.forEach(function (m) { s = K.run(s, K.seqOf(m)); });
      }
      if (ok && !K.STAGES[stage].done(s)) return s;
    }
    return K.run(K.solved(), K.scramble(22));
  }
  function speed() { return Math.round(320 * (P.speed || 1)); }

  // ---- Bàn chơi khối: dùng cho luyện từng bước, thử thách và chơi tự do ----
  function board(ctx, o) {
    var el = ctx.el;
    el.innerHTML = '<div class="cbx"><div class="cube" id="cb"></div><div class="vw"><button class="sm" id="v2d">2D</button><button class="sm" id="vrs" aria-label="' + LX('Góc nhìn ban đầu', 'Reset view') + '">⟲</button><span class="chip" id="prog"></span>' + (o.timer ? '<span class="chip" id="tm">0:00</span>' : '') + '</div></div>' +
      '<div class="hint" id="hint"></div><div class="pad" id="pad"></div>' +
      '<div class="act"><button class="sm" id="undo">↶ ' + LX('Hoàn tác', 'Undo') + '</button><button class="sm hl" id="hintb">💡 ' + LX('Gợi ý', 'Hint') + '</button><button class="sm" id="help">🪄 ' + LX('Làm giúp', 'Do it') + '</button></div>' + (o.tools || '');
    var cubeEl = el.querySelector('#cb');
    var st = o.start.slice(), hist = [], follow = [], hints = 0, helps = 0, moves = 0, t0 = 0, timer = null, over = false;
    var cube = new Khoi3D(cubeEl, { state: st, speed: speed() });
    var pad = el.querySelector('#pad');
    function drawPad(list) {
      pad.innerHTML = list.map(function (m) { var l = LAB[m]; return '<button class="mb" data-m="' + m + '"><b>' + m.replace("'", '′') + '</b><i>' + l[0] + '</i><small>' + l[1] + '</small></button>'; }).join('');
      pad.className = 'pad n' + list.length;
    }
    var padList = o.pad || ALL;
    drawPad(padList);
    var cur = null;
    function stage() { // ở chế độ tự động: đang xoay góc vàng thì giữ nguyên bước cuối dù tầng dưới tạm lộn xộn
      if (o.stage != null) return o.stage;
      var sg = K.stageOf(st);
      if (cur === 7 && sg < 8) return 7;
      cur = sg; return sg;
    }
    function say(html, mood) { el.querySelector('#hint').innerHTML = mascot(html, mood); }
    function mark() {
      pad.querySelectorAll('.mb').forEach(function (b) { b.classList.toggle('go', !!follow.length && b.dataset.m === follow[0]); });
      if (follow.length && padList.indexOf(follow[0]) < 0 && padList !== ALL) { padList = ALL; drawPad(ALL); mark(); }
    }
    function progress() {
      var g = stage(), pr = el.querySelector('#prog');
      if (o.goalText) { pr.textContent = o.goalText(st); return; }
      if (g >= GOAL.length) { pr.textContent = '✓'; return; }
      pr.textContent = GOAL[g][0] + ' ' + Math.min(4, GOAL[g][1](st)) + '/4';
    }
    function intro() { if (!o.intro && stage() >= GOAL.length) { say(LX('Khối đã được giải!', 'The cube is solved!'), 'happy'); return; } say(o.intro ? o.intro(st) : (LX('Mục tiêu: ', 'Goal: ') + '<b>' + GOAL[stage()][0] + '</b>. ' + LX('Bấm 💡 nếu cần gợi ý.', 'Tap 💡 for a hint.'))); }
    function done() {
      if (over) return;
      if (!(o.goal ? o.goal(st) : K.STAGES[stage()].done(st))) return;
      over = true; clearInterval(timer); follow = []; mark();
      var stars = helps ? 1 : hints > 3 ? 2 : 3;
      if (o.onWin) o.onWin(stars, { hints: hints, helps: helps, moves: moves, ms: t0 ? Date.now() - t0 : 0 });
      else setTimeout(function () { ctx.win(stars); }, 450);
    }
    function press(m, auto) {
      if (over) return;
      if (!t0 && o.timer) { t0 = Date.now(); timer = setInterval(function () { var e = el.querySelector('#tm'); if (e) e.textContent = fmtTime(Date.now() - t0); }, 500); }
      hist.push(st); st = K.apply(st, m); moves++;
      cube.play([m]);
      if (follow.length && follow[0] === m) follow.shift();
      else if (follow.length) follow = [];
      if (o.onPress) o.onPress(m, st);
      if (!follow.length && !auto) intro();
      mark(); progress();
      tone([auto ? 440 : 520], 0.05); haptic('light');
      setTimeout(done, speed() + 60);
    }
    function plan() {
      var path = o.next ? o.next(st) : K.next(st, stage());
      if (path) return path;
      // bé đi lạc: tìm lại trạng thái gần nhất còn gợi ý được
      for (var k = hist.length - 1; k >= Math.max(0, hist.length - 16); k--) {
        if (o.next ? o.next(hist[k]) : K.next(hist[k], stage())) return { undo: hist.length - k };
      }
      if (o.stage == null && cur === 7) { cur = null; return plan(); } // lạc quá xa ở bước cuối: giải lại từ bước đang thiếu
      return { undo: 0 };
    }
    function hint(silent) {
      if (over) return false;
      if (!follow.length) {
        var p = plan();
        if (p.undo != null) {
          say(p.undo ? LX('Ối, mình đi lạc một chút. Bấm ↶ Hoàn tác ' + p.undo + ' lần để quay lại nhé.', 'Oops, we got a bit lost. Tap ↶ Undo ' + p.undo + ' times to go back.') : LX('Hãy thử lại từ đầu bước này nhé.', 'Let’s restart this step.'), 'oops');
          return false;
        }
        if (!p.length) return false;
        var first = (o.stage === 0 || (o.stage == null && stage() === 0)) ? p : p.slice(0, 1);
        follow = singles([].concat.apply([], first.map(function (m) { return K.seqOf(m); })));
        say((o.stage === 0 || stage() === 0 ? LX('Đưa thêm một cánh hoa lên: ', 'Bring up one more petal: ') + chips(follow) : macroText(first[0])) +
          (o.stage == null && !o.next ? '<small class="sg">' + LX('Đang ở: ', 'Now: ') + GOAL[stage()][0] + '</small>' : ''), 'nghi');
      }
      if (!silent) { hints++; cube.wiggle(follow[0]); }
      mark();
      return true;
    }
    function help() {
      if (over || !cube.idle()) return;
      if (!follow.length && !hint(true)) return;
      helps++;
      var seq = follow.slice();
      seq.forEach(function (m) { press(m, true); });
    }
    pad.addEventListener('click', function (e) { var b = e.target.closest('.mb'); if (b) press(b.dataset.m); });
    el.querySelector('#undo').onclick = function () {
      if (over || !hist.length || !cube.idle()) return;
      st = hist.pop(); cube.set(st); follow = []; if (o.onUndo) o.onUndo(); mark(); progress(); intro(); moves++;
    };
    el.querySelector('#hintb').onclick = function () { hint(false); };
    el.querySelector('#help').onclick = help;
    el.querySelector('#v2d').onclick = function () { cube.flat(!cube.isFlat); this.textContent = cube.isFlat ? '3D' : '2D'; };
    el.querySelector('#vrs').onclick = function () { cube.resetView(); };
    intro(); progress();
    var api = {
      cube: cube, get state() { return st; },
      reset: function (s) { st = s.slice(); hist = []; cur = null; follow = []; over = false; hints = helps = moves = 0; t0 = 0; clearInterval(timer); cube.set(st); var e = el.querySelector('#tm'); if (e) e.textContent = '0:00'; mark(); progress(); intro(); },
      press: press, hint: hint, help: help,
      stop: function () { clearInterval(timer); cube.stop(); }
    };
    el.__api = api;
    if (o.ready) o.ready(api);
    return api;
  }

  // ---- Bước 0: làm quen — bắt chước các nước đi rồi làm ngược lại để khối về như cũ ----
  function followPractice(ctx) {
    var pool = ['R', "R'", 'L', "L'", 'U', "U'", 'F', "F'", 'D', "D'"], seq = [], last = '';
    while (seq.length < 4) { var m = pool[Math.floor(Math.random() * pool.length)]; if (m[0] === last) continue; seq.push(m); last = m[0]; }
    var all = seq.concat(K.inverse(seq)), i = 0, marks = [];
    function pref(k) { return K.run(K.solved(), all.slice(0, k)); }
    function show() {
      if (marks.indexOf('b') >= 0) return LX('Chưa đúng nước rồi. Bấm ↶ Hoàn tác rồi thử lại nhé.', 'Not that one. Tap ↶ Undo and try again.');
      if (i >= all.length) return LX('Khối đã về như cũ!', 'The cube is back!');
      return (i < 4 ? LX('Làm theo nước này: ', 'Do this move: ') : LX('Giờ làm ngược lại để khối về như cũ: ', 'Now undo them to get the cube back: ')) + chip(all[i], 'big') + ' <small>' + LAB[all[i]][1] + '</small><div class="mvs prog">' + all.map(function (m, k) { return chip(m, k < i ? 'ok' : k === i ? 'cur' : ''); }).join('') + '</div>';
    }
    var bd = board(ctx, {
      start: K.solved(), pad: ['U', "U'", 'D', "D'", 'R', "R'", 'L', "L'", 'F', "F'"],
      intro: show,
      goalText: function () { return Math.min(i, all.length) + '/' + all.length; },
      next: function (s) { return i < all.length && K.same(s, pref(i)) ? [all[i]] : (i >= all.length ? [] : null); },
      goal: function (s) { return i >= all.length && K.isSolved(s); },
      onPress: function (m) { if (marks.indexOf('b') < 0 && all[i] === m) { marks.push('g'); i++; } else marks.push('b'); },
      onUndo: function () { if (marks.pop() === 'g') i--; }
    });
    return function () { bd.stop(); };
  }

  // ---- Minh hoạ trong bài học ----
  function demo(el, d) {
    el.innerHTML = '<div class="cube sm" id="dc"></div><div class="cap" id="cap"></div><div class="dact" id="dact"></div>';
    var start = d.kind === 'stage' ? caseFor(d.stage) : (d.setup ? K.run(K.solved(), d.setup) : d.alg ? K.run(K.solved(), K.inverse(d.alg)) : K.solved());
    var cube = new Khoi3D(el.querySelector('#dc'), { state: start, speed: speed() });
    var cap = el.querySelector('#cap'), act = el.querySelector('#dact'), alive = true;
    if (d.flat) { cube.flat(true); }
    if (d.kind === 'look') {
      cap.innerHTML = LX('Kéo ngón tay trên khối để xoay xem các mặt.', 'Drag on the cube to look around.');
      act.innerHTML = '<button class="sm" id="b1">' + (d.flat ? '3D' : '2D') + '</button>';
      act.querySelector('#b1').onclick = function () { cube.flat(!cube.isFlat); this.textContent = cube.isFlat ? '3D' : '2D'; };
    } else if (d.kind === 'moves') {
      cap.innerHTML = LX('Bấm từng nút để xem khối quay thế nào.', 'Tap a button to see the turn.');
      act.innerHTML = '<div class="pad n14 mini">' + ALL.map(function (m) { var l = LAB[m]; return '<button class="mb" data-m="' + m + '"><b>' + m.replace("'", '′') + '</b><i>' + l[0] + '</i><small>' + l[1] + '</small></button>'; }).join('') + '</div><button class="sm" id="rs">⟲ ' + LX('Về như cũ', 'Reset') + '</button>';
      act.querySelector('.pad').onclick = function (e) { var b = e.target.closest('.mb'); if (b) { cube.play([b.dataset.m]); cap.innerHTML = chip(b.dataset.m, 'big') + ' ' + LAB[b.dataset.m][1]; } };
      act.querySelector('#rs').onclick = function () { cube.set(K.solved()); };
    } else {
      var macros, k = 0;
      function prep() {
        if (d.kind === 'stage') {
          var s = cube.state;
          macros = d.full ? (K.plan(s, d.stage) || { steps: [] }).steps : (K.next(s, d.stage) || []);
          if (d.stage === 0 && !d.full) macros = [macros];
        } else macros = [d.alg];
        k = 0;
        cap.innerHTML = d.kind === 'stage' ? LX('Bấm ▶ để xem Gà Con làm mẫu.', 'Tap ▶ to watch Chick do it.') : chips(K.parse(d.alg));
      }
      prep();
      act.innerHTML = '<button class="sm hl" id="pl">▶ ' + LX('Xem mẫu', 'Watch') + '</button><button class="sm" id="ag">⟲ ' + (d.kind === 'stage' ? LX('Ví dụ khác', 'Another') : LX('Xem lại', 'Replay')) + '</button>';
      var playing = false;
      act.querySelector('#pl').onclick = function () {
        if (playing || !alive) return; playing = true;
        (function step() {
          if (!alive) return;
          if (k >= macros.length) { playing = false; cap.innerHTML += ' <b class="okt">✓</b>'; return; }
          var m = macros[k++], seq = Array.isArray(m) ? m : K.MAC[m] ? K.seqOf(m) : K.parse(m);
          if (d.kind === 'stage') cap.innerHTML = Array.isArray(m) ? LX('Đưa cánh hoa lên: ', 'Bring a petal up: ') + chips(m) : macroText(m);
          cube.play(singles(seq), function () { setTimeout(step, 450); });
        })();
      };
      act.querySelector('#ag').onclick = function () {
        if (!cube.idle()) return; playing = false;
        cube.set(d.kind === 'stage' ? caseFor(d.stage) : start); prep();
      };
    }
    return function () { alive = false; cube.stop(); };
  }

  var b = function (t) { return '<b>' + t + '</b>'; };
  var STEPS = [
    { id: 'intro', emoji: '👋', title: LX('Làm quen với khối', 'Meet the cube'), cards: [
      { t: LX('Khối có 6 mặt, mỗi mặt một màu. Ô ở chính giữa mỗi mặt gọi là ' + b('tâm') + '. Tâm không bao giờ đổi chỗ, nên tâm cho biết màu của cả mặt đó.', 'The cube has 6 sides, each with a colour. The middle square of a side is the ' + b('centre') + '. Centres never move, so a centre tells you the colour of its whole side.'), demo: { kind: 'look' } },
      { t: LX('Khối nhỏ có 2 màu là ' + b('cạnh') + ' (có 12 cái). Khối nhỏ có 3 màu là ' + b('góc') + ' (có 8 cái). Giải khối là đưa từng cạnh, từng góc về đúng chỗ.', 'Pieces with 2 colours are ' + b('edges') + ' (12 of them). Pieces with 3 colours are ' + b('corners') + ' (8 of them). Solving means putting each edge and corner home.'), demo: { kind: 'look', flat: true } },
      { t: LX('Cách cầm: mặt ' + b('vàng') + ' lên trên, mặt ' + b('trắng') + ' xuống dưới. Mặt hướng về phía bạn là mặt ' + b('Trước') + '. Trắng luôn đối diện vàng.', 'How to hold it: ' + b('yellow') + ' on top, ' + b('white') + ' at the bottom. The side facing you is the ' + b('Front') + '. White is always opposite yellow.'), demo: { kind: 'look' } },
      { t: LX('Mỗi nước đi có một chữ cái: ' + b('R') + ' = mặt Phải, ' + b('L') + ' = Trái, ' + b('U') + ' = Trên, ' + b('D') + ' = Dưới, ' + b('F') + ' = Trước. Dấu ′ nghĩa là quay ngược lại. Mũi tên cho biết hàng phía trước đi về đâu.', 'Each move has a letter: ' + b('R') + ' = Right, ' + b('L') + ' = Left, ' + b('U') + ' = Up (top), ' + b('D') + ' = Down, ' + b('F') + ' = Front. The ′ mark means turn the other way. The arrow shows where the front row goes.'), demo: { kind: 'moves' } },
      { t: LX(b('y') + ' là xoay cả khối sang trái: mặt bên phải đi ra phía trước. Khối không bị xáo trộn, chỉ đổi mặt bạn nhìn thấy. Giờ cùng bắt chước vài nước đi nhé!', b('y') + ' turns the whole cube to the left: the right side comes to the front. Nothing gets mixed up, you just see another side. Now let’s copy some moves!'), demo: { kind: 'alg', alg: 'y', setup: '' } }
    ] },
    { id: 'daisy', emoji: '🌼', title: LX('Bông hoa trắng', 'White daisy'), cards: [
      { t: LX('Mục tiêu: 4 cạnh có màu trắng nằm quanh tâm vàng, ô trắng hướng lên. Trông giống bông hoa vàng có 4 cánh trắng!', 'Goal: 4 edges with white sit around the yellow centre, white facing up. It looks like a yellow flower with 4 white petals!'), demo: { kind: 'stage', stage: 0, full: true } },
      { t: LX('Mẹo: tìm một cạnh trắng, quay mặt có nó để đưa ô trắng lên mặt trên. Nếu chỗ đó đã có cánh hoa, xoay mặt Trên (U) để nhường chỗ trước, kẻo làm rơi cánh hoa cũ.', 'Tip: find a white edge and turn its side to bring the white up. If that spot already has a petal, turn the top (U) first to make room, so you don’t knock a petal off.'), demo: { kind: 'stage', stage: 0 } },
      { t: LX('Bước này không cần công thức: cứ thử, sai thì bấm ↶ Hoàn tác. Bí quá thì bấm 💡 Gợi ý.', 'No recipe needed here: just try, and tap ↶ Undo if it goes wrong. Stuck? Tap 💡 Hint.') }
    ] },
    { id: 'cross', emoji: '➕', title: LX('Dấu cộng trắng', 'White cross'), cards: [
      { t: LX('Nhìn màu thứ hai của một cánh hoa (ô ở mặt bên). Xoay mặt Trên (U) đến khi ô đó nằm ngay trên tâm cùng màu.', 'Look at the second colour of a petal (on the side). Turn the top (U) until it sits right above the centre of the same colour.'), demo: { kind: 'stage', stage: 1 } },
      { t: LX('Khi màu đã khớp, quay mặt đó 2 lần, ví dụ F F. Cánh hoa sẽ xuống dưới, nằm đúng cạnh tâm trắng.', 'When the colours match, turn that side twice, like F F. The petal drops to the bottom, next to the white centre.'), demo: { kind: 'stage', stage: 1, full: true } },
      { t: LX('Làm như vậy với cả 4 cánh hoa. Xoay khối xem mặt dưới: có dấu cộng trắng, và mỗi cạnh khớp màu với tâm bên cạnh.', 'Do this for all 4 petals. Look underneath: a white cross, with every edge matching the centre beside it.') }
    ] },
    { id: 'corners', emoji: '⬜', title: LX('Góc trắng', 'White corners'), cards: [
      { t: LX('Tìm một góc có màu trắng ở tầng trên. Xem 2 màu còn lại của nó, ví dụ xanh lá và cam.', 'Find a corner with white on the top layer. Look at its two other colours, for example green and orange.') },
      { t: LX('Xoay mặt Trên để góc nằm ngay trên chỗ của nó (giữa tâm xanh lá và tâm cam). Xoay cả khối để chỗ đó ở phía trước bên phải.', 'Turn the top so the corner sits right above its home (between the green and orange centres). Turn the whole cube so that spot is at the front right.') },
      { t: LX('Làm công thức ' + NAMES.T + ': ' + chips(K.MAC.T1.seq) + ' Lặp lại đến khi góc vào đúng chỗ, màu trắng ở dưới. Thường cần 1, 3 hoặc 5 lần.', 'Do the ' + NAMES.T + ' recipe: ' + chips(K.MAC.T1.seq) + ' Repeat until the corner drops in with white at the bottom. Usually 1, 3 or 5 times.'), demo: { kind: 'stage', stage: 2 } },
      { t: LX('Góc trắng bị kẹt sai ở dưới? Đưa nó ra trước bên phải, làm ' + NAMES.T + ' một lần để kéo nó lên, rồi làm lại như trên.', 'A white corner stuck in the wrong place at the bottom? Bring it to the front right, do ' + NAMES.T + ' once to pull it up, then go again.'), demo: { kind: 'stage', stage: 2, full: true } }
    ] },
    { id: 'middle', emoji: '🧱', title: LX('Tầng giữa', 'Middle layer'), cards: [
      { t: LX('Lật xong tầng trắng rồi! Giờ tìm cạnh ở tầng trên ' + b('không có màu vàng') + '. Xoay mặt Trên để màu trước của nó khớp tâm, thành hình chữ T.', 'White layer done! Now find a top edge with ' + b('no yellow') + '. Turn the top so its front colour matches the centre, making a T shape.') },
      { t: LX('Màu trên của cạnh trùng tâm bên phải: làm ' + NAMES.MR + ' ' + chips(K.MAC.MR.seq), 'If its top colour matches the right centre, do ' + NAMES.MR + ' ' + chips(K.MAC.MR.seq)), demo: { kind: 'alg', alg: "U R U' R' U' F' U F" } },
      { t: LX('Trùng tâm bên trái: làm ' + NAMES.ML + ' ' + chips(K.MAC.ML.seq), 'If it matches the left centre, do ' + NAMES.ML + ' ' + chips(K.MAC.ML.seq)), demo: { kind: 'alg', alg: "U' L' U L U F U' F'" } },
      { t: LX('Cạnh nằm sai ở tầng giữa? Làm một công thức ở chỗ đó để đẩy nó lên tầng trên, rồi làm lại.', 'An edge stuck wrong in the middle? Do a recipe there to push it up, then try again.'), demo: { kind: 'stage', stage: 3 } }
    ] },
    { id: 'ycross', emoji: '✚', title: LX('Dấu cộng vàng', 'Yellow cross'), cards: [
      { t: LX('Nhìn mặt vàng ở trên: có thể là một chấm, hình chữ L, một đường thẳng, hay đã là dấu cộng.', 'Look at the yellow top: a dot, an L shape, a line, or already a cross.') },
      { t: LX('Công thức ' + NAMES.A + ': ' + chips(K.MAC.A.seq) + ' Chữ L: xoay mặt Trên để chữ L ở phía sau bên trái. Đường thẳng: để nằm ngang.', 'The ' + NAMES.A + ' recipe: ' + chips(K.MAC.A.seq) + ' For an L: turn the top so the L is at the back left. For a line: make it go left to right.'), demo: { kind: 'stage', stage: 4, full: true } },
      { t: LX('Chỉ có chấm? Làm công thức một lần sẽ ra chữ L, rồi làm tiếp.', 'Just a dot? Do the recipe once to get an L, then carry on.') }
    ] },
    { id: 'yedges', emoji: '🟨', title: LX('Cạnh vàng khớp màu', 'Match yellow edges'), cards: [
      { t: LX('Xoay mặt Trên đến khi có 2 cạnh khớp màu với tâm bên cạnh.', 'Turn the top until 2 edges match the centres next to them.') },
      { t: LX('Xoay cả khối để 2 cạnh khớp ở phía sau và bên phải. Làm ' + NAMES.S + ' ' + chips(K.MAC.S.seq) + ' rồi xoay mặt Trên cho khớp.', 'Turn the whole cube so the 2 matching edges are at the back and right. Do ' + NAMES.S + ' ' + chips(K.MAC.S.seq) + ' then turn the top to match.'), demo: { kind: 'stage', stage: 5, full: true } }
    ] },
    { id: 'yplace', emoji: '📍', title: LX('Đặt góc vàng', 'Place yellow corners'), cards: [
      { t: LX('Một góc ' + b('đúng chỗ') + ' khi 3 màu của nó trùng 3 tâm xung quanh, dù chưa xoay đúng chiều.', 'A corner is ' + b('in place') + ' when its 3 colours match the 3 centres around it, even if it is twisted.') },
      { t: LX('Đưa góc đúng chỗ ra trước bên phải và làm ' + NAMES.N + ' ' + chips(K.MAC.N.seq) + ' Lặp lại đến khi cả 4 góc đúng chỗ. Chưa có góc nào đúng? Làm một lần ở đâu cũng được.', 'Put the in-place corner at the front right and do ' + NAMES.N + ' ' + chips(K.MAC.N.seq) + ' Repeat until all 4 are in place. None in place yet? Do it once anywhere.'), demo: { kind: 'stage', stage: 6, full: true } }
    ] },
    { id: 'ytwist', emoji: '🏁', title: LX('Xoay góc vàng', 'Twist yellow corners'), cards: [
      { t: LX('Để góc chưa đúng màu ở trước bên phải. Làm ' + NAMES.O + ' ' + chips(K.parse("R' D' R D")) + ' 2 hoặc 4 lần đến khi ô vàng lên trên.', 'Hold an unturned corner at the front right. Do ' + NAMES.O + ' ' + chips(K.parse("R' D' R D")) + ' 2 or 4 times until yellow faces up.') },
      { t: LX('Đừng sợ! Tầng dưới sẽ bị xáo trộn, nhưng sẽ tự về lại khi xong cả 4 góc.', 'Don’t worry! The bottom gets messy, but it comes back once all 4 corners are done.') },
      { t: LX('Chỉ xoay mặt Trên (U) để đưa góc tiếp theo ra trước bên phải, ' + b('không') + ' xoay cả khối. Xong hết thì xoay mặt Trên cho khớp màu. Hoàn thành!', 'Only turn the top (U) to bring the next corner to the front right, ' + b('not') + ' the whole cube. When all are done, turn the top to match. Solved!'), demo: { kind: 'stage', stage: 7, full: true } }
    ] }
  ];

  PUZZLE({
    id: 'khoi3', zero: true, color: '#ff8c1a',
    icon: '<span class="mini3">' + ['O', 'Y', 'G', 'R', 'B', 'Y', 'G', 'W', 'O'].map(function (c) { return '<i style="background:' + KHOI_COL[c] + '"></i>'; }).join('') + '</span>',
    name: LX('Khối lập phương 3x3', '3x3 Cube'),
    tagline: LX('Giải từng lớp, 8 bước cho người mới', 'Layer by layer, 8 easy steps'),
    steps: STEPS,
    demo: demo,
    practice: function (i, ctx) {
      if (i === 0) return followPractice(ctx);
      var stg = i - 1;
      var api = board(ctx, { stage: stg, start: caseFor(stg), pad: PADS[stg] });
      return function () { api.stop(); };
    },
    extras: [
      { id: 'thuthach', emoji: '🏆', title: LX('Thử thách: giải cả khối', 'Challenge: solve it all'), sub: LX('Khối xáo trộn, làm hết 8 bước', 'A mixed cube, all 8 steps'),
        run: function (ctx) {
          var api = board(ctx, { start: K.run(K.solved(), K.scramble(22)), timer: true,
            goal: K.isSolved,
            onWin: function (stars, r) {
              var best = P.best.khoi3;
              var msg = LX('Bạn đã giải xong cả khối trong ', 'You solved the whole cube in ') + fmtTime(r.ms) + LX(' với ', ' with ') + r.moves + LX(' nước!', ' moves!');
              if (!r.helps && (!best || r.ms < best)) { P.best.khoi3 = r.ms; save(); msg += ' ' + LX('Kỷ lục mới!', 'New record!'); }
              setTimeout(function () { ctx.win(stars, msg, 'thuthach'); }, 500);
            } });
          return function () { api.stop(); };
        } },
      { id: 'tudo', emoji: '🎨', title: LX('Khối tự do', 'Free play'), sub: LX('Xáo, xoay thoải mái, nhờ gợi ý', 'Mix, turn, ask for hints'),
        run: function (ctx) {
          var api = board(ctx, { start: K.solved(), goal: function () { return false; },
            intro: function (s) { return K.isSolved(s) ? LX('Khối đang được giải. Bấm 🔀 Xáo trộn để bắt đầu!', 'The cube is solved. Tap 🔀 Mix to start!') : LX('Xoay thoải mái. Bấm 💡 để Gà Con chỉ bước tiếp theo.', 'Turn freely. Tap 💡 and Chick shows the next step.'); },
            tools: '<div class="act"><button class="sm" id="mix">🔀 ' + LX('Xáo trộn', 'Mix') + '</button><button class="sm" id="fix">⟲ ' + LX('Về như cũ', 'Reset') + '</button></div>' });
          ctx.el.querySelector('#mix').onclick = function () { api.reset(K.run(K.solved(), K.scramble(22))); };
          ctx.el.querySelector('#fix').onclick = function () { api.reset(K.solved()); };
          return function () { api.stop(); };
        } }
    ]
  });
})();
