/* Bé Giải Đố: khung app dùng chung cho mọi trò giải đố.
   Mỗi trò là một module đăng ký bằng PUZZLE({...}): có danh sách bước (bài học + luyện tập) và phần thêm (thử thách...).
   Tiến độ chỉ lưu trên máy (localStorage + UserDefaults qua cầu nối app), không gửi đi đâu. */
'use strict';
var EN = (function () { try { var l = (navigator.languages && navigator.languages[0]) || navigator.language || 'vi'; return !String(l).toLowerCase().startsWith('vi'); } catch (e) { return false; } })();
function LX(v, e) { return EN ? e : v; }
document.documentElement.lang = EN ? 'en' : 'vi';
var STORE = 'bgiaido';
var PUZZLES = [];
function PUZZLE(m) { PUZZLES.push(m); }
function puz(id) { return PUZZLES.filter(function (p) { return p.id === id; })[0]; }

var P = (function () {
  var d = { v: 1, stars: {}, best: {}, sound: true, theme: 'a', icon: 'A', speed: 1, seen: {} };
  try { var o = JSON.parse(localStorage.getItem(STORE) || 'null'); if (o && o.v === 1) for (var k in o) d[k] = o[k]; } catch (e) {}
  return d;
})();
function save() {
  var s = JSON.stringify(P);
  try { localStorage.setItem(STORE, s); } catch (e) {}
  native('store', s);
}
function native(name, v) { try { window.webkit.messageHandlers[name].postMessage(v); } catch (e) {} }
function haptic(k) { native('haptic', k || 'light'); }
var AC;
function tone(freqs, dur) {
  if (!P.sound) return; dur = dur || 0.1;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var t = AC.currentTime;
    freqs.forEach(function (f) { var o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur); t += dur * 0.9; });
  } catch (e) {}
}
function speak(html) {
  try {
    speechSynthesis.cancel();
    var t = String(html).replace(/<[^>]+>/g, ' ').replace(/'/g, EN ? ' prime ' : ' phẩy ').replace(/\s+/g, ' ');
    var u = new SpeechSynthesisUtterance(t); u.lang = EN ? 'en-US' : 'vi-VN'; u.rate = EN ? 0.92 : 0.9;
    var v = speechSynthesis.getVoices().filter(function (v) { return v.lang && v.lang.toLowerCase().startsWith(EN ? 'en' : 'vi'); })[0];
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) {}
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var $app = function () { return document.getElementById('app'); };
var tt;
function toast(msg) { var t = document.getElementById('toast'); t.innerHTML = msg; t.className = 'on'; clearTimeout(tt); tt = setTimeout(function () { t.className = ''; }, 2200); }

// ---- Sao và danh hiệu ----
function starsOf(pid) { var s = P.stars[pid] || {}, n = 0; for (var k in s) n += s[k]; return n; }
function totalStars() { var n = 0; PUZZLES.forEach(function (p) { n += starsOf(p.id); }); return n; }
var RANKS = [[0, LX('Gà con tập sự', 'Little chick')], [6, LX('Gà con chăm chỉ', 'Busy chick')], [15, LX('Thợ giải đố', 'Puzzle maker')],
  [26, LX('Siêu sao giải đố', 'Puzzle star')], [36, LX('Bậc thầy khối vuông', 'Cube master')]];
function rank() { var r = RANKS[0][1], n = totalStars(); RANKS.forEach(function (x) { if (n >= x[0]) r = x[1]; }); return r; }
function starStr(n) { return '<span class="sts">' + '★'.repeat(n) + '<s>' + '★'.repeat(3 - n) + '</s></span>'; }
function setStars(pid, sid, n) {
  P.stars[pid] = P.stars[pid] || {};
  var old = P.stars[pid][sid] || 0;
  if (n > old) P.stars[pid][sid] = n;
  save();
  return n > old;
}

// ---- Màn hình ----
var cleanup = null;
function show(html, cls) {
  if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
  try { speechSynthesis.cancel(); } catch (e) {}
  var a = $app(); a.className = cls || ''; a.innerHTML = html; window.scrollTo(0, 0);
  return a;
}
function bar(title, back, extra) {
  return '<div class="bar"><button class="ib" onclick="' + back + '" aria-label="' + LX('Quay lại', 'Back') + '">‹</button><div class="bt">' + title + '</div>' + (extra || '<span class="ib0"></span>') + '</div>';
}
function mascot(text, mood) {
  return '<div class="mas ' + (mood || '') + '"><div class="chick">' + CHICK + '</div><div class="bub">' + text + '</div></div>';
}
var CHICK = '<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="58" rx="36" ry="34" fill="#ffd84d" stroke="#6b4a1f" stroke-width="3"/><path d="M42 23c2-10 12-12 14-4 6-6 12 0 7 6" fill="#ffd84d" stroke="#6b4a1f" stroke-width="3" stroke-linejoin="round"/><circle cx="38" cy="52" r="5" fill="#3b2a14"/><circle cx="62" cy="52" r="5" fill="#3b2a14"/><circle cx="36.5" cy="50.5" r="1.6" fill="#fff"/><circle cx="60.5" cy="50.5" r="1.6" fill="#fff"/><path d="M44 62l6 7 6-7z" fill="#ff8a2a" stroke="#6b4a1f" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="28" cy="64" rx="6" ry="4" fill="#ffab9e"/><ellipse cx="72" cy="64" rx="6" ry="4" fill="#ffab9e"/></svg>';

function home() {
  var h = '<div class="hero">' + mascot(LX('Xin chào! Mình là <b>Gà Con</b>. Cùng giải đố nhé!', 'Hi! I am <b>Chick</b>. Let’s solve puzzles!')) +
    '<div class="me"><span class="chip">★ ' + totalStars() + '</span><span class="chip rk">' + rank() + '</span><button class="ib gear" onclick="settings()" aria-label="' + LX('Cài đặt', 'Settings') + '">⚙︎</button></div></div>';
  h += '<h2 class="sec">' + LX('Chọn trò giải đố', 'Pick a puzzle') + '</h2><div class="shelf">';
  PUZZLES.forEach(function (p) {
    var done = p.steps.filter(function (s) { return (P.stars[p.id] || {})[s.id]; }).length;
    h += '<button class="pz" style="--pc:' + p.color + '" onclick="puzzle(\'' + p.id + '\')"><div class="pzi">' + p.icon + '</div><div class="pzt"><b>' + p.name + '</b><span>' + p.tagline + '</span>' +
      '<div class="prog"><i style="width:' + Math.round(100 * done / p.steps.length) + '%"></i></div><small>' + LX('Đã học ', 'Done ') + done + '/' + p.steps.length + LX(' bước', ' steps') + ' · ★ ' + starsOf(p.id) + '</small></div></button>';
  });
  h += '</div><p class="foot">' + LX('Không quảng cáo · Không cần mạng · Không thu thập dữ liệu', 'No ads · Works offline · No data collected') + '</p>';
  show(h, 'home');
}

function nextStep(p) { var st = P.stars[p.id] || {}; for (var i = 0; i < p.steps.length; i++) if (!st[p.steps[i].id]) return i; return -1; }
function puzzle(pid) {
  var p = puz(pid), st = P.stars[pid] || {}, nx = nextStep(p);
  var h = bar(p.name, 'home()');
  h += nx >= 0 ? mascot(LX('Tiếp theo: <b>', 'Next: <b>') + p.steps[nx].title + '</b>', '') + '<button class="big" onclick="lesson(\'' + pid + '\',' + nx + ')">' + LX('Học tiếp ▶', 'Continue ▶') + '</button>'
    : mascot(LX('Bạn đã học xong tất cả các bước. Giỏi quá! Thử thách tiếp nhé!', 'You finished every step. Amazing! Try a challenge!'), 'happy');
  h += '<div class="map">';
  p.steps.forEach(function (s, i) {
    var lock = i > 0 && !st[p.steps[i - 1].id] && !st[s.id] && i > nx;
    h += '<button class="stp ' + (st[s.id] ? 'done' : '') + (i === nx ? ' nx' : '') + (lock ? ' lk' : '') + '" onclick="' + (lock ? 'toast(\'' + LX('Học xong bước trước đã nhé!', 'Finish the step before first!') + '\')' : 'lesson(\'' + pid + '\',' + i + ')') + '">' +
      '<span class="no">' + (lock ? '🔒' : s.emoji) + '</span><span class="tx"><b>' + LX('Bước ', 'Step ') + (i + (p.zero ? 0 : 1)) + '</b>' + s.title + '</span>' + starStr(st[s.id] || 0) + '</button>';
  });
  h += '</div>';
  if (p.extras) { h += '<h2 class="sec">' + LX('Chơi thêm', 'More to play') + '</h2><div class="xtr">'; p.extras.forEach(function (x, i) { h += '<button class="xb" onclick="extra(\'' + pid + '\',' + i + ')"><span>' + x.emoji + '</span><b>' + x.title + '</b><small>' + x.sub + '</small></button>'; }); h += '</div>'; }
  show(h, 'puz');
}

// Bài học: các thẻ nói chuyện của Gà Con, có thể kèm khối minh hoạ
function lesson(pid, i, card) {
  var p = puz(pid), s = p.steps[i]; card = card || 0;
  var c = s.cards[card], last = card === s.cards.length - 1;
  var h = bar(LX('Bước ', 'Step ') + (i + (p.zero ? 0 : 1)) + ': ' + s.title, 'puzzle(\'' + pid + '\')');
  h += '<div class="dots">' + s.cards.map(function (_, k) { return '<i class="' + (k === card ? 'on' : '') + '"></i>'; }).join('') + '</div>';
  h += mascot(c.t + ' <button class="say" onclick="speak(this.parentNode.innerHTML)" aria-label="' + LX('Đọc to', 'Read aloud') + '">🔊</button>');
  if (c.demo) h += '<div class="demo" id="demo"></div>';
  h += '<div class="nav">' + (card > 0 ? '<button class="sm" onclick="lesson(\'' + pid + '\',' + i + ',' + (card - 1) + ')">‹ ' + LX('Trước', 'Back') + '</button>' : '<span></span>') +
    (last ? '<button class="big" onclick="practice(\'' + pid + '\',' + i + ')">' + LX('Luyện tập ngay ▶', 'Practice now ▶') + '</button>'
      : '<button class="big" onclick="lesson(\'' + pid + '\',' + i + ',' + (card + 1) + ')">' + LX('Tiếp ›', 'Next ›') + '</button>') + '</div>';
  show(h, 'les');
  if (c.demo) cleanup = p.demo(document.getElementById('demo'), c.demo) || null;
}

function practice(pid, i) {
  var p = puz(pid), s = p.steps[i];
  var a = show(bar(s.title, 'puzzle(\'' + pid + '\')', '<button class="ib" onclick="lesson(\'' + pid + '\',' + i + ')" aria-label="' + LX('Xem lại bài', 'Lesson') + '">📖</button>') + '<div id="pr"></div>', 'prac');
  cleanup = p.practice(i, {
    el: document.getElementById('pr'),
    win: function (stars, msg) { celebrate(pid, s.id, stars, msg, function () { practice(pid, i); }, i + 1 < p.steps.length ? function () { lesson(pid, i + 1); } : null); }
  }) || null;
}
function extra(pid, k) {
  var p = puz(pid), x = p.extras[k];
  show(bar(x.title, 'puzzle(\'' + pid + '\')') + '<div id="pr"></div>', 'prac');
  cleanup = x.run({ el: document.getElementById('pr'), win: function (stars, msg, key) { celebrate(pid, key || x.id, stars, msg, function () { extra(pid, k); }, null); } }) || null;
}

function celebrate(pid, sid, stars, msg, again, next) {
  var better = stars ? setStars(pid, sid, stars) : false;
  tone([523, 659, 784, 1047], 0.13); haptic('success');
  var m = document.createElement('div'); m.className = 'win';
  m.innerHTML = '<div class="wc"><div class="conf">' + Array.from({ length: 24 }, function (_, k) { return '<i style="--k:' + k + '"></i>'; }).join('') + '</div>' + mascot(msg || LX('Xuất sắc! Bạn làm được rồi!', 'Awesome! You did it!'), 'happy') +
    (stars ? '<div class="bigst">' + starStr(stars) + '</div>' + (better ? '<p>' + LX('Kỷ lục mới!', 'New best!') + '</p>' : '') : '') +
    '<div class="nav">' + '<button class="sm" id="w-again">' + LX('Chơi lại', 'Again') + '</button>' + (next ? '<button class="big" id="w-next">' + LX('Bước tiếp ▶', 'Next step ▶') + '</button>' : '<button class="big" id="w-back">' + LX('Xong', 'Done') + '</button>') + '</div></div>';
  document.body.appendChild(m);
  function close() { m.remove(); }
  m.querySelector('#w-again').onclick = function () { close(); again(); };
  if (next) m.querySelector('#w-next').onclick = function () { close(); next(); };
  else m.querySelector('#w-back').onclick = function () { close(); puzzle(pid); };
}

// ---- Cài đặt ----
var THEMES = { a: LX('Bầu trời cầu vồng', 'Rainbow sky'), b: LX('Kẹo ngọt', 'Candy'), c: LX('Rừng xanh', 'Green forest') };
function applyTheme() { document.body.className = 'theme-' + P.theme; }
function settings() {
  var h = bar(LX('Cài đặt', 'Settings'), 'home()');
  h += '<div class="card"><h3>' + LX('Giao diện', 'Look') + '</h3><div class="opts">' + Object.keys(THEMES).map(function (k) { return '<button class="opt th-' + k + (P.theme === k ? ' on' : '') + '" onclick="P.theme=\'' + k + '\';save();applyTheme();settings()"><i></i>' + THEMES[k] + '</button>'; }).join('') + '</div></div>';
  h += '<div class="card"><h3>' + LX('Biểu tượng app', 'App icon') + '</h3><div class="opts ic">' + ['A', 'B', 'C'].map(function (k) { return '<button class="opt' + (P.icon === k ? ' on' : '') + '" onclick="P.icon=\'' + k + '\';save();native(\'icon\',\'' + k + '\');settings()"><img src="icons/' + k + '.png" alt="">' + k + '</button>'; }).join('') + '</div></div>';
  h += '<div class="card"><h3>' + LX('Tốc độ quay khối', 'Turn speed') + '</h3><div class="opts">' + [[1.6, LX('Chậm', 'Slow')], [1, LX('Vừa', 'Normal')], [0.55, LX('Nhanh', 'Fast')]].map(function (o) { return '<button class="opt' + (P.speed === o[0] ? ' on' : '') + '" onclick="P.speed=' + o[0] + ';save();settings()">' + o[1] + '</button>'; }).join('') + '</div></div>';
  h += '<div class="card row"><h3>' + LX('Âm thanh', 'Sound') + '</h3><button class="tg ' + (P.sound ? 'on' : '') + '" onclick="P.sound=!P.sound;save();settings()">' + (P.sound ? LX('Bật', 'On') : LX('Tắt', 'Off')) + '</button></div>';
  h += '<div class="card"><h3>' + LX('Dành cho bố mẹ', 'For parents') + '</h3><p>' + LX('Bé Giải Đố dạy trẻ cách giải khối lập phương 3x3 theo từng lớp, cùng các trò giải đố khác. App không có quảng cáo, không cần mạng và không thu thập dữ liệu. Tiến độ chỉ lưu trên máy này.', 'Puzzle Kids teaches children to solve the 3x3 cube layer by layer, plus other puzzles. No ads, works offline and collects no data. Progress stays on this device.') + '</p>' +
    '<button class="sm warn" onclick="resetAll()">' + LX('Xoá tiến độ', 'Reset progress') + '</button></div>';
  h += '<p class="foot">© 2026 gaconlonton</p>';
  show(h, 'set');
}
function resetAll() {
  if (!confirm(LX('Xoá hết sao và tiến độ trên máy này?', 'Erase all stars and progress on this device?'))) return;
  P.stars = {}; P.best = {}; save(); toast(LX('Đã xoá tiến độ', 'Progress erased')); settings();
}
function fmtTime(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function BOOT() { applyTheme(); home(); }
