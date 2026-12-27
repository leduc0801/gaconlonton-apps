// Kiểm thử nhanh bằng jsdom: nội dung đủ và đúng dạng, các màn hình chạy không lỗi ở cả tiếng Việt và tiếng Anh.
const fs = require("fs"), path = require("path"), { JSDOM } = require(process.env.JSDOM || "jsdom");
const W = path.join(__dirname, "../VuTru/www");
const html0 = fs.readFileSync(path.join(W, "index.html"), "utf8");
const files = ["lang.js", "bai1.js", "bai2.js", "bai3.js", "hinh.js", "app.js"];
let bad = 0; const fail = m => { bad++; console.log("LỖI:", m); };
for (const lang of ["vi-VN", "en-US"]) {
  const pre = `<script>Object.defineProperty(navigator,"languages",{value:["${lang}"]});Object.defineProperty(navigator,"language",{value:"${lang}"});window.scrollTo=()=>{};window.__e=[];addEventListener("error",e=>__e.push(e.message))</script>`;
  const html = html0.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${fs.readFileSync(path.join(W, f), "utf8")}\n;window.__last=${JSON.stringify(f)}</script>`).replace("<body>", "<body>" + pre);
  const vc = new (require(process.env.JSDOM || "jsdom").VirtualConsole)(); vc.on("jsdomError", e => fail(lang + " " + (e.detail?.stack || e.message)));
  const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "file:///index.html", virtualConsole: vc });
  const w = dom.window; const errs = w.__e || [];
  const E = s => { const sc = w.document.createElement("script"); sc.textContent = "window.__r=(function(){return eval(" + JSON.stringify(s) + ")})()"; w.document.body.append(sc); return w.__r; };
  if (lang === "vi-VN") {
    const B = E("BAI"), ids = new Set();
    if (B.length < 40) fail("ít bài: " + B.length);
    for (const b of B) {
      if (ids.has(b.id)) fail("trùng id " + b.id); ids.add(b.id);
      if (!E("NHOM")[b.g]) fail("nhóm lạ " + b.id);
      if (!E("HINH")[b.hinh]) fail("thiếu hình " + b.hinh);
      for (const l of ["vi", "en"]) {
        const [t, the, hoi] = b[l];
        if (!t || the.length !== 4 || the.some(x => x.length !== 2 || !x[0] || !x[1])) fail(`${b.id} ${l} thẻ`);
        if (hoi.length !== 2 || hoi.some(q => q.length !== 5 || new Set(q.slice(1, 4)).size !== 3 || q.some(s => !s))) fail(`${b.id} ${l} câu đố`);
      }
    }
    const la = E("LA"); if (la.vi.length !== la.en.length) fail("chuyện lạ lệch số câu");
    console.log("Nội dung:", B.length, "bài,", B.length * 2, "câu đố,", la.vi.length, "chuyện lạ");
  }
  E(`home(); learn(); read(BAIS[0],"lib"); for(let k=0;k<4;k++) document.querySelector(".cta").click();
     document.querySelector("#opts button").click(); learn();
     read(lessonOf(key(new Date())),"day"); for(let k=0;k<3;k++) document.querySelector(".cta").click(); document.querySelector(".cta").click();
     for(let k=0;k<5;k++){ answer(k%2?set[i].dap_an:(set[i].dap_an+1)%3); if(i+1<5){i++;ask()} } end(); home(); more();
     document.querySelector(".sw").click(); document.querySelector(".chips button").click(); document.querySelector(".th button:nth-child(3)").click(); document.querySelector(".ic button:nth-child(2)").click(); more();
     for (let d=0; d<45; d++) { const k = plus(key(new Date()), d); const s = pick(k); if (s.length!==5 || new Set(s.map(q=>q.id)).size!==5 || s.some(q=>q.lua_chon[q.dap_an]!==q.dung)) throw new Error("bộ câu sai "+k); }`);
  if (!E("app.innerHTML").length) fail("trống");
  const txt = E("document.body.textContent");
  if (lang === "en-US" && /Bài học|Cài đặt|Hôm nay/.test(E("document.querySelector('#bar').textContent"))) fail("tab còn tiếng Việt khi máy tiếng Anh");
  const P = E("P"); if (P.read.length < 2 || P.scores[E("key(new Date())")] === undefined || !P.nhac.on) fail(lang + " tiến độ không lưu: " + JSON.stringify(P));
  errs.forEach(e => fail(lang + " " + e));
  console.log(lang, "ok:", E("BAIS.length"), "bài, bài hôm nay:", E("lessonOf(key(new Date())).ten"));
}
process.exit(bad ? 1 : 0);
