const K = require('../GiaiDo/www/khoi.js');
const assert = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } };
let s = K.solved();
// sanity: mỗi nước lặp 4 lần về như cũ, sexy move 6 lần về như cũ
for (const m of Object.keys(K.BASE)) assert(K.same(K.run(s, [m, m, m, m]), s), 'order4 ' + m);
assert(K.same(K.run(s, Array(6).fill("R U R' U'").join(' ')), s), 'sexy6');
assert(!K.same(K.apply(s, 'R'), s), 'R moves');
// R: ô trước-phải đi lên trên (ô F ở cột phải lên mặt U)
const r = K.apply(s, 'R'); assert(r[K.at([1,1,1],[0,1,0])] === 'G', 'R sends front up');
const u = K.apply(s, 'U'); assert(u[K.at([-1,1,1],[0,0,1])] === 'O', 'U: front row moves left (right color comes to front)');
assert(K.same(K.run(s, "R U R' U'" + ' ' + K.inverse("R U R' U'").join(' ')), s), 'inverse');
// thuật toán quen thuộc phải giữ hai tầng dưới
for (const a of ['A', 'S', 'N']) assert(K.M.f2l(K.run(s, K.MAC[a].seq)), 'f2l kept by ' + a);
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const N = +process.argv[2] || 300; let maxLen = 0, tot = 0, t0 = Date.now(), maxT = 0;
for (let i = 0; i < N; i++) {
  const st = K.run(K.solved(), K.scramble(25, rnd));
  const t1 = Date.now();
  const sol = K.solve(st);
  maxT = Math.max(maxT, Date.now() - t1);
  assert(sol, 'no solution #' + i);
  let x = st; sol.forEach(o => { x = K.run(x, K.seqOf(o.m)); });
  assert(K.isSolved(x), 'not solved #' + i);
  const len = sol.reduce((a, o) => a + K.seqOf(o.m).length, 0); maxLen = Math.max(maxLen, len); tot += len;
}
console.log(`ok ${N} lần giải, trung bình ${(tot / N).toFixed(0)} nước, dài nhất ${maxLen}, ${((Date.now() - t0) / N).toFixed(0)} ms/lần, chậm nhất ${maxT} ms`);
