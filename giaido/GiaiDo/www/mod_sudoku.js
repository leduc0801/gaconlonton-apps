/* Trò 5: Sudoku trái cây 4x4 — mỗi hàng, mỗi cột và mỗi ô vuông 2x2 có đủ 4 loại quả, không lặp lại. */
(function () {
  'use strict';
  var F = ['🍎', '🍌', '🍇', '🍊'];
  var FN = [LX('táo', 'apple'), LX('chuối', 'banana'), LX('nho', 'grapes'), LX('cam', 'orange')];
  function box(i) { var r = Math.floor(i / 4), c = i % 4; return Math.floor(r / 2) * 2 + Math.floor(c / 2); }
  function peers(i) { var o = []; for (var j = 0; j < 16; j++) if (j !== i && (Math.floor(j / 4) === Math.floor(i / 4) || j % 4 === i % 4 || box(j) === box(i))) o.push(j); return o; }
  var PE = []; for (var i0 = 0; i0 < 16; i0++) PE.push(peers(i0));
  function cand(g, i) { var used = {}; PE[i].forEach(function (j) { if (g[j]) used[g[j]] = 1; }); return [1, 2, 3, 4].filter(function (v) { return !used[v]; }); }
  function count(g, lim) {
    var i = g.indexOf(0); if (i < 0) return 1; var n = 0;
    var cs = cand(g, i); for (var k = 0; k < cs.length && n < lim; k++) { g[i] = cs[k]; n += count(g, lim - n); g[i] = 0; }
    return n;
  }
  function full() {
    var base = [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1];
    var perm = [1, 2, 3, 4].sort(function () { return Math.random() - 0.5; });
    var g = base.map(function (v) { return perm[v - 1]; });
    // hoán đổi hàng trong cùng dải và cột trong cùng dải, giữ đúng luật
    function swapRows(a, b) { for (var c = 0; c < 4; c++) { var t = g[a * 4 + c]; g[a * 4 + c] = g[b * 4 + c]; g[b * 4 + c] = t; } }
    function swapCols(a, b) { for (var r = 0; r < 4; r++) { var t = g[r * 4 + a]; g[r * 4 + a] = g[r * 4 + b]; g[r * 4 + b] = t; } }
    if (Math.random() < 0.5) swapRows(0, 1); if (Math.random() < 0.5) swapRows(2, 3);
    if (Math.random() < 0.5) swapCols(0, 1); if (Math.random() < 0.5) swapCols(2, 3);
    return g;
  }
  function puzzle(blanks) {
    var sol = full(), g = sol.slice(), order = Array.from({ length: 16 }, function (_, k) { return k; }).sort(function () { return Math.random() - 0.5; }), removed = 0;
    for (var k = 0; k < 16 && removed < blanks; k++) { var i = order[k], v = g[i]; g[i] = 0; if (count(g.slice(), 2) === 1) removed++; else g[i] = v; }
    return { sol: sol, g: g };
  }
  function game(ctx, blanks) {
    var el = ctx.el, P0 = puzzle(blanks), g = P0.g.slice(), fixed = P0.g.map(function (v) { return !!v; }), sel = -1, hints = 0, helps = 0, mistakes = 0, over = false, hl = -1;
    el.innerHTML = '<div id="bd"></div><div class="fruits" id="fr">' + F.map(function (f, k) { return '<button class="fb" data-v="' + (k + 1) + '" aria-label="' + FN[k] + '">' + f + '</button>'; }).join('') + '<button class="fb er" data-v="0" aria-label="' + LX('Xoá', 'Erase') + '">⌫</button></div>' +
      '<div class="hint" id="hint"></div><div class="act"><button class="sm" id="rs">🔀 ' + LX('Bàn mới', 'New board') + '</button><button class="sm hl" id="hintb">💡 ' + LX('Gợi ý', 'Hint') + '</button><button class="sm" id="help">🪄 ' + LX('Làm giúp', 'Do it') + '</button></div>';
    var bd = el.querySelector('#bd');
    function say(t, m) { el.querySelector('#hint').innerHTML = mascot(t, m); }
    function intro() { say(LX('Chọn một ô trống rồi chọn quả. Mỗi hàng, mỗi cột và mỗi ô vuông 2x2 phải có đủ 4 loại quả, không trùng nhau.', 'Pick an empty square, then a fruit. Every row, column and 2x2 box needs all 4 fruits, no repeats.')); }
    function bad(i) { return g[i] && PE[i].some(function (j) { return g[j] === g[i]; }); }
    function render() {
      bd.className = 'sudo';
      bd.innerHTML = g.map(function (v, i) { return '<button class="sc b' + box(i) % 2 + (fixed[i] ? ' fx' : '') + (sel === i ? ' sel' : '') + (hl === i ? ' go' : '') + (bad(i) ? ' bad' : '') + '" data-i="' + i + '">' + (v ? F[v - 1] : '') + '</button>'; }).join('');
    }
    function put(i, v, auto) {
      if (over || fixed[i]) return; g[i] = v; hl = -1;
      if (v && bad(i)) { mistakes++; haptic('error'); tone([220], 0.08); say(LX('Ối, quả này bị trùng trong hàng, cột hoặc ô vuông rồi.', 'Oops, that fruit repeats in a row, column or box.'), 'oops'); }
      else { tone([520], 0.05); haptic('light'); if (!auto) intro(); }
      render();
      if (g.every(function (x, k) { return x === P0.sol[k] || (x && !bad(k)); }) && g.indexOf(0) < 0) {
        over = true; var st = helps ? 1 : (hints || mistakes > 2) ? 2 : 3;
        setTimeout(function () { ctx.win(st, LX('Giỏi quá! Giỏ quả đã đầy đủ rồi.', 'Great! Every basket has all the fruit.')); }, 350);
      }
    }
    bd.addEventListener('click', function (e) { var b = e.target.closest('.sc'); if (!b) return; var i = +b.dataset.i; if (fixed[i]) return; sel = i; render(); });
    el.querySelector('#fr').addEventListener('click', function (e) { var b = e.target.closest('.fb'); if (!b) return; if (sel < 0) { toast(LX('Chọn một ô trống trước nhé', 'Pick an empty square first')); return; } put(sel, +b.dataset.v); });
    function next() { // ô trống chỉ còn một lựa chọn; nếu không có thì ô trống đầu tiên
      var wrong = -1; for (var k = 0; k < 16; k++) if (!fixed[k] && g[k] && g[k] !== P0.sol[k]) { wrong = k; break; }
      if (wrong >= 0) return { i: wrong, v: P0.sol[wrong] };
      for (var j = 0; j < 16; j++) if (!g[j] && cand(g, j).length === 1) return { i: j, v: P0.sol[j] };
      for (var j2 = 0; j2 < 16; j2++) if (!g[j2]) return { i: j2, v: P0.sol[j2] };
      return null;
    }
    el.querySelector('#hintb').onclick = function () { if (over) return; var h = next(); if (!h) return; hints++; hl = h.i; sel = h.i; render(); say(LX('Ô đang sáng cần quả <b>' + FN[h.v - 1] + '</b> ' + F[h.v - 1] + '. Nhìn hàng, cột và ô vuông của nó xem thiếu quả nào nhé.', 'The glowing square needs <b>' + FN[h.v - 1] + '</b> ' + F[h.v - 1] + '. Look at its row, column and box to see what is missing.'), 'nghi'); };
    el.querySelector('#help').onclick = function () { if (over) return; var h = next(); if (h) { helps++; sel = h.i; put(h.i, h.v, true); } };
    el.querySelector('#rs').onclick = function () { P0 = puzzle(blanks); g = P0.g.slice(); fixed = P0.g.map(function (v) { return !!v; }); sel = -1; hints = helps = mistakes = 0; over = false; hl = -1; render(); intro(); };
    render(); intro();
  }
  function demo(el) {
    var P0 = puzzle(5), g = P0.g.slice(), alive = true;
    el.innerHTML = '<div id="dm" class="sudo sm"></div><div class="dact"><button class="sm hl" id="pl">▶ ' + LX('Xem mẫu', 'Watch') + '</button></div>';
    var dm = el.querySelector('#dm');
    function draw(h) { dm.innerHTML = g.map(function (v, i) { return '<span class="sc b' + box(i) % 2 + (P0.g[i] ? ' fx' : '') + (h === i ? ' go' : '') + '">' + (v ? F[v - 1] : '') + '</span>'; }).join(''); }
    draw(-1);
    el.querySelector('#pl').onclick = function () {
      (function step() { if (!alive) return; var i = -1; for (var j = 0; j < 16; j++) if (!g[j] && cand(g, j).length === 1) { i = j; break; } if (i < 0) { i = g.indexOf(0); } if (i < 0) return; draw(i); setTimeout(function () { if (!alive) return; g[i] = P0.sol[i]; draw(-1); setTimeout(step, 450); }, 500); })();
    };
    return function () { alive = false; };
  }
  PUZZLE({
    id: 'sudoku', color: '#18b85a', name: LX('Sudoku trái cây', 'Fruit Sudoku'), tagline: LX('Bàn 4x4 với táo, chuối, nho, cam', '4x4 with apples, bananas, grapes, oranges'),
    icon: '<span class="mini-f"><i>🍎</i><i>🍌</i><i>🍇</i><i>🍊</i></span>',
    steps: [
      { id: 'de', emoji: '🍎', title: LX('Ít ô trống', 'A few gaps'), cards: [
        { t: LX('Bàn có 4 hàng, 4 cột và 4 ô vuông nhỏ (2x2). Mỗi hàng, mỗi cột và mỗi ô vuông phải có đủ táo, chuối, nho, cam, mỗi loại một quả.', 'The board has 4 rows, 4 columns and 4 small boxes (2x2). Each row, column and box needs one apple, banana, grape and orange.'), demo: {} }
      ] },
      { id: 'vua', emoji: '🍌', title: LX('Nhiều ô trống hơn', 'More gaps'), cards: [
        { t: LX('Mẹo của Gà Con: tìm hàng, cột hoặc ô vuông chỉ còn thiếu một quả. Quả còn thiếu chính là đáp án!', 'Chick’s tip: look for a row, column or box missing just one fruit. The missing fruit is the answer!'), demo: {} }
      ] },
      { id: 'kho', emoji: '🍇', title: LX('Thử thách', 'Challenge'), cards: [
        { t: LX('Khi chưa thấy ngay, hãy chọn một ô và loại dần: quả nào đã có trong hàng, cột và ô vuông của nó thì không chọn được.', 'If it is not obvious, pick a square and rule fruits out: any fruit already in its row, column or box can’t go there.') }
      ] }
    ],
    demo: demo,
    practice: function (i, ctx) { game(ctx, [5, 8, 10][i]); }
  });
})();
