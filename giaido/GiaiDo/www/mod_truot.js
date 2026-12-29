/* Trò 3: Trượt số 3x3 — trượt các ô về đúng thứ tự 1..8, ô trống ở cuối. Gợi ý dùng tìm kiếm IDA* (đường ngắn nhất). */
(function () {
  'use strict';
  var N = 3, GOAL = [1, 2, 3, 4, 5, 6, 7, 8, 0];
  var TC = ['#e5303a', '#ff8c1a', '#f2b705', '#18b85a', '#14a3a3', '#2470e8', '#7c4dff', '#e0559b'];
  function nb(i) { var r = Math.floor(i / N), c = i % N, o = []; if (r > 0) o.push(i - N); if (r < N - 1) o.push(i + N); if (c > 0) o.push(i - 1); if (c < N - 1) o.push(i + 1); return o; }
  function man(s) { var d = 0; for (var i = 0; i < 9; i++) if (s[i]) { var g = s[i] - 1; d += Math.abs(Math.floor(i / 3) - Math.floor(g / 3)) + Math.abs(i % 3 - g % 3); } return d; }
  function solved(s) { for (var i = 0; i < 9; i++) if (s[i] !== GOAL[i]) return false; return true; }
  // Đường đi ngắn nhất: trả về danh sách vị trí ô cần chạm
  function solve(s) {
    s = s.slice(); var path = [], bound = man(s), FOUND = -1;
    function dfs(g, blank, prev) {
      var f = g + man(s); if (f > bound) return f; if (solved(s)) return FOUND;
      var min = Infinity, ns = nb(blank);
      for (var k = 0; k < ns.length; k++) {
        var t = ns[k]; if (t === prev) continue;
        s[blank] = s[t]; s[t] = 0; path.push(t);
        var r = dfs(g + 1, t, blank);
        if (r === FOUND) return FOUND;
        if (r < min) min = r;
        path.pop(); s[t] = s[blank]; s[blank] = 0;
      }
      return min;
    }
    for (var it = 0; it < 40; it++) { var r = dfs(0, s.indexOf(0), -1); if (r === FOUND) return path; bound = r; }
    return null;
  }
  function shuffle(steps) {
    var s = GOAL.slice(), b = 8, prev = -1;
    for (var k = 0; k < steps; k++) { var ns = nb(b).filter(function (x) { return x !== prev; }); var t = ns[Math.floor(Math.random() * ns.length)]; s[b] = s[t]; s[t] = 0; prev = b; b = t; }
    if (solved(s)) return shuffle(steps);
    return s;
  }
  function draw(el, s, hl, small) {
    el.className = 'slide' + (small ? ' sm' : '');
    el.innerHTML = s.map(function (v, i) { return v ? '<button class="tl' + (hl === i ? ' go' : '') + '" data-i="' + i + '" style="background:' + TC[v - 1] + '">' + v + '</button>' : '<span class="tl e"></span>'; }).join('');
  }
  function game(ctx, steps) {
    var el = ctx.el, s = shuffle(steps), moves = 0, hints = 0, helps = 0, over = false, hl = -1, best = (solve(s) || []).length;
    el.innerHTML = '<div id="bd"></div><div class="vw"><span class="chip" id="mc"></span><span class="chip">' + LX('Ít nhất: ', 'Best: ') + best + '</span></div><div class="hint" id="hint"></div>' +
      '<div class="act"><button class="sm" id="rs">🔀 ' + LX('Bàn mới', 'New board') + '</button><button class="sm hl" id="hintb">💡 ' + LX('Gợi ý', 'Hint') + '</button><button class="sm" id="help">🪄 ' + LX('Làm giúp', 'Do it') + '</button></div>';
    var bd = el.querySelector('#bd');
    function say(t, m) { el.querySelector('#hint').innerHTML = mascot(t, m); }
    function intro() { say(LX('Chạm vào ô nằm cạnh ô trống để trượt. Xếp lại thành 1 đến 8 nhé!', 'Tap a tile next to the gap to slide it. Put them back in order 1 to 8!')); }
    function render() { draw(bd, s, hl); el.querySelector('#mc').textContent = LX('Số nước: ', 'Moves: ') + moves; }
    function tap(i) {
      if (over) return; var b = s.indexOf(0);
      if (nb(b).indexOf(i) < 0) { haptic('error'); return; }
      s[b] = s[i]; s[i] = 0; moves++; hl = -1; tone([440 + s[b] * 30], 0.05); haptic('light'); render();
      if (solved(s)) { over = true; var st = helps ? 1 : (hints || moves > Math.ceil(best * 1.5)) ? 2 : 3; setTimeout(function () { ctx.win(st, LX('Xếp xong rồi! Bạn dùng ' + moves + ' nước.', 'All in order! You used ' + moves + ' moves.')); }, 350); }
      else intro();
    }
    bd.addEventListener('click', function (e) { var b = e.target.closest('.tl[data-i]'); if (b) tap(+b.dataset.i); });
    el.querySelector('#hintb').onclick = function () { if (over) return; var p = solve(s); if (!p || !p.length) return; hints++; hl = p[0]; render(); say(LX('Trượt ô số <b>' + s[p[0]] + '</b> vào chỗ trống.', 'Slide tile <b>' + s[p[0]] + '</b> into the gap.'), 'nghi'); };
    el.querySelector('#help').onclick = function () { if (over) return; var p = solve(s); if (p && p.length) { helps++; tap(p[0]); } };
    el.querySelector('#rs').onclick = function () { s = shuffle(steps); moves = hints = helps = 0; over = false; hl = -1; best = (solve(s) || []).length; el.querySelector('.vw .chip:last-child').textContent = LX('Ít nhất: ', 'Best: ') + best; render(); intro(); };
    render(); intro();
  }
  function demo(el) {
    var s = shuffle(8), alive = true;
    el.innerHTML = '<div id="dm"></div><div class="dact"><button class="sm hl" id="pl">▶ ' + LX('Xem mẫu', 'Watch') + '</button></div>';
    var dm = el.querySelector('#dm'); draw(dm, s, -1, true);
    el.querySelector('#pl').onclick = function () {
      var p = solve(s) || [];
      (function step() { if (!alive || !p.length) return; var t = p.shift(), b = s.indexOf(0); s[b] = s[t]; s[t] = 0; draw(dm, s, -1, true); setTimeout(step, 550); })();
    };
    return function () { alive = false; };
  }
  PUZZLE({
    id: 'truot', color: '#2470e8', name: LX('Trượt số', 'Slide Puzzle'), tagline: LX('Trượt ô về đúng thứ tự 1 đến 8', 'Slide the tiles back to 1–8'),
    icon: '<span class="mini-s">' + [1, 2, 3, 4, 5, 6, 7, 8, 0].map(function (v) { return v ? '<i style="background:' + TC[v - 1] + '">' + v + '</i>' : '<i class="e"></i>'; }).join('') + '</span>',
    steps: [
      { id: 'de', emoji: '🔢', title: LX('Bàn dễ', 'Easy board'), cards: [
        { t: LX('Có 8 ô số và 1 ô trống. Chạm ô nằm sát ô trống để trượt nó sang. Mục tiêu: xếp lại 1, 2, 3 ở hàng trên, 4, 5, 6 ở giữa, 7, 8 ở dưới.', 'There are 8 number tiles and 1 gap. Tap a tile next to the gap to slide it in. Goal: 1, 2, 3 on top, 4, 5, 6 in the middle, 7, 8 at the bottom.'), demo: {} }
      ] },
      { id: 'vua', emoji: '🧩', title: LX('Bàn vừa', 'Medium board'), cards: [
        { t: LX('Mẹo của Gà Con: xếp hàng trên cùng trước (1, 2, 3), sau đó mới xếp hai hàng dưới. Đã xếp xong thì cố đừng làm xáo lại.', 'Chick’s tip: finish the top row first (1, 2, 3), then the two rows below. Try not to mess up what is done.'), demo: {} }
      ] },
      { id: 'kho', emoji: '🏅', title: LX('Bàn khó', 'Hard board'), cards: [
        { t: LX('Bàn khó cần nhiều nước hơn. Hãy nghĩ trước vài bước: muốn ô về đúng chỗ thì phải đưa ô trống tới gần nó.', 'Hard boards need more moves. Think ahead: to move a tile home, first bring the gap next to it.') }
      ] }
    ],
    demo: demo,
    practice: function (i, ctx) { game(ctx, [12, 30, 80][i]); }
  });
})();
