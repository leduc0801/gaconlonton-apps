/* Trò 4: Tắt đèn — chạm một ô thì ô đó và 4 ô bên cạnh đổi bật/tắt. Tắt hết đèn để thắng. Gợi ý: giải hệ phương trình theo modulo 2. */
(function () {
  'use strict';
  function press(s, n, i) { var r = Math.floor(i / n), c = i % n; [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var rr = r + d[0], cc = c + d[1]; if (rr >= 0 && rr < n && cc >= 0 && cc < n) s[rr * n + cc] ^= 1; }); }
  // Tìm tập ô cần chạm (Gauss–Jordan trên GF(2)); trả về mảng 0/1
  function solve(s, n) {
    var m = n * n, A = [];
    for (var i = 0; i < m; i++) { var row = new Array(m + 1).fill(0); var t = new Array(m).fill(0); press(t, n, i); for (var j = 0; j < m; j++) row[j] = 0; A.push(row); }
    for (var j = 0; j < m; j++) { var t2 = new Array(m).fill(0); press(t2, n, j); for (var i2 = 0; i2 < m; i2++) A[i2][j] = t2[i2]; }
    for (var i3 = 0; i3 < m; i3++) A[i3][m] = s[i3];
    var piv = [], r = 0;
    for (var c = 0; c < m && r < m; c++) {
      var p = -1; for (var k = r; k < m; k++) if (A[k][c]) { p = k; break; }
      if (p < 0) continue;
      var tmp = A[p]; A[p] = A[r]; A[r] = tmp;
      for (var k2 = 0; k2 < m; k2++) if (k2 !== r && A[k2][c]) for (var x = c; x <= m; x++) A[k2][x] ^= A[r][x];
      piv.push(c); r++;
    }
    for (var k3 = r; k3 < m; k3++) if (A[k3][m]) return null;
    var sol = new Array(m).fill(0); piv.forEach(function (c2, idx) { sol[c2] = A[idx][m]; });
    return sol;
  }
  function make(n, k) {
    var s = new Array(n * n).fill(0);
    while (s.every(function (v) { return !v; })) { var picks = {}; while (Object.keys(picks).length < k) picks[Math.floor(Math.random() * n * n)] = 1; Object.keys(picks).forEach(function (i) { press(s, n, +i); }); }
    return s;
  }
  function draw(el, s, n, hl, small) {
    el.className = 'lights n' + n + (small ? ' sm' : '');
    el.innerHTML = s.map(function (v, i) { return '<button class="lt' + (v ? ' on' : '') + (hl === i ? ' go' : '') + '" data-i="' + i + '" aria-label="' + (v ? LX('Đèn bật', 'Light on') : LX('Đèn tắt', 'Light off')) + '">' + (v ? '💡' : '') + '</button>'; }).join('');
  }
  function game(ctx, n, k) {
    var el = ctx.el, s = make(n, k), moves = 0, hints = 0, helps = 0, over = false, hl = -1;
    function bestOf() { var x = solve(s, n); return x ? x.reduce(function (a, b) { return a + b; }, 0) : 0; }
    var best = bestOf();
    el.innerHTML = '<div id="bd"></div><div class="vw"><span class="chip" id="mc"></span><span class="chip" id="bc"></span></div><div class="hint" id="hint"></div>' +
      '<div class="act"><button class="sm" id="rs">🔀 ' + LX('Bàn mới', 'New board') + '</button><button class="sm hl" id="hintb">💡 ' + LX('Gợi ý', 'Hint') + '</button><button class="sm" id="help">🪄 ' + LX('Làm giúp', 'Do it') + '</button></div>';
    var bd = el.querySelector('#bd');
    function say(t, m) { el.querySelector('#hint').innerHTML = mascot(t, m); }
    function intro() { say(LX('Chạm một ô: ô đó và các ô sát bên (trên, dưới, trái, phải) đổi bật/tắt. Tắt hết đèn nhé!', 'Tap a square: it and its neighbours (up, down, left, right) switch on/off. Turn every light off!')); }
    function render() { draw(bd, s, n, hl); el.querySelector('#mc').textContent = LX('Số lần chạm: ', 'Taps: ') + moves; el.querySelector('#bc').textContent = LX('Ít nhất: ', 'Best: ') + best; }
    function tap(i) {
      if (over) return; press(s, n, i); moves++; hl = -1; tone([s[i] ? 660 : 330], 0.05); haptic('light'); render();
      if (s.every(function (v) { return !v; })) { over = true; var st = helps ? 1 : (hints || moves > best * 2) ? 2 : 3; setTimeout(function () { ctx.win(st, LX('Tắt hết đèn rồi! Đi ngủ thôi 😴', 'All lights off! Bedtime 😴')); }, 350); }
      else intro();
    }
    bd.addEventListener('click', function (e) { var b = e.target.closest('.lt'); if (b) tap(+b.dataset.i); });
    function next() { var x = solve(s, n); if (!x) return -1; return x.indexOf(1); }
    el.querySelector('#hintb').onclick = function () { if (over) return; var i = next(); if (i < 0) return; hints++; hl = i; render(); say(LX('Thử chạm ô đang nhấp nháy nhé.', 'Try tapping the glowing square.'), 'nghi'); };
    el.querySelector('#help').onclick = function () { if (over) return; var i = next(); if (i >= 0) { helps++; tap(i); } };
    el.querySelector('#rs').onclick = function () { s = make(n, k); best = bestOf(); moves = hints = helps = 0; over = false; hl = -1; render(); intro(); };
    render(); intro();
  }
  function demo(el, d) {
    var n = d.n || 3, s = make(n, 2), alive = true;
    el.innerHTML = '<div id="dm"></div><div class="dact"><button class="sm hl" id="pl">▶ ' + LX('Xem mẫu', 'Watch') + '</button></div>';
    var dm = el.querySelector('#dm'); draw(dm, s, n, -1, true);
    el.querySelector('#pl').onclick = function () {
      (function step() { if (!alive) return; var x = solve(s, n); var i = x ? x.indexOf(1) : -1; if (i < 0) return; draw(dm, s, n, i, true); setTimeout(function () { if (!alive) return; press(s, n, i); draw(dm, s, n, -1, true); setTimeout(step, 500); }, 450); })();
    };
    return function () { alive = false; };
  }
  PUZZLE({
    id: 'den', color: '#f2b705', name: LX('Tắt đèn', 'Lights Out'), tagline: LX('Chạm để tắt hết đèn, rèn suy luận', 'Tap to switch every light off'),
    icon: '<span class="mini-l"><i class="on"></i><i></i><i class="on"></i><i></i><i class="on"></i><i></i><i class="on"></i><i></i><i class="on"></i></span>',
    steps: [
      { id: 'n3', emoji: '💡', title: LX('Bàn 3x3', '3x3 board'), cards: [
        { t: LX('Mỗi lần chạm một ô, ô đó và các ô sát bên (trên, dưới, trái, phải) sẽ đổi: đang sáng thành tắt, đang tắt thành sáng. Tắt hết đèn để thắng!', 'Each tap flips that square and its neighbours (up, down, left, right): on becomes off, off becomes on. Switch them all off to win!'), demo: { n: 3 } }
      ] },
      { id: 'n4', emoji: '🔦', title: LX('Bàn 4x4', '4x4 board'), cards: [
        { t: LX('Mẹo của Gà Con: chạm cùng một ô hai lần thì như chưa chạm. Thứ tự chạm cũng không quan trọng, chỉ cần chọn đúng các ô.', 'Chick’s tip: tapping a square twice is like not tapping it. The order doesn’t matter either, only which squares you tap.'), demo: { n: 4 } }
      ] },
      { id: 'n5', emoji: '🌙', title: LX('Bàn 5x5', '5x5 board'), cards: [
        { t: LX('Mẹo nâng cao: làm từ hàng trên xuống. Đèn nào còn sáng ở hàng trên thì chạm ô ngay bên dưới nó. Đến hàng cuối, nếu còn đèn, nhờ 💡 gợi ý nhé.', 'Pro tip: work from the top down. For each light still on in a row, tap the square just below it. If lights remain on the last row, ask 💡 for a hint.') }
      ] }
    ],
    demo: demo,
    practice: function (i, ctx) { game(ctx, [3, 4, 5][i], [3, 5, 7][i]); }
  });
})();
