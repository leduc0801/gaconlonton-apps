"use strict";
// Số & Sao: Đố vui. Mỗi ngày 5 câu, mọi người cùng một bộ. Trăng đầy dần theo số câu đúng.
const KEY = "sosao-dovui", N = 5, QS = window.QUESTIONS;
const $ = q => document.querySelector(q), app = $("#app");
const native = name => window.webkit?.messageHandlers?.[name];

// ---- Ngày và bộ câu ----
const key = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
const dayN = k => { const [y, m, d] = k.split("-").map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); };
const before = k => { const [y, m, d] = k.split("-").map(Number); return key(new Date(y, m - 1, d - 1)); };
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; };
// Vị trí đáp án xáo cố định theo ngày: ai cũng thấy cùng thứ tự.
const mix = (q, k) => {
  const o = q.lua_chon.map((t, n) => ({ t, n, ok: n === q.dap_an, h: hash(k + q.id + "|" + n) })).sort((a, b) => a.h - b.h);
  return { ...q, lua_chon: o.map(x => x.t), goc: o.map(x => x.n), dap_an: o.findIndex(x => x.ok) };
};
function pick(k) {
  const out = QS.filter(q => q.ngay === k), pool = QS.filter(q => !q.ngay).sort((a, b) => hash(a.id) - hash(b.id));
  const s = dayN(k) * N % pool.length;
  for (let n = 0; out.length < N && n < pool.length; n++) out.push(pool[(s + n) % pool.length]);
  return out.slice(0, N).map(q => mix(q, k));
}

// ---- Lưu trên máy ----
let P = { streak: 0, last: "", scores: {}, run: null, queue: [] };
try { P = { ...P, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch (e) {}
function save() {
  const s = JSON.stringify(P);
  try { localStorage.setItem(KEY, s); } catch (e) {}
  native("store")?.postMessage(s);
}

// ---- Đếm đúng/sai ẩn danh: chỉ gửi mã câu và kết quả, không gửi gì về người chơi hay máy ----
let sending = false;
async function flush() {
  const C = window.CONFIG;
  if (sending || !C?.url || !P.queue.length) return;
  sending = true;
  const batch = P.queue.slice(0, 50);
  try {
    const r = await fetch(C.url + "/rest/v1/rpc/dem_ket_qua", { method: "POST", headers: { apikey: C.key, "Content-Type": "application/json" }, body: JSON.stringify({ kq: batch }) });
    if (r.ok || r.status === 400) { P.queue = P.queue.slice(batch.length); save(); }
  } catch (e) {}
  sending = false;
}
addEventListener("online", () => { flush(); DUA.gui().catch(() => {}); });

// ---- Trăng thật tối nay: tính giờ trăng mới theo thuật toán âm lịch của Hồ Ngọc Đức, giờ Việt Nam ----
function newMoon(k) {
  const T = k / 1236.85, R = Math.PI / 180, S = x => Math.sin(x * R);
  const M = 359.2242 + 29.10535608 * k - 333e-7 * T * T, L = 306.0253 + 385.81691806 * k + .0107306 * T * T, F = 21.2964 + 390.67050646 * k - .0016528 * T * T;
  return 2415020.75933 + 29.53058868 * k + 1178e-7 * T * T + 33e-5 * S(166.56 + 132.87 * T)
    + (.1734 - 393e-6 * T) * S(M) + .0021 * S(2 * M) - .4068 * S(L) + .0161 * S(2 * L) - .0004 * S(3 * L) + .0104 * S(2 * F) - .0051 * S(M + L) - .0074 * S(M - L)
    + .0004 * S(2 * F + M) - .0004 * S(2 * F - M) - .0006 * S(2 * F + L) + .001 * S(2 * F - L) + .0005 * S(2 * L + M) + 278e-6 - 265e-6 * T - 262e-6 * T * T;
}
function moonDay(k) {
  const jd = dayN(k) + 2440588, local = n => Math.floor(newMoon(n) + .5 + 7 / 24);
  let n = Math.floor((jd - 2415021) / 29.530588853) + 1;
  while (local(n) > jd) n--;
  const am = jd - local(n) + 1, tuoi = jd + 1 / 24 - newMoon(n); // 20 giờ tối
  const vong = newMoon(n + 1) - newMoon(n), f = (1 - Math.cos(2 * Math.PI * tuoi / vong)) / 2;
  return { am, f: Math.min(1, Math.max(0, f)), west: tuoi > vong / 2 };
}

// ---- Màn hình ----
let set, i, res, day, again;
// Mỗi chủ đề một màu trời
const SKY = { "vu-tru": "tim", "tiet-khi": "la", lich: "hong", "con-so": "cam", "dia-ly": "xanh", "khoa-hoc": "bien" };
const CHU_DE = { "vu-tru": LX("Vũ trụ","Space"), "tiet-khi": LX("Tiết khí","Solar terms"), lich: LX("Lịch","Calendar"), "con-so": LX("Con số","Numbers"), "dia-ly": LX("Địa lý","Geography"), "khoa-hoc": LX("Khoa học","Science") };
const ids = s => s.map(q => q.id).join();
// Lượt chơi dở chỉ còn giá trị khi bộ câu trong ngày chưa đổi (bản cập nhật có thể thêm câu).
const unfinished = (k, s) => P.run?.day === k && P.run.ids === ids(s) ? P.run.res : [];
const right = () => res.filter(Boolean).length;
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
const shuffled = (a, s) => a.map((t, n) => ({ t, n, h: hash(s + n) })).sort((x, y) => x.h - y.h);
let tab = "choi";
const TABS = { choi: [LX("Chơi","Play"), () => home()], hoc: [LX("Tìm hiểu","Learn"), () => learn()], hang: [LX("Đua hạng","League"), () => rank()] };
function paint(cls, html, sky = "tim", bar = false) {
  document.body.className = "sky-" + sky + (bar ? " bar" : "");
  app.className = cls; app.innerHTML = html; $("#bar").hidden = !bar; scrollTo(0, 0);
  document.querySelectorAll("#bar button").forEach(b => b.setAttribute("aria-current", b.dataset.t === tab ? "page" : "false"));
}
$("#bar").innerHTML = Object.keys(TABS).map(t => `<button data-t="${t}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t]}</svg>${TABS[t][0]}</button>`).join("");
document.querySelectorAll("#bar button").forEach(b => b.onclick = () => { tab = b.dataset.t; TABS[tab][1](); });
$("#sky").innerHTML = [...Array(26)].map((_, n) => { const h = hash("sao" + n), z = 2 + h % 3; return `<i style="left:${h % 97}%;top:${(h >>> 8) % 72}%;width:${z}px;height:${z}px;animation-delay:-${(h >>> 16) % 50 / 10}s"></i>`; }).join("") + "<b></b>";

function home() {
  const t = key(new Date()), s = P.scores[t], alive = P.last === t || P.last === before(t);
  const chain = alive && P.streak > 1 ? LX(`Chuỗi ${P.streak} ngày. `,`${P.streak}-day streak. `) : "";
  const mid = unfinished(t, pick(t)).length;
  tab = "choi";
  const [h, sub, btn, f] = s !== undefined
    ? [LX("Hẹn trăng<br>ngày mai","See the Moon<br>tomorrow"), LX(`${chain}Hôm nay bạn đúng ${s}/${N} câu.`,`${chain}Today you got ${s}/${N} right.`), LX("Chơi lại","Play again"), s / N]
    : [LX("Năm câu,<br>một vầng trăng","Five questions,<br>one Moon"), chain ? chain + LX("Chơi tiếp để giữ chuỗi.","Keep playing to keep your streak.") : LX("Đúng càng nhiều, trăng càng tròn.","The more you get right, the fuller the Moon."), mid ? LX(`Chơi tiếp câu ${Math.min(mid + 1, N)}`,`Continue from question ${Math.min(mid + 1, N)}`) : LX("Chơi luôn","Play now"), 1];
  const f2 = s === undefined ? 1 : f;
  paint("home", LX(`<h1>${h}</h1><p class="sub">${sub}</p><div class="grow"></div><button class="say" aria-live="polite"></button><button class="tap" aria-label="Nghe chuyện lạ khác">${moon(f2, "big", 0, f2 <= .2 ? "ngu" : f2 < .8 ? "cuoi" : "vui")}</button><button class="cta">${btn}</button>`,`<h1>${h}</h1><p class="sub">${sub}</p><div class="grow"></div><button class="say" aria-live="polite"></button><button class="tap" aria-label="Hear another fun fact">${moon(f2, "big", 0, f2 <= .2 ? "ngu" : f2 < .8 ? "cuoi" : "vui")}</button><button class="cta">${btn}</button>`), "tim", true);
  let n = dayN(t);
  const tell = () => { const e = $(".say"); e.innerHTML = LX(`<b>Bạn có biết?</b><span>${esc(LA[n % LA.length])}</span>`,`<b>Did you know?</b><span>${esc(LA[n % LA.length])}</span>`); e.style.animation = "none"; e.offsetWidth; e.style.animation = ""; };
  tell();
  $(".say").onclick = $(".tap").onclick = () => { n++; tell(); native("haptic")?.postMessage("light"); };
  $(".cta").onclick = () => start();
}

// ---- Tìm hiểu ----
if (!Array.isArray(P.read)) P.read = [];
const seen = id => P.read.includes(id);
// Mỗi bài đọc xong thắp một ngôi sao trong chòm sao riêng của người chơi.
const CHOM = [[16, 60], [38, 34], [62, 52], [84, 24], [108, 44], [128, 72], [152, 58], [172, 30], [196, 46], [214, 76], [238, 62], [256, 32], [278, 50], [298, 78], [314, 48], [330, 22]];
function sky() {
  const pt = HOC.map((h, n) => ({ x: CHOM[n % 16][0], y: CHOM[n % 16][1], on: seen(h.id) }));
  return LX(`<svg viewBox="0 0 346 96" role="img" aria-label="Đã thắp ${P.read.length} trên ${HOC.length} sao">${pt.slice(1).map((q, n) => `<path d="M${pt[n].x} ${pt[n].y}L${q.x} ${q.y}" stroke="#fff" stroke-width="1.5" opacity="${q.on && pt[n].on ? .8 : .18}"/>`).join("")}${pt.map(q => q.on ? `<path transform="translate(${q.x} ${q.y})" d="${star5(8)}" fill="#ffd95e" stroke="#ffd95e" stroke-width="4" stroke-linejoin="round"/>` : `<circle cx="${q.x}" cy="${q.y}" r="4" fill="#fff" opacity=".45"/>`).join("")}</svg>`,`<svg viewBox="0 0 346 96" role="img" aria-label="${P.read.length} of ${HOC.length} stars lit">${pt.slice(1).map((q, n) => `<path d="M${pt[n].x} ${pt[n].y}L${q.x} ${q.y}" stroke="#fff" stroke-width="1.5" opacity="${q.on && pt[n].on ? .8 : .18}"/>`).join("")}${pt.map(q => q.on ? `<path transform="translate(${q.x} ${q.y})" d="${star5(8)}" fill="#ffd95e" stroke="#ffd95e" stroke-width="4" stroke-linejoin="round"/>` : `<circle cx="${q.x}" cy="${q.y}" r="4" fill="#fff" opacity=".45"/>`).join("")}</svg>`);
}
const card = (h, big) => LX(`<button class="card c-${h.troi}${big ? " wide" : ""}" data-id="${h.id}">${tranh(h.hinh)}<span>${big ? "<small>Bài hôm nay</small>" : ""}${esc(h.ten)}</span>${seen(h.id) ? `<em>Đã thắp</em>` : ""}</button>`,`<button class="card c-${h.troi}${big ? " wide" : ""}" data-id="${h.id}">${tranh(h.hinh)}<span>${big ? "<small>Today's lesson</small>" : ""}${esc(h.ten)}</span>${seen(h.id) ? `<em>Lit</em>` : ""}</button>`);
function learn() {
  const t = key(new Date()), m = moonDay(t), today = HOC[dayN(t) % HOC.length], groups = [...new Set(HOC.map(h => h.nhom))];
  const pct = Math.round(m.f * 100), n = P.read.filter(id => HOC.some(h => h.id === id)).length;
  paint("learn", LX(`<h1>Tìm hiểu</h1>
<section class="chom"><p>${n ? `Bạn đã thắp ${n}/${HOC.length} ngôi sao` : "Đọc xong một bài, thắp một ngôi sao"}</p>${sky()}</section>
${card(today, true)}
<section class="tonight">${moon(m.f, "", 64, "", m.west, "Hình trăng tối nay")}<p><b>Trăng tối nay</b>Ngày ${m.am} âm lịch, sáng ${pct}%</p></section>
${groups.map(g => `<h2>${g}</h2><div class="grid">${HOC.filter(h => h.nhom === g && h !== today).map(h => card(h)).join("")}</div>`).join("")}<button class="link">Quyền riêng tư</button>`,`<h1>Learn</h1>
<section class="chom"><p>${n ? `You have lit ${n}/${HOC.length} stars` : "Finish a lesson to light a star"}</p>${sky()}</section>
${card(today, true)}
<section class="tonight">${moon(m.f, "", 64, "", m.west, "Tonight's Moon")}<p><b>Tonight's Moon</b>Lunar day ${m.am}, ${pct}% lit</p></section>
${groups.map(g => `<h2>${g}</h2><div class="grid">${HOC.filter(h => h.nhom === g && h !== today).map(h => card(h)).join("")}</div>`).join("")}<button class="link">Privacy</button>`), "dem", true);
  $(".link").onclick = () => DUA.rieng(learn);
  document.querySelectorAll(".card").forEach(b => b.onclick = () => read(HOC.find(h => h.id === b.dataset.id)));
}
function read(h) {
  const n = h.the.length + 1; let at = 0;
  const show = () => {
    const quiz = at === n - 1, [a, b] = quiz ? [h.do[0], ""] : h.the[at];
    paint("read", LX(`<div class="bars" role="img" aria-label="Trang ${at + 1} trên ${n}">${[...Array(n)].map((_, j) => `<i class="${j <= at ? "on" : ""}"></i>`).join("")}</div><div class="top"><button class="x" aria-label="Đóng">×</button><p>${esc(h.ten)}</p></div>
${quiz ? "" : `<div class="pic">${tranh(h.hinh)}</div>`}<h2 class="${quiz ? "" : "key"}">${esc(a)}</h2>${quiz ? `<div id="opts"></div><div id="aft"></div>` : `<p class="txt">${esc(b)}</p><div class="grow"></div><div class="nav"><button class="back" ${at ? "" : "disabled"}>Trước</button><button class="cta">${at === n - 2 ? "Đố nhanh" : "Tiếp"}</button></div>`}`,`<div class="bars" role="img" aria-label="Page ${at + 1} of ${n}">${[...Array(n)].map((_, j) => `<i class="${j <= at ? "on" : ""}"></i>`).join("")}</div><div class="top"><button class="x" aria-label="Close">×</button><p>${esc(h.ten)}</p></div>
${quiz ? "" : `<div class="pic">${tranh(h.hinh)}</div>`}<h2 class="${quiz ? "" : "key"}">${esc(a)}</h2>${quiz ? `<div id="opts"></div><div id="aft"></div>` : `<p class="txt">${esc(b)}</p><div class="grow"></div><div class="nav"><button class="back" ${at ? "" : "disabled"}>Back</button><button class="cta">${at === n - 2 ? "Quick quiz" : "Next"}</button></div>`}`), h.troi);
    $(".x").onclick = learn;
    if (!quiz) { $(".back").onclick = () => { at--; show(); }; $(".cta").onclick = () => { at++; show(); }; return; }
    shuffled(h.do.slice(1), h.id).forEach(o => {
      const e = document.createElement("button"), s = document.createElement("span");
      s.textContent = o.t; e.append(s); e.dataset.n = o.n; $("#opts").append(e);
      e.onclick = () => {
        const ok = o.n === 0; native("haptic")?.postMessage(ok ? "success" : "error");
        document.querySelectorAll("#opts button").forEach(x => { x.disabled = true; x.className = x.dataset.n === "0" ? "ok" : x === e ? "no" : "hide"; });
        const first = !seen(h.id); if (first) { P.read = [...P.read, h.id]; save(); }
        $("#aft").innerHTML = LX(`<div class="lit"><svg viewBox="-40 -40 80 80" width="120" height="120" aria-hidden="true"><path d="${star5(26)}" fill="#ffd95e" stroke="#ffd95e" stroke-width="12" stroke-linejoin="round"/></svg><p>${first ? "Bạn vừa thắp một ngôi sao mới." : "Ngôi sao này bạn đã thắp rồi."}</p></div><button class="cta">Xem bầu trời của bạn</button>`,`<div class="lit"><svg viewBox="-40 -40 80 80" width="120" height="120" aria-hidden="true"><path d="${star5(26)}" fill="#ffd95e" stroke="#ffd95e" stroke-width="12" stroke-linejoin="round"/></svg><p>${first ? "You just lit a new star." : "You already lit this star."}</p></div><button class="cta">See your sky</button>`);
        $("#aft .cta").onclick = learn;
      };
    });
  };
  show();
}

// ---- Đua hạng: màn hình và máy chủ nằm trong dua.js ----
function rank() { DUA.man(); }
let starting = false;
// vui = true: chơi không tính hạng
async function start(vui) {
  if (starting) return;
  day = key(new Date()); set = pick(day); again = P.scores[day] !== undefined;
  res = again ? [] : [...unfinished(day, set)]; i = res.length;
  DUA.R = null;
  if (vui !== true && P.acc?.vao && !again && i < N) {
    starting = true;
    try { await DUA.vaoLuot(); } catch (e) { return DUA.hong(e); } finally { starting = false; }
  }
  i < N ? ask() : end();
}
function ask() {
  paint("run", LX(`<div class="top"><button class="x" aria-label="Thoát">×</button><p>Câu ${i + 1}/${N}, ${CHU_DE[set[i].chu_de] || ""}</p>${moon(right() / N, "sm", 60, "cuoi")}</div><h2></h2><div id="opts"></div><div id="aft"></div>`,`<div class="top"><button class="x" aria-label="Exit">×</button><p>Question ${i + 1}/${N}, ${CHU_DE[set[i].chu_de] || ""}</p>${moon(right() / N, "sm", 60, "cuoi")}</div><h2></h2><div id="opts"></div><div id="aft"></div>`), SKY[set[i].chu_de]);
  $(".sm").style.margin = 0;
  $("h2").textContent = set[i].cau; $(".x").onclick = home;
  set[i].lua_chon.forEach((t, k) => {
    const b = document.createElement("button"), s = document.createElement("span");
    s.textContent = t; b.append(s); b.onclick = () => answer(k); $("#opts").append(b);
  });
  DUA.hoi();
}
function answer(k) {
  const q = set[i], ok = k === q.dap_an;
  res.push(ok); DUA.tra(k, ok);
  if (!again) { P.run = { day, ids: ids(set), res: [...res] }; P.queue = [...P.queue, { cau: q.id, dung: ok }].slice(-200); save(); flush(); }
  native("haptic")?.postMessage(ok ? "success" : "error");
  [...$("#opts").children].forEach((b, j) => { b.disabled = true; b.className = j === q.dap_an ? "ok" : j === k ? "no" : "hide"; });
  $(".top .art").outerHTML = moon(right() / N, "sm", 60, ok ? "vui" : "ngu"); $(".sm").style.margin = 0;
  $("#aft").innerHTML = LX(`<p class="why" role="status"></p><button class="cta">${i + 1 < N ? "Câu tiếp" : "Xem kết quả"}</button>`,`<p class="why" role="status"></p><button class="cta">${i + 1 < N ? "Next question" : "See results"}</button>`);
  $(".why").textContent = q.giai_thich;
  $("#aft .cta").onclick = () => { ++i < N ? ask() : end(); };
}
function end() {
  const r = right();
  if (!again) { P.streak = P.last === before(day) ? P.streak + 1 : 1; P.last = day; P.scores[day] = r; P.run = null; save(); }
  if (DUA.R) return DUA.ketQua();
  const h = [LX("Trăng còn ngủ","The Moon is still asleep"), LX("Trăng lưỡi liềm","A crescent Moon"), LX("Trăng đang lên","The Moon is rising"), LX("Trăng sáng rồi","The Moon is shining"), LX("Gần tròn rồi","Nearly full"), LX("Trăng tròn!","Full Moon!")][r];
  const sub = again ? LX(`Chơi lại không tính điểm. Điểm hôm nay của bạn là ${P.scores[day]}/${N}.`,`Replays don't count. Your score today is ${P.scores[day]}/${N}.`) : LX(`Bạn đúng ${r}/${N} câu.${P.streak > 1 ? ` Chuỗi ${P.streak} ngày.` : ""} Mai có bộ mới.`,`You got ${r}/${N} right.${P.streak > 1 ? ` ${P.streak}-day streak.` : ""} New questions tomorrow.`);
  paint("end", LX(`<div class="grow"></div>${moon(r / N, "", 230, r < 2 ? "ngu" : r < 4 ? "cuoi" : "vui")}<h1 style="margin-top:26px">${h}</h1><p class="sub">${sub}</p><div class="grow"></div><button class="cta">Rủ bạn chơi</button><p id="msg" role="status"></p><button class="link">Về trang chính</button>`,`<div class="grow"></div>${moon(r / N, "", 230, r < 2 ? "ngu" : r < 4 ? "cuoi" : "vui")}<h1 style="margin-top:26px">${h}</h1><p class="sub">${sub}</p><div class="grow"></div><button class="cta">Invite a friend</button><p id="msg" role="status"></p><button class="link">Home</button>`), r > 3 ? "hong" : "tim");
  $(".link").onclick = home;
  $(".cta").onclick = () => chiaSe(ketQuaChu());
}
const ketQuaChu = () => LX(`Đố Sao ${day.split("-").reverse().join("/")}: mình đúng ${right()}/${N} ${res.map(x => x ? "🟩" : "🟥").join("")}. Bạn thử không?${window.CONFIG?.link ? "\n" + CONFIG.link : ""}`,`Đố Sao ${day.split("-").reverse().join("/")}: I got ${right()}/${N} ${res.map(x => x ? "🟩" : "🟥").join("")}. Want to try?${window.CONFIG?.link ? "\n" + CONFIG.link : ""}`);
async function chiaSe(t) {
  if (native("share")) return native("share").postMessage(t);
  try { await navigator.clipboard.writeText(t); $("#msg").textContent = LX("Đã chép, dán vào tin nhắn để gửi bạn.","Copied. Paste it into a message to send to a friend."); } catch (e) { $("#msg").textContent = t; }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) { flush(); if (app.classList.contains("home")) home(); else if (app.classList.contains("learn")) learn(); DUA.gui().catch(() => {}); } });
home(); flush(); DUA.gui().catch(() => {});
