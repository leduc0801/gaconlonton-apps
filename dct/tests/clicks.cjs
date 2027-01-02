// Bấm thử như người dùng thật (chỉ dùng click trên giao diện), cả tiếng Việt và tiếng Anh. Bắt mọi lỗi trong nút bấm.
const fs = require("fs"), path = require("path"), J = require(process.env.JSDOM || "jsdom");
const W = path.join(__dirname, "../DiaChinh/www");
const html0 = fs.readFileSync(path.join(W, "index.html"), "utf8");
let bad = 0; const fail = m => { bad++; console.log("LỖI:", m); };
function boot(lang, store) {
  const pre = `<script>Object.defineProperty(navigator,"languages",{value:["${lang}"]});Object.defineProperty(navigator,"language",{value:"${lang}"});window.scrollTo=()=>{};${store ? `localStorage.setItem("diachinhtri",${JSON.stringify(store)});` : ""}</script>`;
  const html = html0.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>${fs.readFileSync(path.join(W, f), "utf8")}</script>`).replace("<body>", "<body>" + pre);
  const vc = new J.VirtualConsole(); vc.on("jsdomError", e => fail(lang + " " + (e.detail?.stack || e.message).split("\n").slice(0, 3).join(" | ")));
  return new J.JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://dct.local/index.html", virtualConsole: vc }).window;
}
// Kiểm tra nội dung
{
  const w = boot("vi-VN"), B = w.BAI;
  if (B.length !== 40) fail("cần 40 bài, có " + B.length);
  for (const b of B) for (const L of ["vi", "en"]) {
    const [t, th, h] = b[L];
    if (!t || th.length !== 4 || h.length !== 2) fail(`bài ${b.id} ${L} sai cấu trúc`);
    h.forEach(q => { if (q.length !== 5 || new Set([q[1], q[2], q[3]]).size !== 3) fail(`câu hỏi ${b.id} ${L} sai`); });
    if (L === "en" && /[ạảấầẩẫậắằẳẵặẹẻẽếềểễệịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđ]/i.test(JSON.stringify(b.en))) fail(`bài ${b.id} bản tiếng Anh còn chữ Việt`);
  }
  // Tránh các chủ đề không phù hợp cho app học trung lập
  const banned = /(biển đông(?! dân)|south china sea|hoàng sa|trường sa|paracel|spratly|đài loan|taiwan|crimea|gaza|houthi)/i;
  const all = JSON.stringify([w.BAI, w.SO, w.LA]);
  if (banned.test(all)) fail("nội dung có chủ đề cần tránh: " + all.match(banned)[0]);
  const H = w.eval("HINH"); if (!H || B.some(b => !H[b.hinh])) fail("thiếu hình minh họa cho một bài");
}
for (const lang of ["vi-VN", "en-US"]) {
  const w = boot(lang), d = w.document, $ = q => d.querySelector(q);
  const click = (q, why) => { const e = typeof q === "string" ? $(q) : q; if (!e) return fail(`${lang} không thấy nút ${q} (${why})`); e.click(); };
  const screen = () => d.getElementById("app").className;
  const expect = (cls, why) => { if (screen() !== cls) fail(`${lang} ${why}: đang ở "${screen()}", cần "${cls}"`); };
  const tab = n => click(`#bar button:nth-child(${n})`, "tab " + n);
  // 1. Hôm nay → đọc bài → đố 5 câu → kết quả
  expect("home", "mở app");
  click(".fact", "chuyện lạ");
  click(".go", "bắt đầu bài hôm nay"); expect("read", "bấm Bắt đầu bài hôm nay");
  click(".x", "đóng bài"); expect("home", "đóng bài");
  click(".cont", "thẻ bài hôm nay"); expect("read", "bấm thẻ bài hôm nay");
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
  // 2. Hành trình
  tab(2); expect("journeys", "tab hành trình");
  if (d.querySelectorAll(".trk").length !== 5) fail(lang + " cần 5 hành trình");
  click(".trk:nth-of-type(3)", "hành trình tài nguyên"); expect("track", "mở hành trình");
  if (d.querySelectorAll(".les").length !== 8) fail(lang + " hành trình cần 8 bài");
  click(".les:nth-of-type(2)", "mở bài"); expect("read", "mở bài trong hành trình");
  for (let k = 0; k < 4; k++) click(".cta", "tiếp");
  click("#opts button", "câu đố cuối bài"); click("#aft .cta", "về hành trình"); expect("track", "về hành trình");
  click(".back-row", "quay lại"); expect("journeys", "quay lại danh sách hành trình");
  // 3. Sổ tay + xếp dòng thời gian
  tab(3); expect("handbook", "tab sổ tay");
  for (let k = 1; k <= 4; k++) { click(`.tabs button:nth-child(${k})`, "mục sổ tay " + k); if (d.querySelector("#app").textContent.length < 300) fail(lang + " mục sổ tay trống " + k); }
  click(".game", "xếp dòng thời gian"); expect("run", "mở trò xếp");
  // chọn sai một lần rồi xếp đúng bằng cách đọc năm trong dữ liệu
  const btns = [...d.querySelectorAll(".ord button")];
  const yearOf = b => w.SO.moc.find(m => m[lang === "en-US" ? 2 : 1] === b.querySelector("span").firstChild.textContent)[0];
  const sorted = btns.slice().sort((a, b) => yearOf(a) - yearOf(b));
  click(sorted[3], "chọn sai"); if (!$(".hint").textContent) fail(lang + " không báo chọn sai");
  sorted.forEach((b, k) => click(b, "xếp " + k));
  if (d.querySelectorAll(".ord .ok").length !== 4) fail(lang + " xếp đúng nhưng không đủ 4");
  click("#aft .cta", "lượt mới"); expect("run", "lượt mới");
  const b2 = [...d.querySelectorAll(".ord button")].sort((a, b) => yearOf(a) - yearOf(b)); b2.forEach(b => click(b, "xếp đúng"));
  click("#aft .link", "về sổ tay"); expect("handbook", "về sổ tay");
  if (!/1/.test($(".game small").textContent)) fail(lang + " không đếm lượt xếp đúng");
  // 4. Cài đặt
  tab(4); expect("more", "tab cài đặt");
  click(".sw", "bật nhắc"); click(".chips button:nth-child(3)", "giờ nhắc"); w.nhacKetQua(false);
  if (!$(".note").textContent) fail(lang + " không báo khi iPhone chặn thông báo");
  click(".th button:nth-child(2)", "giao diện B"); click(".ic button:nth-child(3)", "icon thứ 3"); click(".th button:nth-child(1)", "giao diện A");
  if (d.querySelectorAll(".ic button").length !== 5) fail(lang + " cần 5 icon để chọn");
  let opened = ""; w.gaconDev = (k, en) => { opened = en ? "en" : "vi"; };
  click(".devlink", "trang nhà phát triển"); if (opened !== (lang === "en-US" ? "en" : "vi")) fail(lang + " không mở trang nhà phát triển");
  // Không còn chữ của ngôn ngữ kia
  const all = [];
  for (const f of [() => tab(1), () => tab(2), () => tab(3), () => tab(4)]) { f(); all.push(d.getElementById("app").textContent + $("#bar").textContent); }
  for (let k = 1; k <= 4; k++) { tab(3); click(`.tabs button:nth-child(${k})`, "sổ tay"); all.push(d.getElementById("app").textContent); }
  const txt = all.join(" ");
  if (lang === "en-US" && /[ạảấầẩẫậắằẳẵặẹẻẽếềểễệịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđ]/i.test(txt)) fail("tiếng Anh còn chữ Việt: " + txt.match(/.{0,30}[ạảấầẩẫậắằẳẵặẹẻẽếềểễệịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹđ].{0,30}/i)[0]);
  // 5. Mở lại app giữ tiến độ
  const saved = w.localStorage.getItem("diachinhtri"); const w2 = boot(lang, saved);
  if (!/(mai|tomorrow)/i.test(w2.document.querySelector(".sub").textContent)) fail(lang + " mở lại không giữ điểm hôm nay");
  console.log(lang, "bấm thử xong");
}
process.exit(bad ? 1 : 0);
