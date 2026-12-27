"use strict";
// Phân tích Ngân hàng Bán lẻ (Retail Data): học phân tích dữ liệu ngân hàng bán lẻ theo khoá.
// Học bao nhiêu tuỳ ý. Khoá mở theo thứ tự (xong 5 bài + qua kiểm tra khoá) hoặc thi vượt 5 câu.
// Tiến độ chỉ lưu trên máy, app không gửi gì ra mạng.
const KEY = "hocdl-tiendo", PASS = 4, NTEST = 5, NON = 5;
const KH = window.NOIDUNG.slice().sort((a, b) => a.so - b.so);
const $ = q => document.querySelector(q), $$ = q => document.querySelectorAll(q), app = $("#app");
const native = name => window.webkit?.messageHandlers?.[name];
const haptic = t => native("haptic")?.postMessage(t);
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
const SKY = ["tim", "hong", "xanh", "cam", "bien", "la"];
const skyOf = k => SKY[(k.so - 1) % SKY.length];

// Mọi câu hỏi có mã riêng: mã bài + số thứ tự
KH.forEach(k => k.bai.forEach(b => { b.khoa = k; b.cau.forEach((c, n) => { c.id = b.id + "-" + n; c.bai = b; }); }));
const ALLQ = KH.flatMap(k => k.bai.flatMap(b => b.cau));
const qById = id => ALLQ.find(c => c.id === id);

// ---- Ngày ----
const key = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
const before = k => { const [y, m, d] = k.split("-").map(Number); return key(new Date(y, m - 1, d - 1)); };
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; };
const shuffle = (a, seed) => a.map((x, n) => ({ x, h: hash(seed + "|" + n) })).sort((p, q) => p.h - q.h).map(p => p.x);

// ---- Lưu trên máy ----
// xong: bài đã học {mã bài: số câu đúng}; kt: khoá đã qua kiểm tra; vuot: khoá mở bằng thi vượt;
// sai: câu đang sai {mã câu: số lần}; dung/tong: thống kê; ngay: chuỗi ngày học
let P = { xong: {}, kt: {}, vuot: {}, sai: {}, dung: 0, tong: 0, streak: 0, last: "", onNgay: "", onLan: 0 };
try { P = { ...P, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch (e) {}
function save() { const s = JSON.stringify(P); try { localStorage.setItem(KEY, s); } catch (e) {} native("store")?.postMessage(s); }
function hocHomNay() {
  const t = key(new Date());
  if (P.last === t) return;
  P.streak = P.last === before(t) ? P.streak + 1 : 1; P.last = t;
}
const chuoi = () => { const t = key(new Date()); return P.last === t || P.last === before(t) ? P.streak : 0; };

// ---- Trạng thái khoá, bài ----
const soXong = k => k.bai.filter(b => P.xong[b.id] !== undefined).length;
const khoaXong = k => soXong(k) === k.bai.length && !!P.kt[k.id];
const khoaMo = k => k.so === 1 || !!P.vuot[k.id] || khoaXong(KH[k.so - 2]) || soXong(k) > 0;
const baiMo = b => { const i = b.khoa.bai.indexOf(b); return khoaMo(b.khoa) && (i === 0 || P.xong[b.khoa.bai[i - 1].id] !== undefined); };
const soSao = () => Object.keys(P.xong).length;
// Bài học tiếp: bài đầu tiên chưa học trong khoá đang mở thấp nhất
function tiep() {
  for (const k of KH) { if (!khoaMo(k)) continue; for (const b of k.bai) if (P.xong[b.id] === undefined && baiMo(b)) return { b }; if (soXong(k) === 5 && !P.kt[k.id]) return { k }; }
  return null;
}

// ---- Khung màn hình ----
let tab = "hoc";
const TABS = { hoc: [LX("Học","Learn"), () => home()], on: [LX("Ôn tập","Review"), () => review()], sao: [LX("Sao của tôi","My stars"), () => me()] };
function paint(cls, html, sky = "dem", bar = false) {
  document.body.className = "sky-" + sky + (bar ? " bar" : "");
  app.className = cls; app.innerHTML = html; $("#bar").hidden = !bar; scrollTo(0, 0);
  $$("#bar button").forEach(b => b.setAttribute("aria-current", b.dataset.t === tab ? "page" : "false"));
}
$("#bar").innerHTML = Object.keys(TABS).map(t => `<button data-t="${t}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t]}</svg>${TABS[t][0]}</button>`).join("");
$$("#bar button").forEach(b => b.onclick = () => { tab = b.dataset.t; TABS[tab][1](); });
$("#sky").innerHTML = [...Array(28)].map((_, n) => { const h = hash("sao" + n), z = 2 + h % 3; return `<i style="left:${h % 97}%;top:${(h >>> 8) % 70}%;width:${z}px;height:${z}px;animation-delay:-${(h >>> 16) % 50 / 10}s"></i>`; }).join("");
const bar5 = n => `<div class="bar5">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</div>`;
function overlay(html) {
  const d = document.createElement("div"); d.className = "dim"; d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  d.onclick = e => { if (e.target === d) d.remove(); };
  document.body.append(d); return d;
}

// ---- Trang Học ----
function home() {
  tab = "hoc";
  const nx = tiep(), s = chuoi(), n = soSao(), kx = KH.filter(khoaXong).length;
  const hi = n === 0 ? [LX("Chào bạn!","Hello!"), LX("Mỗi bài khoảng 5 phút. Học bao nhiêu tuỳ bạn.","Each lesson takes about 5 minutes. Learn as much as you like.")] : [s > 1 ? LX(`Chuỗi ${s} ngày`,`${s}-day streak`) : LX("Học tiếp nhé!","Keep going!"), LX(`Bạn đã thắp ${n}/60 ngôi sao.`,`You have lit ${n}/60 stars.`)];
  const cont = !nx ? LX(`<div class="cont"><div><small>Hoàn thành</small><b>Bạn đã học hết 12 khoá</b></div></div>`,`<div class="cont"><div><small>Complete</small><b>You have finished all 12 courses</b></div></div>`)
    : nx.b ? LX(`<button class="cont" id="cont"><div><small>${n ? "Học tiếp" : "Bắt đầu"} · Khoá ${nx.b.khoa.so} · Bài ${nx.b.so}</small><b>${esc(nx.b.ten)}</b></div><span class="go" aria-hidden="true">›</span></button>`,`<button class="cont" id="cont"><div><small>${n ? "Continue" : "Start"} · Course ${nx.b.khoa.so} · Lesson ${nx.b.so}</small><b>${esc(nx.b.ten)}</b></div><span class="go" aria-hidden="true">›</span></button>`)
      : LX(`<button class="cont" id="cont"><div><small>Khoá ${nx.k.so} · Kiểm tra khoá</small><b>Qua 5 câu để mở khoá tiếp theo</b></div><span class="go" aria-hidden="true">›</span></button>`,`<button class="cont" id="cont"><div><small>Course ${nx.k.so} · Course test</small><b>Pass 5 questions to unlock the next course</b></div><span class="go" aria-hidden="true">›</span></button>`);
  const dung = P.tong ? Math.round(P.dung / P.tong * 100) + "%" : "–";
  paint("home", LX(`<div class="hi">${moon(n ? "vui" : "cuoi")}<div><h1>${hi[0]}</h1><p class="sub">${hi[1]}</p></div></div>
${cont}
<div class="strip"><span><b>${kx}</b>khoá xong</span><span><b>${n}</b>bài đã học</span><span><b>${dung}</b>trả lời đúng</span></div>
<div class="list"><h3>12 khoá học</h3>${KH.map(rowKhoa).join("")}</div>`,`<div class="hi">${moon(n ? "vui" : "cuoi")}<div><h1>${hi[0]}</h1><p class="sub">${hi[1]}</p></div></div>
${cont}
<div class="strip"><span><b>${kx}</b>courses done</span><span><b>${n}</b>lessons learned</span><span><b>${dung}</b>answered right</span></div>
<div class="list"><h3>12 courses</h3>${KH.map(rowKhoa).join("")}</div>`), "dem", true);
  if (nx) $("#cont").onclick = () => nx.b ? lesson(nx.b) : test(nx.k, "kt");
  $$(".k").forEach(e => e.onclick = () => openKhoa(KH[+e.dataset.k]));
}
function rowKhoa(k, i) {
  const mo = khoaMo(k), x = soXong(k), xong = khoaXong(k), now = mo && !xong && (x > 0 || tiep()?.b?.khoa === k || tiep()?.k === k);
  const st = xong ? "done" : !mo ? "lock" : now ? "now" : "";
  return LX(`<button class="k ${st}" data-k="${i}"><span class="n">${!mo ? LOCK : xong ? "✓" : k.so}</span><span class="t">${esc(k.ten)}<small>${!mo ? "Học xong khoá trước hoặc thi vượt" : x === 5 && !xong ? "Còn bài kiểm tra khoá" : `${x}/5 bài`}</small>${mo ? bar5(x) : ""}</span><span class="r">${xong ? "★ 5" : now ? "Đang học" : ""}</span></button>`,`<button class="k ${st}" data-k="${i}"><span class="n">${!mo ? LOCK : xong ? "✓" : k.so}</span><span class="t">${esc(k.ten)}<small>${!mo ? "Finish the previous course or take the skip test" : x === 5 && !xong ? "Course test left" : `${x}/5 lessons`}</small>${mo ? bar5(x) : ""}</span><span class="r">${xong ? "★ 5" : now ? "In progress" : ""}</span></button>`);
}
function openKhoa(k) { if (!khoaMo(k)) return unlockSheet(k); khoa(k); }
function unlockSheet(k) {
  const prev = KH.slice(0, k.so - 1).filter(x => !khoaXong(x)), left = prev.reduce((s, x) => s + 5 - soXong(x) + (P.kt[x.id] ? 0 : 1), 0);
  const d = overlay(LX(`<svg viewBox="-40 -40 80 80" width="56" height="56" aria-hidden="true"><defs>${GOLD}</defs><rect x="-22" y="-6" width="44" height="34" rx="8" fill="url(#g)" stroke="#3a254f" stroke-width="4"/><path d="M-12-6v-8a12 12 0 0 1 24 0v8" fill="none" stroke="#3a254f" stroke-width="5"/><circle cy="10" r="5" fill="#3a254f"/></svg>
<h2>Mở khoá "${esc(k.ten)}"</h2><p>${esc(k.gioi_thieu)}</p>
<button class="choice" id="seq"><span class="ic">${LOCK}</span><span><b>Học tuần tự</b><small>Hoàn thành ${prev.length === 1 ? "khoá " + prev[0].so : prev.length + " khoá trước"} (còn ${left} bước)</small></span></button>
<button class="choice" id="skip"><span class="ic">★</span><span><b>Thi vượt ${NTEST} câu</b><small>Đúng từ ${PASS}/${NTEST} câu là mở ngay khoá này</small></span></button>
<button class="cta" id="go">Thi vượt ngay</button><button class="link" id="no">Để sau</button>`,`<svg viewBox="-40 -40 80 80" width="56" height="56" aria-hidden="true"><defs>${GOLD}</defs><rect x="-22" y="-6" width="44" height="34" rx="8" fill="url(#g)" stroke="#3a254f" stroke-width="4"/><path d="M-12-6v-8a12 12 0 0 1 24 0v8" fill="none" stroke="#3a254f" stroke-width="5"/><circle cy="10" r="5" fill="#3a254f"/></svg>
<h2>Unlock "${esc(k.ten)}"</h2><p>${esc(k.gioi_thieu)}</p>
<button class="choice" id="seq"><span class="ic">${LOCK}</span><span><b>Learn in order</b><small>Finish ${prev.length === 1 ? "course " + prev[0].so : prev.length + " earlier courses"} (${left} steps left)</small></span></button>
<button class="choice" id="skip"><span class="ic">★</span><span><b>Skip test, ${NTEST} questions</b><small>Get ${PASS}/${NTEST} right to unlock this course now</small></span></button>
<button class="cta" id="go">Take the skip test</button><button class="link" id="no">Later</button>`));
  const nx = tiep();
  d.querySelector("#seq").onclick = () => { d.remove(); if (nx) nx.b ? lesson(nx.b) : test(nx.k, "kt"); };
  d.querySelector("#skip").onclick = d.querySelector("#go").onclick = () => { d.remove(); test(k, "vuot"); };
  d.querySelector("#no").onclick = () => d.remove();
}

// ---- Trang một khoá ----
function khoa(k) {
  const x = soXong(k), all = x === 5;
  paint("khoa", LX(`<div class="top"><button class="x" aria-label="Quay lại">‹</button><p>Khoá ${k.so}/12</p></div>
<h1>${esc(k.ten)}</h1><p class="intro">${esc(k.gioi_thieu)}</p>
${k.bai.map((b, i) => { const d = P.xong[b.id] !== undefined, m = baiMo(b); return `<button class="k ${d ? "done" : m ? "now" : "lock"}" data-b="${i}"><span class="n">${d ? "✓" : m ? b.so : LOCK}</span><span class="t">${esc(b.ten)}<small>${d ? `Đã học · đúng ${P.xong[b.id]}/${b.cau.length}` : m ? "Khoảng 5 phút" : "Học xong bài trước để mở"}</small></span><span class="r">${d ? "★" : ""}</span></button>`; }).join("")}
<div class="test">${P.kt[k.id] ? `<p>Bạn đã qua kiểm tra khoá này.</p><button class="ghost" id="t">Làm lại kiểm tra</button>` : `<p>${all ? `Đúng từ ${PASS}/${NTEST} câu để hoàn thành khoá và mở khoá tiếp theo.` : `Học xong ${5 - x} bài nữa để làm kiểm tra khoá.`}</p><button class="cta" id="t" ${all ? "" : "disabled"}>Kiểm tra khoá</button>`}</div>`,`<div class="top"><button class="x" aria-label="Back">‹</button><p>Course ${k.so}/12</p></div>
<h1>${esc(k.ten)}</h1><p class="intro">${esc(k.gioi_thieu)}</p>
${k.bai.map((b, i) => { const d = P.xong[b.id] !== undefined, m = baiMo(b); return `<button class="k ${d ? "done" : m ? "now" : "lock"}" data-b="${i}"><span class="n">${d ? "✓" : m ? b.so : LOCK}</span><span class="t">${esc(b.ten)}<small>${d ? `Done · ${P.xong[b.id]}/${b.cau.length} right` : m ? "About 5 minutes" : "Finish the previous lesson to unlock"}</small></span><span class="r">${d ? "★" : ""}</span></button>`; }).join("")}
<div class="test">${P.kt[k.id] ? `<p>You have passed this course test.</p><button class="ghost" id="t">Retake the test</button>` : `<p>${all ? `Get ${PASS}/${NTEST} right to complete the course and unlock the next one.` : `Finish ${5 - x} more lessons to take the course test.`}</p><button class="cta" id="t" ${all ? "" : "disabled"}>Course test</button>`}</div>`), skyOf(k));
  $(".x").onclick = home;
  $("#t").onclick = () => test(k, "kt");
  $$(".k").forEach(e => e.onclick = () => { const b = k.bai[+e.dataset.b]; if (baiMo(b)) lesson(b); });
}

// ---- Bài học: thẻ → ví dụ → 4 câu đố ----
const SQLKW = /\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|HAVING|JOIN|LEFT JOIN|INNER JOIN|ON|AS|CASE|WHEN|THEN|ELSE|END|AND|OR|NOT|IN|IS|NULL|WITH|OVER|PARTITION BY|COUNT|SUM|AVG|MIN|MAX|DISTINCT|LIMIT|BETWEEN|LIKE|COALESCE|ROW_NUMBER|RANK|LAG|LEAD|UNION|ALL)\b/g;
const sqlHtml = s => esc(s).replace(SQLKW, '<span class="kw">$1</span>');
function lesson(b) {
  const pages = b.the.map(([a, t]) => ({ a, t }));
  pages.push({ a: LX("Ví dụ","Example"), t: b.vi_du, sql: b.sql, vd: true });
  const n = pages.length + 1; let at = 0;
  const show = () => {
    if (at === n - 1) return quiz(b);
    const p = pages[at];
    paint("read", LX(`<div class="bars" role="img" aria-label="Trang ${at + 1} trên ${n}">${[...Array(n)].map((_, j) => `<i class="${j <= at ? "on" : ""}"></i>`).join("")}</div>
<div class="top"><button class="x" aria-label="Đóng">×</button><p>Bài ${b.so} · ${esc(b.ten)}</p></div>
${at === 0 ? `<p class="kicker">Mục tiêu: ${esc(b.muc_tieu)}</p>` : ""}
<h2 class="key">${esc(p.a)}</h2><p class="txt">${esc(p.t)}</p>${p.sql ? `<pre>${sqlHtml(p.sql)}</pre>` : ""}
${at === 0 ? `<div class="pic">${moon("cuoi")}</div>` : ""}
<div class="grow"></div><div class="nav"><button class="back" ${at ? "" : "disabled"}>Trước</button><button class="cta">${at === n - 2 ? "Làm câu đố" : "Tiếp"}</button></div>`,`<div class="bars" role="img" aria-label="Page ${at + 1} of ${n}">${[...Array(n)].map((_, j) => `<i class="${j <= at ? "on" : ""}"></i>`).join("")}</div>
<div class="top"><button class="x" aria-label="Close">×</button><p>Lesson ${b.so} · ${esc(b.ten)}</p></div>
${at === 0 ? `<p class="kicker">Goal: ${esc(b.muc_tieu)}</p>` : ""}
<h2 class="key">${esc(p.a)}</h2><p class="txt">${esc(p.t)}</p>${p.sql ? `<pre>${sqlHtml(p.sql)}</pre>` : ""}
${at === 0 ? `<div class="pic">${moon("cuoi")}</div>` : ""}
<div class="grow"></div><div class="nav"><button class="back" ${at ? "" : "disabled"}>Back</button><button class="cta">${at === n - 2 ? "Take the quiz" : "Next"}</button></div>`), skyOf(b.khoa));
    $(".x").onclick = () => khoa(b.khoa);
    $(".back").onclick = () => { at--; show(); };
    $(".cta").onclick = () => { at++; show(); };
  };
  show();
}
// Một lượt hỏi: danh sách câu, chạy lần lượt, gọi done(sốĐúng) ở cuối
function run(qs, title, sky, onExit, done) {
  let i = 0, right = 0;
  const ask = () => {
    const c = qs[i], opts = shuffle(c.a.map((t, n) => ({ t, n })), c.id + (P.tong || 0));
    paint("run", LX(`<div class="top"><button class="x" aria-label="Thoát">×</button><p>Câu ${i + 1}/${qs.length} · ${esc(title(c))}</p><span>★ ${right}</span></div>
<p class="q"></p><div id="opts"></div><div id="aft"></div>`,`<div class="top"><button class="x" aria-label="Exit">×</button><p>Question ${i + 1}/${qs.length} · ${esc(title(c))}</p><span>★ ${right}</span></div>
<p class="q"></p><div id="opts"></div><div id="aft"></div>`), sky);
    $(".q").textContent = c.q; $(".x").onclick = onExit;
    opts.forEach(o => {
      const e = document.createElement("button"), s = document.createElement("span");
      s.textContent = o.t; e.append(s); e.dataset.n = o.n; $("#opts").append(e);
      e.onclick = () => {
        const ok = o.n === 0; haptic(ok ? "success" : "error");
        P.tong++; if (ok) { P.dung++; right++; delete P.sai[c.id]; } else P.sai[c.id] = (P.sai[c.id] || 0) + 1;
        hocHomNay(); save();
        $$("#opts button").forEach(x => { x.disabled = true; x.className = x.dataset.n === "0" ? "ok" : x === e ? "no" : "hide"; });
        $("#aft").innerHTML = LX(`<p class="why"><b>${ok ? "Chính xác. " : "Chưa đúng. "}</b>${esc(c.giai)}</p><div class="nav"><button class="cta">${i < qs.length - 1 ? "Câu tiếp" : "Xem kết quả"}</button></div>`,`<p class="why"><b>${ok ? "Correct. " : "Not quite. "}</b>${esc(c.giai)}</p><div class="nav"><button class="cta">${i < qs.length - 1 ? "Next question" : "See results"}</button></div>`);
        $("#aft .cta").onclick = () => { i++; i < qs.length ? ask() : done(right); };
        $("#aft").scrollIntoView({ behavior: "smooth", block: "end" });
      };
    });
  };
  ask();
}
function quiz(b) {
  run(b.cau, () => b.ten, skyOf(b.khoa), () => khoa(b.khoa), right => {
    const first = P.xong[b.id] === undefined;
    P.xong[b.id] = Math.max(right, P.xong[b.id] ?? 0); save();
    const nb = b.khoa.bai[b.khoa.bai.indexOf(b) + 1];
    paint("end", LX(`<p class="score">${right}/${b.cau.length}</p><h1>${first ? "Bạn vừa thắp một ngôi sao" : "Ôn lại xong"}</h1><p class="sub">${right === b.cau.length ? "Đúng hết, rất vững!" : "Câu sai sẽ quay lại ở phần Ôn tập."}</p>
${quaCard(b, first)}
<div class="grow"></div>${nb ? `<button class="cta" id="n">Bài tiếp: ${esc(nb.ten)}</button>` : soXong(b.khoa) === 5 && !P.kt[b.khoa.id] ? `<button class="cta" id="t">Làm kiểm tra khoá</button>` : ""}<button class="ghost" id="k">Về khoá học</button>`,`<p class="score">${right}/${b.cau.length}</p><h1>${first ? "You just lit a star" : "Review done"}</h1><p class="sub">${right === b.cau.length ? "All right, very solid!" : "Questions you missed will come back in Review."}</p>
${quaCard(b, first)}
<div class="grow"></div>${nb ? `<button class="cta" id="n">Next lesson: ${esc(nb.ten)}</button>` : soXong(b.khoa) === 5 && !P.kt[b.khoa.id] ? `<button class="cta" id="t">Take the course test</button>` : ""}<button class="ghost" id="k">Back to course</button>`), skyOf(b.khoa));
    if ($("#n")) $("#n").onclick = () => lesson(nb);
    if ($("#t")) $("#t").onclick = () => test(b.khoa, "kt");
    $("#k").onclick = () => khoa(b.khoa);
  });
}


// ---- Phần thưởng sau mỗi bài: một kiến thức hay, một mẹo nghề, một biểu tượng ----
const QUA = window.QUA || {};
const quaCard = (b, moi) => { const q = QUA[b.id]; if (!q) return ""; return LX(`<section class="qua">${moi ? `<p class="tag">Phần thưởng bài ${b.so}</p>` : ""}<div class="pet">${cute(q.hinh, 92)}</div><p class="h"><b>Bạn có biết?</b>${esc(q.hay)}</p><p class="h"><b>Mẹo nghề</b>${esc(q.meo)}</p></section>`,`<section class="qua">${moi ? `<p class="tag">Lesson ${b.so} reward</p>` : ""}<div class="pet">${cute(q.hinh, 92)}</div><p class="h"><b>Did you know?</b>${esc(q.hay)}</p><p class="h"><b>Pro tip</b>${esc(q.meo)}</p></section>`); };
function kho() {
  const got = KH.flatMap(k => k.bai).filter(b => P.xong[b.id] !== undefined && QUA[b.id]);
  paint("kho", LX(`<div class="top"><button class="x" aria-label="Quay lại">‹</button><p>Kho phần thưởng · ${got.length}/60</p></div><h1>Kho phần thưởng</h1><p class="sub">Mỗi bài học xong mở một kiến thức hay và một mẹo.</p>
${got.length ? got.slice().reverse().map(b => `<p class="ktitle">Bài ${b.so} · ${esc(b.ten)}</p>${quaCard(b, false)}`).join("") : `<div class="qua"><div class="pet">${cute("den", 92)}</div><p class="h">Học xong bài đầu tiên để nhận phần thưởng.</p></div>`}`,`<div class="top"><button class="x" aria-label="Back">‹</button><p>Rewards · ${got.length}/60</p></div><h1>Rewards</h1><p class="sub">Each finished lesson unlocks a fun fact and a tip.</p>
${got.length ? got.slice().reverse().map(b => `<p class="ktitle">Lesson ${b.so} · ${esc(b.ten)}</p>${quaCard(b, false)}`).join("") : `<div class="qua"><div class="pet">${cute("den", 92)}</div><p class="h">Finish your first lesson to get a reward.</p></div>`}`), "dem");
  $(".x").onclick = me;
}

// ---- Kiểm tra khoá (kt) và thi vượt (vuot): 5 câu rút từ cả khoá ----
function test(k, kind) {
  const pool = k.bai.flatMap(b => b.cau), qs = shuffle(pool, k.id + kind + Date.now()).slice(0, NTEST);
  const exit = () => kind === "kt" ? khoa(k) : home();
  run(qs, c => kind === "kt" ? LX("Kiểm tra khoá","Course test") : LX("Thi vượt: ","Skip test: ") + c.bai.ten, skyOf(k), exit, right => {
    const ok = right >= PASS;
    if (ok) { if (kind === "kt") P.kt[k.id] = 1; else P.vuot[k.id] = 1; save(); }
    const nk = KH[k.so];
    paint("end", LX(`${moon(ok ? "vui" : "cuoi", false, ok ? "Biểu đồ lấp lánh" : "Biểu đồ cột và ngôi sao")}<h1>${ok ? (kind === "kt" ? "Hoàn thành khoá!" : "Đã mở khoá!") : "Chưa đủ, thử lại nhé"}</h1>
<p class="score">${right}/${NTEST}</p><p class="sub">${ok ? (kind === "kt" ? (nk ? `Khoá ${nk.so} "${esc(nk.ten)}" đã mở.` : "Bạn đã hoàn thành cả 12 khoá.") : `Bạn có thể học "${esc(k.ten)}" ngay.`) : `Cần đúng từ ${PASS}/${NTEST} câu. ${kind === "kt" ? "Xem lại bài rồi làm lại." : "Câu hỏi đổi mỗi lần thi."}`}</p>
<div class="grow"></div><button class="cta" id="a">${ok ? (kind === "kt" ? (nk ? "Sang khoá tiếp theo" : "Về trang Học") : "Vào khoá học") : "Làm lại"}</button><button class="ghost" id="b">Về trang Học</button>`,`${moon(ok ? "vui" : "cuoi", false, ok ? "Sparkling chart" : "Bar chart and star")}<h1>${ok ? (kind === "kt" ? "Course complete!" : "Unlocked!") : "Not quite, try again"}</h1>
<p class="score">${right}/${NTEST}</p><p class="sub">${ok ? (kind === "kt" ? (nk ? `Course ${nk.so} "${esc(nk.ten)}" is now open.` : "You have completed all 12 courses.") : `You can start "${esc(k.ten)}" now.`) : `You need ${PASS}/${NTEST} right. ${kind === "kt" ? "Review the lessons and try again." : "The questions change every time."}`}</p>
<div class="grow"></div><button class="cta" id="a">${ok ? (kind === "kt" ? (nk ? "Go to the next course" : "Back to Learn") : "Open the course") : "Try again"}</button><button class="ghost" id="b">Back to Learn</button>`), skyOf(k));
    $("#a").onclick = () => ok ? (kind === "kt" ? (nk ? khoa(nk) : home()) : khoa(k)) : test(k, kind);
    $("#b").onclick = home;
  });
}

// ---- Ôn tập: 5 câu từ bài đã học, ưu tiên câu đang sai; ôn thêm bao nhiêu cũng được ----
function pickReview() {
  const learned = ALLQ.filter(c => P.xong[c.bai.id] !== undefined);
  const wrong = shuffle(learned.filter(c => P.sai[c.id]), "s" + Date.now()).sort((a, b) => P.sai[b.id] - P.sai[a.id]);
  const rest = shuffle(learned.filter(c => !P.sai[c.id]), "r" + Date.now());
  return [...wrong.slice(0, 3), ...rest, ...wrong.slice(3)].slice(0, NON);
}
function review() {
  tab = "on";
  const t = key(new Date()), done = P.onNgay === t ? P.onLan : 0, nl = soSao(), ns = Object.keys(P.sai).filter(id => qById(id) && P.xong[qById(id).bai.id] !== undefined).length;
  paint("on", LX(`<h1>Ôn tập</h1><p class="sub">Câu từ các bài bạn đã học. Câu từng sai được hỏi lại trước.</p>
<div class="card"><h2>${done ? `Hôm nay đã ôn ${done} lượt` : "Ôn hôm nay"}</h2><p>${nl ? `${NON} câu · ${ns ? `${ns} câu bạn từng sai đang chờ ôn` : "chưa có câu sai nào"}` : "Học xong bài đầu tiên là có câu để ôn."}</p>
<button class="cta" id="go" ${nl ? "" : "disabled"}>${done ? "Ôn thêm 5 câu" : "Bắt đầu ôn"}</button></div>
${nl ? "" : `<button class="ghost" id="h">Học bài đầu tiên</button>`}`,`<h1>Review</h1><p class="sub">Questions from lessons you've learned. Ones you got wrong come back first.</p>
<div class="card"><h2>${done ? `${done} reviews done today` : "Today's review"}</h2><p>${nl ? `${NON} questions · ${ns ? `${ns} questions you missed are waiting` : "no missed questions yet"}` : "Finish your first lesson to have questions to review."}</p>
<button class="cta" id="go" ${nl ? "" : "disabled"}>${done ? "Review 5 more" : "Start review"}</button></div>
${nl ? "" : `<button class="ghost" id="h">Start the first lesson</button>`}`), "tim", true);
  if (nl) $("#go").onclick = startReview;
  else $("#h").onclick = () => lesson(KH[0].bai[0]);
}
function startReview() {
  const t = key(new Date()), qs = pickReview();
  run(qs, c => c.bai.ten, "tim", review, right => {
    P.onLan = (P.onNgay === t ? P.onLan : 0) + 1; P.onNgay = t; save();
    paint("end", LX(`${moon(right >= PASS ? "vui" : "cuoi", false)}<h1>${right >= PASS ? "Nhớ bài tốt lắm" : "Ôn thêm chút nữa"}</h1><p class="score">${right}/${qs.length}</p><p class="sub">Chuỗi ${chuoi()} ngày học.</p>
<div class="grow"></div><button class="cta" id="a">Ôn thêm 5 câu</button><button class="ghost" id="b">Xong</button>`,`${moon(right >= PASS ? "vui" : "cuoi", false)}<h1>${right >= PASS ? "Great memory" : "A bit more review"}</h1><p class="score">${right}/${qs.length}</p><p class="sub">${chuoi()}-day learning streak.</p>
<div class="grow"></div><button class="cta" id="a">Review 5 more</button><button class="ghost" id="b">Done</button>`), "tim");
    $("#a").onclick = startReview;
    $("#b").onclick = review;
  });
}

// ---- Sao của tôi: chòm sao 60 bài, huy hiệu 12 khoá ----
function chom() {
  const W = 340, H = 150, pts = KH.flatMap((k, ki) => k.bai.map((b, bi) => { const h = hash(b.id); return { x: 14 + (ki % 6) * 54 + (h % 26), y: 16 + Math.floor(ki / 6) * 68 + bi * 11 + (h >>> 8) % 8, on: P.xong[b.id] !== undefined, ki }; }));
  const lines = pts.slice(1).map((q, n) => pts[n].ki === q.ki ? `<path d="M${pts[n].x} ${pts[n].y}L${q.x} ${q.y}" stroke="#fff" stroke-width="1.3" opacity="${q.on && pts[n].on ? .8 : .15}"/>` : "").join("");
  return LX(`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Đã thắp ${soSao()} trên 60 sao">${lines}${pts.map(q => q.on ? `<path transform="translate(${q.x} ${q.y})" d="${star5(6.5)}" fill="#ffd95e" stroke="#ffd95e" stroke-width="3" stroke-linejoin="round"/>` : `<circle cx="${q.x}" cy="${q.y}" r="3" fill="#fff" opacity=".4"/>`).join("")}</svg>`,`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${soSao()} of 60 stars lit">${lines}${pts.map(q => q.on ? `<path transform="translate(${q.x} ${q.y})" d="${star5(6.5)}" fill="#ffd95e" stroke="#ffd95e" stroke-width="3" stroke-linejoin="round"/>` : `<circle cx="${q.x}" cy="${q.y}" r="3" fill="#fff" opacity=".4"/>`).join("")}</svg>`);
}
function me() {
  tab = "sao";
  const n = soSao(), dung = P.tong ? Math.round(P.dung / P.tong * 100) + "%" : "–";
  paint("me", LX(`<h1>Sao của tôi</h1>
<section class="chom"><p>${n ? `Bạn đã thắp ${n}/60 ngôi sao` : "Học xong một bài, thắp một ngôi sao"}</p>${chom()}</section>
<div class="strip"><span><b>${chuoi()}</b>ngày liên tiếp</span><span><b>${P.tong}</b>câu đã làm</span><span><b>${dung}</b>đúng</span></div>
<div class="list"><h3>Huy hiệu khoá học</h3></div><div class="badges">${KH.map(k => `<div class="badge ${khoaXong(k) ? "" : "off"}">${badge(k.so, khoaXong(k))}${esc(k.ten)}</div>`).join("")}</div>
<button class="cont" id="kho"><span class="pet-s">${cute(n ? QUA[Object.keys(P.xong).slice(-1)[0]]?.hinh || "den" : "den", 56)}</span><div><small>Kho phần thưởng</small><b>${n} kiến thức hay và mẹo</b></div><span class="go" aria-hidden="true">›</span></button>
<button class="link" id="pv">Quyền riêng tư</button><button class="link" id="ab">Giới thiệu</button><button class="link" id="rs">Học lại từ đầu</button>`,`<h1>My stars</h1>
<section class="chom"><p>${n ? `You have lit ${n}/60 stars` : "Finish a lesson, light a star"}</p>${chom()}</section>
<div class="strip"><span><b>${chuoi()}</b>days in a row</span><span><b>${P.tong}</b>questions done</span><span><b>${dung}</b>right</span></div>
<div class="list"><h3>Course badges</h3></div><div class="badges">${KH.map(k => `<div class="badge ${khoaXong(k) ? "" : "off"}">${badge(k.so, khoaXong(k))}${esc(k.ten)}</div>`).join("")}</div>
<button class="cont" id="kho"><span class="pet-s">${cute(n ? QUA[Object.keys(P.xong).slice(-1)[0]]?.hinh || "den" : "den", 56)}</span><div><small>Rewards</small><b>${n} fun facts and tips</b></div><span class="go" aria-hidden="true">›</span></button>
<button class="link" id="pv">Privacy</button><button class="link" id="ab">About</button><button class="link" id="rs">Start over</button>`), "dem", true);
  $("#kho").onclick = kho;
  $("#pv").onclick = () => info(LX("Quyền riêng tư","Privacy"), [LX("App không thu thập dữ liệu nào. Không cần tài khoản, không có quảng cáo, không gửi gì ra mạng.","The app collects no data. No account, no ads, nothing sent over the internet."), LX("Tiến độ học chỉ lưu trên máy của bạn và mất khi xoá app.","Your progress is stored only on your device and is lost if you delete the app.")]);
  $("#ab").onclick = () => info(LX("Giới thiệu","About"), [LX("Phân tích Ngân hàng Bán lẻ (Retail Data) giúp bạn học phân tích dữ liệu kinh doanh ngân hàng bán lẻ qua 12 khoá, 60 bài ngắn.","Retail Banking Data Analysis (Retail Data) helps you learn retail banking business data analysis through 12 courses and 60 short lessons."), LX("Mọi số liệu, tên bảng và ví dụ trong bài đều là minh hoạ, không phải dữ liệu của ngân hàng nào. Nội dung để học tập, không phải tư vấn tài chính.","All figures, table names and examples in the lessons are illustrations, not any bank's data. The content is for learning, not financial advice."), LX("Phát triển bởi gaconlonton.","Made by gaconlonton.")]);
  $("#rs").onclick = () => {
    const d = overlay(LX(`<h2>Học lại từ đầu?</h2><p>Mọi sao, huy hiệu và chuỗi ngày sẽ bị xoá. Không khôi phục được.</p><button class="cta" id="y">Xoá tiến độ</button><button class="link" id="n">Giữ lại</button>`,`<h2>Start over?</h2><p>All stars, badges and streaks will be deleted. This can't be undone.</p><button class="cta" id="y">Delete progress</button><button class="link" id="n">Keep</button>`));
    d.querySelector("#y").onclick = () => { P = { xong: {}, kt: {}, vuot: {}, sai: {}, dung: 0, tong: 0, streak: 0, last: "", onNgay: "", onLan: 0 }; save(); d.remove(); home(); };
    d.querySelector("#n").onclick = () => d.remove();
  };
}
function info(t, ps) {
  const d = overlay(LX(`<h2>${esc(t)}</h2>${ps.map(p => `<p>${esc(p)}</p>`).join("")}<button class="cta" id="ok">Đã hiểu</button>`,`<h2>${esc(t)}</h2>${ps.map(p => `<p>${esc(p)}</p>`).join("")}<button class="cta" id="ok">Got it</button>`));
  d.querySelector("#ok").onclick = () => d.remove();
}

home();
