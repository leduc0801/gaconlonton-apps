// Bấm thử như người dùng thật (chỉ dùng click trên giao diện), cả tiếng Việt và tiếng Anh. Bắt mọi lỗi trong nút bấm.
const fs = require("fs"), path = require("path"), J = require(process.env.JSDOM || "jsdom");
const W = path.join(__dirname, "../VuTru/www");
const html0 = fs.readFileSync(path.join(W, "index.html"), "utf8");
let bad = 0; const fail = m => { bad++; console.log("LỖI:", m); };
function boot(lang, store) {
  const pre = `<script>Object.defineProperty(navigator,"languages",{value:["${lang}"]});Object.defineProperty(navigator,"language",{value:"${lang}"});window.scrollTo=()=>{};${store ? `localStorage.setItem("vutru-moingay",${JSON.stringify(store)});` : ""}</script>`;
  const html = html0.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${fs.readFileSync(path.join(W, f), "utf8")}</script>`).replace("<body>", "<body>" + pre);
  const vc = new J.VirtualConsole(); vc.on("jsdomError", e => fail(lang + " " + (e.detail?.stack || e.message).split("\n").slice(0, 3).join(" | ")));
  return new J.JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://vutru.local/index.html", virtualConsole: vc }).window;
}
for (const lang of ["vi-VN", "en-US"]) {
  const w = boot(lang), d = w.document, $ = q => d.querySelector(q);
  const click = (q, why) => { const e = typeof q === "string" ? $(q) : q; if (!e) return fail(`${lang} không thấy nút ${q} (${why})`); e.click(); };
  const screen = () => d.getElementById("app").className;
  const expect = (cls, why) => { if (screen() !== cls) fail(`${lang} ${why}: đang ở "${screen()}", cần "${cls}"`); };
  const tab = n => click(`#bar button:nth-child(${n})`, "tab " + n);
  // 1. Nút chính trang Hôm nay → đọc bài → đố 5 câu → kết quả
  expect("home", "mở app");
  click(".say", "chuyện lạ"); click(".tap", "linh vật");
  click(".go", "bắt đầu bài hôm nay"); expect("read", "bấm Bắt đầu bài hôm nay");
  click(".x", "đóng bài"); expect("home", "đóng bài");
  click(".card", "thẻ bài hôm nay"); expect("read", "bấm thẻ bài hôm nay");
  click(".cta", "tiếp"); click(".back", "trước"); for (let k = 0; k < 4; k++) click(".cta", "tiếp " + k);
  expect("run", "hết bài chuyển sang đố");
  for (let k = 0; k < 2; k++) { click("#opts button", "đáp án " + k); click("#aft .cta", "câu tiếp " + k); }
  click(".x", "thoát giữa chừng"); expect("home", "thoát giữa chừng");
  if (!/3/.test($(".go").textContent)) fail(lang + " nút không báo đố tiếp câu 3: " + $(".go").textContent);
  click(".go", "đố tiếp"); expect("run", "đố tiếp");
  if (!/3\/5/.test($(".top p").textContent)) fail(lang + " không tiếp tục đúng câu 3: " + $(".top p").textContent);
  for (let k = 0; k < 3; k++) { click("#opts button:nth-child(" + (k + 1) + ")", "đáp án"); if ($("#opts .ok") == null) fail(lang + " không hiện đáp án đúng"); click("#aft .cta", "tiếp"); }
  expect("end", "xem kết quả");
  click(".cta", "rủ bạn"); click(".link", "về trang chính"); expect("home", "về trang chính");
  click(".go", "đọc lại"); expect("read", "đọc lại bài hôm nay");
  for (let k = 0; k < 4; k++) click(".cta", "tiếp"); expect("home", "đọc lại xong về trang chính");
  // 2. Tab Bài học
  tab(2); expect("learn", "tab bài học");
  click(".grid .card", "bài trong thư viện"); expect("read", "mở bài thư viện");
  for (let k = 0; k < 4; k++) click(".cta", "tiếp");
  click("#opts button", "câu đố cuối bài"); click("#aft .cta", "xem bầu trời"); expect("learn", "xem bầu trời");
  click(".learn .wide", "bài hôm nay trong thư viện"); expect("read", "mở bài hôm nay từ thư viện");
  click(".x", "đóng"); 
  // 3. Tab Cài đặt
  tab(3); expect("more", "tab cài đặt");
  click(".sw", "bật nhắc"); click(".chips button:nth-child(3)", "giờ nhắc"); w.nhacKetQua(false);
  if (!$(".note").textContent) fail(lang + " không báo khi iPhone chặn thông báo");
  click(".th button:nth-child(2)", "giao diện B"); click(".ic button:nth-child(3)", "icon C"); click(".th button:nth-child(1)", "giao diện A");
  tab(1); expect("home", "tab hôm nay");
  // Không còn chữ của ngôn ngữ kia
  const all = [];
  for (const f of [() => tab(1), () => tab(2), () => tab(3)]) { f(); all.push(d.getElementById("app").textContent + $("#bar").textContent); }
  const txt = all.join(" ");
  if (lang === "en-US" && /[ạảấầẩẫậắằẳẵặẹẻẽếềểễệịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđ]/i.test(txt)) fail("tiếng Anh còn chữ Việt: " + txt.match(/.{0,30}[ạảấầẩẫậắằẳẵặẹẻẽếềểễệịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđ].{0,30}/i)[0]);
  // 4. Mở lại app giữ tiến độ
  const saved = w.localStorage.getItem("vutru-moingay"); const w2 = boot(lang, saved);
  if (!/(mai|tomorrow)/i.test(w2.document.querySelector("h1").textContent)) fail(lang + " mở lại không giữ điểm hôm nay");
  console.log(lang, "bấm thử xong");
}
process.exit(bad ? 1 : 0);
