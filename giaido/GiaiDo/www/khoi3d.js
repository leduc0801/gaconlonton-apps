/* Vẽ khối 3x3 bằng CSS 3D (không cần thư viện, chạy không cần mạng).
   new Khoi3D(el, {state}) → .set(state) .play(moves, done) .wiggle(move) .flat(on) .resetView() */
(function (root) {
  'use strict';
  var K = root.KHOI;
  var COL = { Y: '#ffd60a', W: '#ffffff', G: '#18b85a', B: '#2470e8', O: '#ff8c1a', R: '#e5303a' };
  var FACE_T = {
    '0,0,1': 'translateZ(H)', '0,0,-1': 'rotateY(180deg) translateZ(H)',
    '1,0,0': 'rotateY(90deg) translateZ(H)', '-1,0,0': 'rotateY(-90deg) translateZ(H)',
    '0,1,0': 'rotateX(90deg) translateZ(H)', '0,-1,0': 'rotateX(-90deg) translateZ(H)'
  };
  var AX = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

  function Khoi3D(el, opt) {
    opt = opt || {};
    this.el = el; this.state = opt.state || K.solved(); this.q = []; this.busy = false;
    this.rx = -26; this.ry = -36; this.speed = opt.speed || 320; this.isFlat = false;
    el.classList.add('k3');
    el.innerHTML = '<div class="k3-scene"><div class="k3-cube"></div></div><div class="k3-flat"></div>';
    this.scene = el.firstChild; this.cubeEl = this.scene.firstChild; this.flatEl = el.lastChild;
    this.size();
    this.build();
    this.drag();
    this.paint();
  }
  var P = Khoi3D.prototype;
  P.size = function () {
    var w = this.el.clientWidth || 300, h = this.el.clientHeight || w;
    this.s = Math.max(28, Math.floor(Math.min(w, h) / 4.4));
  };
  P.build = function () {
    var s = this.s, h = s / 2, self = this;
    this.cubies = [];
    this.cubeEl.innerHTML = '';
    for (var x = -1; x <= 1; x++) for (var y = -1; y <= 1; y++) for (var z = -1; z <= 1; z++) {
      if (!x && !y && !z) continue;
      var d = document.createElement('div');
      d.className = 'k3-cb';
      d.style.width = d.style.height = s + 'px';
      d.style.margin = (-h) + 'px 0 0 ' + (-h) + 'px';
      var p = [x, y, z], stick = [];
      Object.keys(FACE_T).forEach(function (nk) {
        var n = nk.split(',').map(Number);
        var f = document.createElement('div');
        f.className = 'k3-f';
        f.style.transform = FACE_T[nk].replace('H', h + 'px');
        var out = (n[0] && n[0] === p[0]) || (n[1] && n[1] === p[1]) || (n[2] && n[2] === p[2]);
        if (out) { var i = document.createElement('i'); f.appendChild(i); stick.push({ el: i, idx: K.at(p, n) }); }
        d.appendChild(f);
      });
      var base = 'translate3d(' + (x * s) + 'px,' + (-y * s) + 'px,' + (z * s) + 'px)';
      d.style.transform = base;
      this.cubeEl.appendChild(d);
      this.cubies.push({ el: d, p: p, base: base, stick: stick });
    }
    // trải phẳng
    var lay = { U: [0, 3], L: [3, 0], F: [3, 3], R: [3, 6], B: [3, 9], D: [6, 3] };
    var cs = Math.floor(Math.min(this.el.clientWidth || 300, 520) / 12.6);
    this.flatEl.innerHTML = '';
    this.flatEl.style.width = (cs * 12 + 4) + 'px'; this.flatEl.style.height = (cs * 9 + 4) + 'px';
    this.flatCells = [];
    K.FACES.forEach(function (f, fi) {
      for (var k = 0; k < 9; k++) {
        var c = document.createElement('i');
        c.style.width = c.style.height = (cs - 3) + 'px';
        c.style.left = (lay[f][1] + k % 3) * cs + 'px'; c.style.top = (lay[f][0] + Math.floor(k / 3)) * cs + 'px';
        self.flatEl.appendChild(c); self.flatCells.push(c);
      }
    });
    this.view();
  };
  P.view = function () { this.cubeEl.style.transform = 'rotateX(' + this.rx + 'deg) rotateY(' + this.ry + 'deg)'; };
  P.resetView = function () { this.rx = -26; this.ry = -36; this.cubeEl.style.transition = 'transform .35s'; this.view(); var c = this.cubeEl; setTimeout(function () { c.style.transition = ''; }, 380); };
  P.paint = function () {
    var st = this.state;
    this.cubies.forEach(function (c) { c.stick.forEach(function (t) { t.el.style.background = COL[st[t.idx]]; }); });
    for (var i = 0; i < 54; i++) this.flatCells[i].style.background = COL[st[i]];
  };
  P.set = function (state) { this.q = []; this.state = state.slice(); this.paint(); };
  P.flat = function (on) { this.isFlat = !!on; this.el.classList.toggle('flat', this.isFlat); };
  P.drag = function () {
    var self = this, sx = 0, sy = 0, on = false, r0, r1;
    this.scene.addEventListener('pointerdown', function (e) { on = true; sx = e.clientX; sy = e.clientY; r0 = self.rx; r1 = self.ry; try { self.scene.setPointerCapture(e.pointerId); } catch (x) {} });
    this.scene.addEventListener('pointermove', function (e) {
      if (!on) return;
      self.ry = r1 + (e.clientX - sx) * 0.5;
      self.rx = Math.max(-85, Math.min(85, r0 - (e.clientY - sy) * 0.5));
      self.view();
    });
    function up() { on = false; }
    this.scene.addEventListener('pointerup', up); this.scene.addEventListener('pointercancel', up);
  };
  function parts(m) {
    var b = K.BASE[m[0]], amt = /2$/.test(m) ? 2 : (/'$/.test(m) ? -1 : 1);
    return { ax: b[0], layers: b[1], deg: b[2] * 90 * amt };
  }
  function cssRot(ax, deg) { var a = AX[ax]; return 'rotate3d(' + a[0] + ',' + (-a[1]) + ',' + a[2] + ',' + (-deg) + 'deg) '; }
  P.turn = function (m, done) {
    var self = this, pt = parts(m), ms = /2$/.test(m) ? this.speed * 1.5 : this.speed;
    if (this.isFlat || ms < 30) { this.state = K.apply(this.state, m); this.paint(); setTimeout(done, this.isFlat ? Math.min(ms, 220) : 0); return; }
    var mv = this.cubies.filter(function (c) { return pt.layers.indexOf(c.p[pt.ax]) >= 0; });
    mv.forEach(function (c) { c.el.style.transition = 'transform ' + ms + 'ms cubic-bezier(.4,.1,.3,1)'; });
    void this.cubeEl.offsetWidth;
    mv.forEach(function (c) { c.el.style.transform = cssRot(pt.ax, pt.deg) + c.base; });
    var fin = false;
    function end() {
      if (fin) return; fin = true;
      self.state = K.apply(self.state, m); self.paint();
      mv.forEach(function (c) { c.el.style.transition = 'none'; c.el.style.transform = c.base; });
      void self.cubeEl.offsetWidth;
      done();
    }
    setTimeout(end, ms + 40);
  };
  P.play = function (moves, done) {
    var self = this;
    K.parse(moves).forEach(function (m) { self.q.push(m); });
    if (done) this.q.push(done);
    this.pump();
  };
  P.pump = function () {
    if (this.busy) return;
    var self = this, m = this.q.shift();
    if (m === undefined) return;
    if (typeof m === 'function') { m(); this.pump(); return; }
    this.busy = true;
    this.turn(m, function () { self.busy = false; if (self.onMove) self.onMove(m); self.pump(); });
  };
  P.idle = function () { return !this.busy && !this.q.length; };
  P.stop = function () { this.q = []; };
  // Gợi ý: lắc nhẹ lớp sắp quay theo đúng chiều
  P.wiggle = function (m) {
    if (this.isFlat || !this.idle()) return;
    var pt = parts(m), deg = pt.deg > 0 ? 22 : -22;
    var mv = this.cubies.filter(function (c) { return pt.layers.indexOf(c.p[pt.ax]) >= 0; });
    mv.forEach(function (c) { c.el.style.transition = 'transform 220ms ease-out'; c.el.style.transform = cssRot(pt.ax, deg) + c.base; });
    setTimeout(function () { mv.forEach(function (c) { c.el.style.transform = c.base; }); }, 260);
    setTimeout(function () { mv.forEach(function (c) { c.el.style.transition = ''; }); }, 520);
  };
  root.Khoi3D = Khoi3D;
  root.KHOI_COL = COL;
})(this);
