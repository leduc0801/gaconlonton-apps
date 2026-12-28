// Bấm thử toàn bộ app trong jsdom (vi + en): mọi màn hình, mọi bước luyện tập bằng nút Làm giúp đến khi thắng.
const { JSDOM } = require(process.env.JSDOM || 'jsdom');
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '../GiaiDo/www');
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function run(lang) {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').replace(/<script src="([^"]+)"><\/script>/g, (_, f) => '<script>' + fs.readFileSync(path.join(dir, f), 'utf8') + '</script>');
  const errs = [];
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'file:///x/index.html',
    beforeParse(w) { Object.defineProperty(w.navigator, 'language', { value: lang }); Object.defineProperty(w.navigator, 'languages', { value: [lang] }); w.confirm = () => true; w.scrollTo = () => {}; w.onerror = (m) => errs.push(m); } });
  const w = dom.window, d = w.document;
  w.addEventListener('error', e => errs.push(e.message));
  const vc = w.console; vc.error = (...a) => errs.push(a.join(' '));
  w.P.speed = 0.05;
  const txt = () => d.getElementById('app').textContent;
  if (!/Khối|Cube/.test(txt())) throw new Error('home missing');
  const click = sel => { const e = d.querySelector(sel); if (!e) throw new Error('no ' + sel + ' in ' + txt().slice(0, 120)); e.click(); };
  async function solveWithHelp(limit, wait) {
    for (let k = 0; k < limit; k++) {
      if (d.querySelector('.win')) return k;
      const api = d.getElementById('pr').__api;
      for (let z = 0; api && !api.cube.idle() && z < 200; z++) await sleep(5);
      click('#help'); await sleep(wait || 15);
    }
    throw new Error('not won: ' + d.getElementById('prog')?.textContent + ' | ' + d.getElementById('hint')?.textContent);
  }
  // các trò và bài học
  for (const p of w.PUZZLES) {
    w.puzzle(p.id); for (const [i, s] of p.steps.entries()) {
      for (let c = 0; c < s.cards.length; c++) { w.lesson(p.id, i, c); const pl = d.querySelector('#pl'); if (pl) { pl.click(); await sleep(60); } }
      w.practice(p.id, i);
      if (p.id === 'khoi3') { click('#hintb'); click('#v2d'); click('#v2d'); }
      else click('#hintb');
      const n = await solveWithHelp(p.id === 'khoi3' ? 400 : 80);
      if (!/★/.test(d.querySelector('.win').textContent)) throw new Error('no stars');
      d.querySelector('.win #w-again').click(); d.querySelector('.win')?.remove();
      process.stdout.write(`${lang} ${p.id}/${s.id} ok (${n} lần Làm giúp)\n`);
    }
    for (const [k, x] of (p.extras || []).entries()) {
      w.extra(p.id, k);
      if (x.id === 'tudo') { click('#mix'); click('#hintb'); click('#help'); await sleep(80); click('#undo'); click('#fix'); process.stdout.write(`${lang} ${x.id} ok\n`); continue; }
      const n = await solveWithHelp(p.id === 'khoi3' ? 200 : 100);
      d.querySelector('.win')?.remove();
      process.stdout.write(`${lang} ${x.id} ok (${n})\n`);
    }
  }
  // bé bấm lung tung ở bước góc trắng: gợi ý vẫn phải chỉ được đường (hoặc bảo hoàn tác)
  w.practice('khoi3', 3);
  for (let k = 0; k < 6; k++) { d.querySelectorAll('.mb')[k % 4].click(); await sleep(20); }
  click('#hintb'); await sleep(20);
  if (!d.querySelector('.mb.go') && !/Hoàn tác|Undo/.test(d.getElementById('hint').textContent)) throw new Error('lost hint: ' + d.getElementById('hint').textContent);
  // bước 0: bấm đúng theo hướng dẫn, thử một nước sai rồi hoàn tác
  w.practice('khoi3', 0);
  click('#hintb'); const wrong = d.querySelector('.mb:not(.go)'); wrong.click(); await sleep(30);
  if (!/Hoàn tác|Undo/.test(d.getElementById('hint').textContent)) throw new Error('wrong move not caught');
  click('#undo'); await sleep(30);
  for (let k = 0; k < 8; k++) { click('#hintb'); const g = d.querySelector('.mb.go'); if (!g) throw new Error('no highlighted move at ' + k + ': ' + d.getElementById('hint').textContent); g.click(); await sleep(40); }
  await sleep(900); if (!d.querySelector('.win')) throw new Error('follow not won: ' + d.getElementById('prog').textContent + ' ' + d.getElementById('hint').textContent); d.querySelector('.win').remove();
  w.settings(); for (const b of d.querySelectorAll('.opt')) b.click && 0; d.querySelectorAll('.opt')[1].click(); w.settings(); d.querySelector('.tg').click(); w.settings(); d.querySelector('.warn').click();
  w.home();
  if (errs.length) throw new Error('JS errors: ' + errs.join(' | '));
  console.log(lang, 'tất cả OK, sao:', w.totalStars());
}
(async () => { if (process.env.ONLY) { await run(process.env.ONLY); return; } await run("vi-VN"); await run("en-US"); })().catch(e => { console.error('FAIL', e.message); process.exit(1); });
