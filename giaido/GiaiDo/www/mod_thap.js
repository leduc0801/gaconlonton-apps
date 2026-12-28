/* Trò 2: Tháp Hà Nội — chuyển chồng đĩa sang cọc cuối, mỗi lần một đĩa, đĩa to không đè lên đĩa nhỏ. */
(function () {
  'use strict';
  var COLS = ['#e5303a', '#ff8c1a', '#ffd60a', '#18b85a', '#2470e8', '#9b5de5'];
  // Nước đi tốt nhất tiếp theo từ một vị trí bất kỳ, để đưa mọi đĩa về cọc t
  function best(pos, n, t) {
    function rec(k, t) {
      if (k < 0) return null;
      if (pos[k] === t) return rec(k - 1, t);
      var o = 3 - pos[k] - t;
      return rec(k - 1, o) || { from: pos[k], to: t };
    }
    return rec(n - 1, t);
  }
  function game(ctx, n, opts) {
    opts = opts || {};
    var pos = []; for (var i = 0; i < n; i++) pos.push(0);
    var sel = -1, moves = 0, hints = 0, helps = 0, over = false, minMoves = Math.pow(2, n) - 1, hl = null;
    var el = ctx.el;
    el.innerHTML = '<div class="hanoi" id="hn"></div><div class="vw"><span class="chip" id="mvc"></span><span class="chip">' + LX('Ít nhất: ', 'Best: ') + minMoves + '</span></div><div class="hint" id="hint"></div>' +
      '<div class="act"><button class="sm" id="rs">⟲ ' + LX('Chơi lại', 'Restart') + '</button><button class="sm hl" id="hintb">💡 ' + LX('Gợi ý', 'Hint') + '</button><button class="sm" id="help">🪄 ' + LX('Làm giúp', 'Do it') + '</button></div>';
    var hn = el.querySelector('#hn');
    function say(t, m) { el.querySelector('#hint').innerHTML = mascot(t, m); }
    function top(p) { for (var k = 0; k < n; k++) if (pos[k] === p) return k; return -1; }
    function draw() {
      var h = '';
      for (var p = 0; p < 3; p++) {
        h += '<button class="peg' + (sel === p ? ' sel' : '') + (hl && hl.from === p ? ' hf' : '') + (hl && hl.to === p ? ' ht' : '') + '" data-p="' + p + '"><span class="rod"></span><span class="base"></span><span class="stk">';
        for (var k = n - 1; k >= 0; k--) if (pos[k] === p) h += '<i style="width:' + (34 + 60 * (k + 1) / n) + '%;background:' + COLS[k] + '"></i>';
        h += '</span><b>' + 'ABC'[p] + '</b></button>';
      }
      hn.innerHTML = h;
      el.querySelector('#mvc').textContent = LX('Số nước: ', 'Moves: ') + moves;
    }
    function move(f, t) {
      var a = top(f), b = top(t);
      if (a < 0) return false;
      if (b >= 0 && b < a) { toast(LX('Đĩa to không được đè lên đĩa nhỏ!', 'A big disc can’t go on a small one!')); haptic('error'); return false; }
      pos[a] = t; moves++; hl = null; tone([392 + 60 * a], 0.07); haptic('light');
      draw();
      if (pos.every(function (x) { return x === 2; })) {
        over = true;
        var stars = helps ? 1 : (hints || moves > minMoves) ? (moves <= minMoves * 1.5 ? 2 : 1) : 3;
        setTimeout(function () { ctx.win(stars, moves === minMoves ? LX('Hoàn hảo! Đúng ' + minMoves + ' nước, ít nhất có thể!', 'Perfect! Just ' + minMoves + ' moves, the fewest possible!') : LX('Xong rồi! Bạn dùng ' + moves + ' nước. Thử làm trong ' + minMoves + ' nước nhé!', 'Done! You used ' + moves + ' moves. Try it in ' + minMoves + '!')); }, 400);
      } else say(opts.say || LX('Chuyển cả chồng sang cọc <b>C</b>. Chạm một cọc để nhấc đĩa, chạm cọc khác để đặt xuống.', 'Move the whole stack to peg <b>C</b>. Tap a peg to lift a disc, tap another to drop it.'));
      return true;
    }
    hn.addEventListener('click', function (e) {
      var b = e.target.closest('.peg'); if (!b || over) return;
      var p = +b.dataset.p;
      if (sel < 0) { if (top(p) >= 0) { sel = p; draw(); } return; }
      if (sel === p) { sel = -1; draw(); return; }
      var f = sel; sel = -1; if (!move(f, p)) draw();
    });
    function hint() {
      var m = best(pos, n, 2); if (!m) return null;
      hl = m; sel = -1; draw();
      say(LX('Chuyển đĩa trên cùng từ cọc <b>' + 'ABC'[m.from] + '</b> sang cọc <b>' + 'ABC'[m.to] + '</b>.', 'Move the top disc from peg <b>' + 'ABC'[m.from] + '</b> to peg <b>' + 'ABC'[m.to] + '</b>.'));
      return m;
    }
    el.querySelector('#hintb').onclick = function () { if (!over && hint()) hints++; };
    el.querySelector('#help').onclick = function () { if (over) return; var m = best(pos, n, 2); if (m) { helps++; move(m.from, m.to); } };
    el.querySelector('#rs').onclick = function () { for (var i = 0; i < n; i++) pos[i] = 0; sel = -1; moves = hints = helps = 0; over = false; hl = null; draw(); say(opts.say || ''); };
    draw(); say(opts.say || LX('Chuyển cả chồng sang cọc <b>C</b>. Chạm một cọc để nhấc đĩa, chạm cọc khác để đặt xuống.', 'Move the whole stack to peg <b>C</b>. Tap a peg to lift a disc, tap another to drop it.'));
  }
  function demo(el, d) {
    var n = d.n || 3, pos = [], alive = true, k = 0;
    for (var i = 0; i < n; i++) pos.push(0);
    el.innerHTML = '<div class="hanoi sm" id="hd"></div><div class="dact"><button class="sm hl" id="pl">▶ ' + LX('Xem mẫu', 'Watch') + '</button></div>';
    var hd = el.querySelector('#hd');
    function draw() {
      var h = '';
      for (var p = 0; p < 3; p++) { h += '<div class="peg"><span class="rod"></span><span class="base"></span><span class="stk">'; for (var j = n - 1; j >= 0; j--) if (pos[j] === p) h += '<i style="width:' + (34 + 60 * (j + 1) / n) + '%;background:' + COLS[j] + '"></i>'; h += '</span><b>' + 'ABC'[p] + '</b></div>'; }
      hd.innerHTML = h;
    }
    draw();
    el.querySelector('#pl').onclick = function () {
      for (var i = 0; i < n; i++) pos[i] = 0; draw();
      (function step() { if (!alive) return; var m = best(pos, n, 2); if (!m) return; var t = -1; for (var j = 0; j < n; j++) if (pos[j] === m.from) { t = j; break; } pos[t] = m.to; draw(); setTimeout(step, 700); })();
    };
    return function () { alive = false; };
  }
  PUZZLE({
    id: 'thap', color: '#9b5de5', name: LX('Tháp Hà Nội', 'Tower of Hanoi'), tagline: LX('Chuyển tháp đĩa, rèn suy nghĩ từng bước', 'Move the tower, think step by step'),
    icon: '<span class="mini-h"><i></i><i></i><i></i></span>',
    steps: [
      { id: 'n3', emoji: '🗼', title: LX('Tháp 3 đĩa', '3-disc tower'), cards: [
        { t: LX('Luật chơi: chuyển cả chồng đĩa từ cọc A sang cọc C. Mỗi lần chỉ nhấc một đĩa trên cùng, và đĩa to không được đè lên đĩa nhỏ.', 'Rules: move the whole stack from peg A to peg C. Lift only the top disc each time, and never put a big disc on a small one.'), demo: { n: 3 } },
        { t: LX('Với 3 đĩa, làm giỏi nhất cần 7 nước. Bạn thử xem!', 'With 3 discs, the best is 7 moves. Give it a go!') }
      ] },
      { id: 'n4', emoji: '🏯', title: LX('Tháp 4 đĩa', '4-disc tower'), cards: [
        { t: LX('Mẹo của Gà Con: muốn chuyển đĩa to nhất, trước hết phải đưa cả chồng nhỏ bên trên sang cọc còn lại. Chia bài khó thành bài nhỏ hơn!', 'Chick’s tip: to move the biggest disc, first move the small stack on top of it to the spare peg. Break a big problem into smaller ones!'), demo: { n: 4 } },
        { t: LX('Mẹo nữa: đĩa nhỏ nhất cứ đi vòng theo một chiều, xen kẽ với một nước của đĩa khác. 4 đĩa cần ít nhất 15 nước.', 'Another tip: the smallest disc keeps going round the same way, taking turns with one other move. 4 discs need at least 15 moves.') }
      ] },
      { id: 'n5', emoji: '🏰', title: LX('Tháp 5 đĩa', '5-disc tower'), cards: [
        { t: LX('Mỗi đĩa thêm vào làm số nước gấp đôi rồi cộng 1. 5 đĩa cần ít nhất 31 nước. Kiên nhẫn nhé!', 'Each extra disc doubles the moves and adds one. 5 discs need at least 31 moves. Be patient!'), demo: { n: 5 } }
      ] }
    ],
    demo: demo,
    practice: function (i, ctx) { game(ctx, [3, 4, 5][i]); },
    extras: [{ id: 'n6', emoji: '👑', title: LX('Siêu tháp 6 đĩa', 'Mega tower: 6 discs'), sub: LX('Ít nhất 63 nước', 'At least 63 moves'), run: function (ctx) { game(ctx, 6); } }]
  });
})();
