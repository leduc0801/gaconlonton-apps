"use strict";
// La Bàn Địa Chính Trị · Geo Compass (gaconlonton). Mỗi ngày một bài ngắn, rồi 5 câu đố; mỗi câu đúng thắp một kim la bàn.
// 5 hành trình, sổ tay (điểm nghẽn, tổ chức, dòng thời gian, thuật ngữ) và trò xếp dòng thời gian.
// Không cần mạng, không gửi dữ liệu đi đâu: tiến độ chỉ lưu trên máy.
const KEY = "diachinhtri", N = 5;
const $ = q => document.querySelector(q), app = $("#app");
const native = name => window.webkit?.messageHandlers?.[name];
const L = window.EN ? "en" : "vi";

// ---- Nội dung theo ngôn ngữ máy ----
const BAIS = BAI.map(b => { const [ten, the, hoi] = b[L]; return { id: b.id, g: b.g, hinh: b.hinh, ten, the, hoi: hoi.map((q, k) => ({ id: b.id + "#" + k, bai: b.id, cau: q[0], dung: q[1], sai: [q[2], q[3]], why: q[4] })) }; });
const BY = Object.fromEntries(BAIS.map(b => [b.id, b]));
const QALL = BAIS.flatMap(b => b.hoi);
const FACTS = LA[L];
const TK = Object.keys(TUYEN);
const TN = g => TUYEN[g][L === "en" ? 1 : 0], TD = g => TUYEN[g][L === "en" ? 3 : 2];

// ---- Ngày ----
const key = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
const dayN = k => { const [y, m, d] = k.split("-").map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); };
const before = k => { const [y, m, d] = k.split("-").map(Number); return key(new Date(y, m - 1, d - 1)); };
const plus = (k, n) => { const [y, m, d] = k.split("-").map(Number); return key(new Date(y, m - 1, d + n)); };
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; };
// Bài của ngày: xoay vòng lần lượt qua 5 hành trình để mỗi tuần có đủ các mảng
const ORDER = [...Array(8)].flatMap((_, i) => TK.map(g => BAIS.filter(b => b.g === g)[i]));
const lessonOf = k => ORDER[dayN(k) % ORDER.length];
function pick(k) {
  const h = lessonOf(k), pool = QALL.filter(q => q.bai !== h.id).sort((a, b) => hash(k + a.id) - hash(k + b.id));
  return [...h.hoi, ...pool.slice(0, N - h.hoi.length)].map(q => mix(q, k));
}
const mix = (q, k) => {
  const o = [{ t: q.dung, ok: true }, ...q.sai.map(t => ({ t, ok: false }))].map((x, n) => ({ ...x, h: hash(k + q.id + "|" + n) })).sort((a, b) => a.h - b.h);
  return { ...q, lua_chon: o.map(x => x.t), dap_an: o.findIndex(x => x.ok) };
};

// ---- Lưu trên máy ----
let P = { streak: 0, best: 0, last: "", scores: {}, run: null, read: [], dung: 0, nhac: { on: false, h: 7, m: 0 }, theme: "a", icon: window.ICON_PRIMARY || "A", tl: 0 };
try { P = { ...P, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch (e) {}
if (!Array.isArray(P.read)) P.read = [];
function save() {
  const s = JSON.stringify(P);
  try { localStorage.setItem(KEY, s); } catch (e) {}
  native("store")?.postMessage(s);
}
const seen = id => P.read.includes(id);
const markRead = id => { if (seen(id)) return false; P.read = [...P.read, id]; save(); return true; };
const nRead = g => BAIS.filter(b => (!g || b.g === g) && seen(b.id)).length;

// ---- Khung màn hình ----
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
let tab = "nay";
const TABS = { nay: [LX("Hôm nay", "Today"), () => home()], hanh: [LX("Hành trình", "Journeys"), () => journeys()], so: [LX("Sổ tay", "Handbook"), () => handbook()], them: [LX("Cài đặt", "Settings"), () => more()] };
function paint(cls, html, sky = "dem", bar = false) {
  document.body.className = "sky-" + sky + (bar ? " bar" : "") + " t-" + (P.theme || "a");
  document.documentElement.style.background = { a: "#1b1257", b: "#0b1230", c: "#080b1a" }[P.theme || "a"];
  app.className = cls; app.innerHTML = html; $("#bar").hidden = !bar; scrollTo(0, 0);
  document.querySelectorAll("#bar button").forEach(b => b.setAttribute("aria-current", b.dataset.t === tab ? "page" : "false"));
}
$("#bar").innerHTML = Object.keys(TABS).map(t => `<button data-t="${t}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t]}</svg>${TABS[t][0]}</button>`).join("");
$("#bar").setAttribute("aria-label", LX("Điều hướng", "Navigation"));
document.querySelectorAll("#bar button").forEach(b => b.onclick = () => { tab = b.dataset.t; TABS[tab][1](); });
$("#sky").innerHTML = [...Array(26)].map((_, n) => { const h = hash("sao" + n), z = 1.5 + h % 3; return `<i style="left:${h % 97}%;top:${(h >>> 8) % 85}%;width:${z}px;height:${z}px;animation-delay:-${(h >>> 16) % 50 / 10}s"></i>`; }).join("");

// ---- Hôm nay ----
const ids = s => s.map(q => q.id).join();
const unfinished = (k, s) => P.run?.day === k && P.run.ids === ids(s) ? P.run.res : [];
function home() {
  tab = "nay";
  const t = key(new Date()), h = lessonOf(t), s = P.scores[t], alive = P.last === t || P.last === before(t);
  const mid = unfinished(t, pick(t)).length, daDoc = seen(h.id);
  const title = alive && P.streak > 1 ? LX(`Chuỗi ${P.streak} ngày`, `${P.streak}-day streak`) : LX("Thế giới hôm nay", "Your world today");
  const sub = s !== undefined ? LX(`Hôm nay bạn đúng ${s}/${N} câu. Mai có bài mới.`, `Today you got ${s}/${N} right. New lesson tomorrow.`) : LX(`Bạn đã học ${nRead()}/${BAIS.length} bài.`, `You have learned ${nRead()}/${BAIS.length} lessons.`);
  const btn = s !== undefined ? LX("Đọc lại bài hôm nay", "Read today's lesson again")
    : mid ? LX(`Đố tiếp câu ${Math.min(mid + 1, N)}`, `Continue from question ${Math.min(mid + 1, N)}`) : daDoc ? LX("Đố nhanh 5 câu", "Quick quiz, 5 questions") : LX("Bắt đầu bài hôm nay", "Start today's lesson");
  const doneT = TK.filter(g => nRead(g) === 8).length;
  const pct = P.dung ? Math.round(100 * P.dung / Math.max(P.dung, Object.values(P.scores).length * N)) : 0;
  let n = dayN(t);
  paint("home", `<div class="hero">${compass(s === undefined ? 0 : s / N, "", 0)}<div><h1>${title}</h1><p class="sub">${sub}</p></div></div>
<button class="cont"><span><small>${LX("Bài hôm nay", "Today's lesson")} · ${esc(TN(h.g))}</small><b>${esc(h.ten)}</b></span>${tranh(h.hinh)}<i aria-hidden="true">›</i></button>
<div class="stats"><div><b>${doneT}</b>${LX("hành trình xong", "journeys done")}</div><div><b>${nRead()}</b>${LX("bài đã học", "lessons learned")}</div><div><b>${pct}%</b>${LX("trả lời đúng", "answered right")}</div></div>
<button class="fact" aria-live="polite"></button>
<div class="grow"></div><button class="cta go">${btn}</button>`, "dem", true);
  const tell = () => { $(".fact").innerHTML = `<b>${LX("Bạn có biết?", "Did you know?")}</b>${esc(FACTS[n % FACTS.length])}<em>${LX("Chạm để xem chuyện khác", "Tap for another")}</em>`; };
  tell();
  $(".fact").onclick = () => { n++; tell(); native("haptic")?.postMessage("light"); };
  $(".cont").onclick = () => read(h, "day");
  $(".go").onclick = () => s !== undefined ? read(h, "day") : (mid || daDoc) ? start() : read(h, "day");
}

// ---- Hành trình ----
function journeys() {
  tab = "hanh";
  const cur = TK.find(g => nRead(g) < 8);
  paint("journeys", `<h1>${LX("Hành trình", "Journeys")}</h1><p class="sub">${LX(`5 hành trình, ${BAIS.length} bài. Đọc xong một bài, thắp một vạch.`, `5 journeys, ${BAIS.length} lessons. Finish a lesson to light a bar.`)}</p><div style="height:14px"></div>
${TK.map((g, i) => { const k = nRead(g), list = BAIS.filter(b => b.g === g); return `<button class="trk ${k === 8 ? "done" : ""} ${g === cur ? "cur" : ""}" data-g="${g}"><div class="num">${k === 8 ? "✓" : i + 1}</div><span><b>${esc(TN(g))}</b><small>${esc(TD(g))}</small><div class="seg">${list.map(b => `<i class="${seen(b.id) ? "on" : ""}"></i>`).join("")}</div></span><em>${k}/8</em></button>`; }).join("")}`, "dem", true);
  document.querySelectorAll(".trk").forEach(b => b.onclick = () => track(b.dataset.g));
}
function track(g) {
  tab = "hanh";
  const list = BAIS.filter(b => b.g === g);
  paint("track", `<button class="back-row">‹ ${LX("Hành trình", "Journeys")}</button><h1>${esc(TN(g))}</h1><p class="sub">${esc(TD(g))}</p><div style="height:16px"></div>
${list.map((b, i) => `<button class="les" data-id="${b.id}">${tranh(b.hinh)}<span><small>${LX("Bài", "Lesson")} ${i + 1}</small>${esc(b.ten)}</span>${seen(b.id) ? `<em>${LX("Đã học", "Done")}</em>` : ""}</button>`).join("")}`, "bien", true);
  $(".back-row").onclick = journeys;
  document.querySelectorAll(".les").forEach(b => b.onclick = () => read(BY[b.dataset.id], "lib", () => track(g)));
}

// mode "day": bài hôm nay rồi 5 câu đố. mode "lib": đọc trong hành trình, cuối bài một câu đố.
function read(h, mode, back) {
  const n = h.the.length + (mode === "lib" ? 1 : 0); back = back || (mode === "day" ? home : journeys); let at = 0;
  const show = () => {
    const quiz = mode === "lib" && at === n - 1, last = at === h.the.length - 1;
    const nextLabel = !last ? LX("Tiếp", "Next") : mode === "day" ? (P.scores[key(new Date())] !== undefined ? LX("Xong", "Done") : LX("Đố nhanh 5 câu", "Quick quiz")) : LX("Đố một câu", "One question");
    const [a, b] = quiz ? [h.hoi[0].cau, ""] : h.the[at];
    paint("read", `<div class="bars" role="img" aria-label="${LX(`Trang ${at + 1} trên ${n}`, `Page ${at + 1} of ${n}`)}">${[...Array(n)].map((_, j) => `<i class="${j <= at ? "on" : ""}"></i>`).join("")}</div><div class="top"><button class="x" aria-label="${LX("Đóng", "Close")}">×</button><p>${esc(h.ten)}</p></div>
${quiz ? "" : `<div class="pic">${tranh(h.hinh)}</div>`}<h2 class="${quiz ? "" : "key"}">${esc(a)}</h2>${quiz ? `<div id="opts"></div><div id="aft"></div>` : `<p class="txt">${esc(b)}</p><div class="grow"></div><div class="nav"><button class="back" ${at ? "" : "disabled"}>${LX("Trước", "Back")}</button><button class="cta">${nextLabel}</button></div>`}`, "bien");
    $(".x").onclick = back;
    if (!quiz) {
      $(".back").onclick = () => { at--; show(); };
      $(".cta").onclick = () => {
        if (!last || mode === "lib") { at++; return show(); }
        markRead(h.id);
        P.scores[key(new Date())] !== undefined ? home() : start();
      };
      return;
    }
    const q = mix(h.hoi[0], h.id);
    q.lua_chon.forEach((t, k) => {
      const e = document.createElement("button"), s = document.createElement("span");
      s.textContent = t; e.append(s); $("#opts").append(e);
      e.onclick = () => {
        const ok = k === q.dap_an; native("haptic")?.postMessage(ok ? "success" : "error");
        [...$("#opts").children].forEach((x, j) => { x.disabled = true; x.className = j === q.dap_an ? "ok" : x === e ? "no" : "hide"; });
        const first = markRead(h.id);
        $("#aft").innerHTML = `<p class="why" role="status"></p><div class="lit">${compass(1, "", 110, "")}<p>${first ? LX("Bạn vừa hoàn thành bài này.", "You just finished this lesson.") : LX("Bài này bạn đã học rồi.", "You already finished this lesson.")}</p></div><button class="cta">${LX("Về hành trình", "Back to the journey")}</button>`;
        $(".why").textContent = q.why;
        $("#aft .cta").onclick = back;
      };
    });
  };
  show();
}

// ---- Đố 5 câu ----
let set, i, res, day, again;
const right = () => res.filter(Boolean).length;
function start() {
  day = key(new Date()); set = pick(day); again = P.scores[day] !== undefined;
  res = again ? [] : [...unfinished(day, set)]; i = res.length;
  i < N ? ask() : end();
}
function ask() {
  const b = BY[set[i].bai];
  paint("run", `<div class="top"><button class="x" aria-label="${LX("Thoát", "Exit")}">×</button><p>${LX(`Câu ${i + 1}/${N}`, `Question ${i + 1}/${N}`)} · ${esc(TN(b.g))}</p>${compass(right() / N, "sm")}</div><h2></h2><div id="opts"></div><div id="aft"></div>`, "bien");
  $("h2").textContent = set[i].cau; $(".x").onclick = home;
  set[i].lua_chon.forEach((t, k) => {
    const e = document.createElement("button"), s = document.createElement("span");
    s.textContent = t; e.append(s); e.onclick = () => answer(k); $("#opts").append(e);
  });
}
function answer(k) {
  const q = set[i], ok = k === q.dap_an;
  res.push(ok);
  if (!again) { P.run = { day, ids: ids(set), res: [...res] }; if (ok) P.dung = (P.dung || 0) + 1; save(); }
  native("haptic")?.postMessage(ok ? "success" : "error");
  [...$("#opts").children].forEach((b, j) => { b.disabled = true; b.className = j === q.dap_an ? "ok" : j === k ? "no" : "hide"; });
  $(".top .art").outerHTML = compass(right() / N, "sm");
  $("#aft").innerHTML = `<p class="why" role="status"></p><button class="cta">${i + 1 < N ? LX("Câu tiếp", "Next question") : LX("Xem kết quả", "See results")}</button>`;
  $(".why").textContent = q.why;
  $("#aft .cta").onclick = () => { ++i < N ? ask() : end(); };
}
function end() {
  const r = right();
  if (!again) { P.streak = P.last === before(day) ? P.streak + 1 : 1; P.best = Math.max(P.best || 0, P.streak); P.last = day; P.scores[day] = r; P.run = null; save(); }
  const h = [LX("La bàn còn tối", "The compass is still dark"), LX("Một kim đã sáng", "One point is lit"), LX("Hai kim đã sáng", "Two points lit"), LX("Hơn nửa la bàn", "More than half lit"), LX("Gần đủ hướng", "Almost every direction"), LX("Đủ năm hướng!", "All five points lit!")][r];
  const sub = again ? LX(`Chơi lại không tính điểm. Điểm hôm nay của bạn là ${P.scores[day]}/${N}.`, `Replays don't count. Your score today is ${P.scores[day]}/${N}.`)
    : LX(`Bạn đúng ${r}/${N} câu.${P.streak > 1 ? ` Chuỗi ${P.streak} ngày.` : ""} Mai có bài mới.`, `You got ${r}/${N} right.${P.streak > 1 ? ` ${P.streak}-day streak.` : ""} A new lesson tomorrow.`);
  paint("end", `<div class="grow"></div>${compass(r / N, "", 230)}<h1 style="margin-top:22px">${h}</h1><p class="sub">${sub}</p><div class="grow"></div><button class="cta">${LX("Rủ bạn cùng học", "Invite a friend")}</button><p id="msg" role="status"></p><button class="link">${LX("Về trang chính", "Home")}</button>`, r > 3 ? "vang" : "dem");
  $(".link").onclick = home;
  $(".cta").onclick = () => chiaSe(LX(`La Bàn Địa Chính Trị ${day.split("-").reverse().join("/")}: mình đúng ${r}/${N} ${res.map(x => x ? "🟨" : "⬛").join("")}. Bài hôm nay: ${lessonOf(day).ten}`, `Geo Compass ${day}: I got ${r}/${N} ${res.map(x => x ? "🟨" : "⬛").join("")}. Today's lesson: ${lessonOf(day).ten}`));
}
async function chiaSe(t) {
  if (native("share")) return native("share").postMessage(t);
  try { await navigator.clipboard.writeText(t); $("#msg").textContent = LX("Đã chép, dán vào tin nhắn để gửi bạn.", "Copied. Paste it into a message to send to a friend."); } catch (e) { $("#msg").textContent = t; }
}

// ---- Sổ tay ----
let so = "eo";
function handbook() {
  tab = "so";
  const T = [["eo", LX("Điểm nghẽn", "Chokepoints")], ["to", LX("Tổ chức", "Organisations")], ["moc", LX("Dòng thời gian", "Timeline")], ["tu", LX("Thuật ngữ", "Glossary")]];
  const V = L === "en" ? "en" : "vi";
  let body = "";
  if (so === "eo") body = SO.eo.map(x => { const [a, b, c, d] = x[V]; return `<div class="fc"><h3>${esc(a)}</h3><p class="meta">${esc(b)}</p><p>${esc(c)}. ${esc(d)}.</p></div>`; }).join("");
  if (so === "to") body = SO.to.map(x => { const [a, y, c, d] = x[V]; return `<div class="fc"><span class="yr">${y}</span><h3>${esc(a)}</h3><p class="meta">${esc(c)}</p><p>${esc(d)}.</p></div>`; }).join("");
  if (so === "moc") body = `<div class="tl">${SO.moc.map(([y, a, b]) => `<div><b>${y}</b>${esc(V === "en" ? b : a)}</div>`).join("")}</div>`;
  if (so === "tu") body = `<dl class="gl">${SO.tu.map(([a, b, c, d]) => `<dt>${esc(V === "en" ? c : a)}</dt><dd>${esc(V === "en" ? d : b)}</dd>`).join("")}</dl>`;
  paint("handbook", `<h1>${LX("Sổ tay", "Handbook")}</h1>
<div style="height:14px"></div><button class="game">${compass(1, "", 50, "")}<span><b>${LX("Xếp dòng thời gian", "Timeline challenge")}</b><small>${P.tl ? LX(`Bạn đã xếp đúng ${P.tl} lượt`, `You have solved ${P.tl} rounds`) : LX("Sắp xếp 4 sự kiện theo đúng thứ tự năm", "Put 4 events in the right order")}</small></span></button>
<div class="tabs" role="group">${T.map(([k, t]) => `<button data-k="${k}" aria-pressed="${so === k}">${t}</button>`).join("")}</div>${body}`, "dem", true);
  document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => { so = b.dataset.k; handbook(); });
  $(".game").onclick = xep;
}
// Trò xếp dòng thời gian: chạm 4 sự kiện từ cũ tới mới
function xep() {
  const V = L === "en" ? 2 : 1, seed = Date.now() + Math.random();
  const pool = SO.moc.slice().sort((a, b) => hash(seed + a[1]) - hash(seed + b[1]));
  const four = []; for (const m of pool) { if (four.length < 4 && !four.some(x => x[0] === m[0])) four.push(m); }
  const order = four.slice().sort((a, b) => a[0] - b[0]);
  let step = 0, miss = 0;
  paint("run", `<div class="top"><button class="x" aria-label="${LX("Đóng", "Close")}">×</button><p>${LX("Xếp dòng thời gian", "Timeline challenge")}</p></div><h2>${LX("Chạm từ sự kiện xảy ra sớm nhất tới muộn nhất", "Tap from the earliest event to the latest")}</h2><div class="ord"></div><p class="hint" role="status"></p><div class="grow"></div><div id="aft"></div>`, "vang");
  $(".x").onclick = handbook;
  four.forEach(m => {
    const e = document.createElement("button");
    e.innerHTML = `<i></i><span></span>`; e.querySelector("span").textContent = m[V];
    e.onclick = () => {
      if (e.classList.contains("ok") || step >= 4) return;
      if (m === order[step]) {
        step++; e.classList.add("ok"); e.querySelector("i").textContent = step;
        const sm = document.createElement("small"); sm.textContent = m[0]; e.querySelector("span").append(sm);
        native("haptic")?.postMessage("light"); $(".hint").textContent = "";
        if (step === 4) {
          if (!miss) { P.tl = (P.tl || 0) + 1; save(); }
          native("haptic")?.postMessage("success");
          $(".hint").textContent = miss ? LX(`Xong, với ${miss} lần chọn nhầm.`, `Done, with ${miss} wrong taps.`) : LX("Chính xác cả bốn!", "All four correct!");
          $("#aft").innerHTML = `<button class="cta">${LX("Lượt mới", "New round")}</button><button class="link">${LX("Về sổ tay", "Back to handbook")}</button>`;
          $("#aft .cta").onclick = xep; $("#aft .link").onclick = handbook;
        }
      } else {
        miss++; e.classList.remove("bad"); void e.offsetWidth; e.classList.add("bad");
        native("haptic")?.postMessage("error");
        $(".hint").textContent = LX("Chưa đúng. Còn sự kiện khác xảy ra sớm hơn.", "Not yet. Another event happened earlier.");
      }
    };
    $(".ord").append(e);
  });
}

// ---- Nhắc nhở, giao diện, thông tin ----
const GIO = [[6, 30], [7, 0], [8, 0], [12, 0], [20, 0], [21, 30]];
const hhmm = (h, m) => window.EN ? `${(h + 11) % 12 + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}` : `${h}:${String(m).padStart(2, "0")}`;
function syncRemind() {
  const t = key(new Date()), r = P.nhac || {};
  native("remind")?.postMessage(JSON.stringify({ on: !!r.on, h: r.h ?? 7, m: r.m ?? 0, title: LX("La Bàn Địa Chính Trị", "Geo Compass"),
    days: [...Array(60)].map((_, n) => LX("Bài hôm nay: ", "Today's lesson: ") + lessonOf(plus(t, n)).ten) }));
}
let nhacMsg = "";
window.nhacKetQua = ok => {
  if (!ok && P.nhac.on) { P.nhac = { ...P.nhac, on: false }; save(); nhacMsg = LX("iPhone chưa cho phép thông báo. Bạn có thể bật trong Cài đặt của iPhone, mục Thông báo của app.", "Notifications are off for this app. You can turn them on in iPhone Settings under this app's Notifications."); }
  if (app.classList.contains("more")) more();
};
const ICONS = window.ICON_OPTS || [["A", "A"], ["B", "B"], ["C", "C"], ["D", "D"], ["E", "E"]];
function more() {
  tab = "them";
  const r = P.nhac;
  paint("more", `<h1>${LX("Cài đặt", "Settings")}</h1>
<section class="box"><div class="row"><p><b>${LX("Nhắc mỗi ngày", "Daily reminder")}</b>${LX("Một thông báo nhỏ kèm tên bài của ngày hôm đó.", "A small notification with that day's lesson title.")}</p><button class="sw" role="switch" aria-checked="${r.on}" aria-label="${LX("Bật nhắc mỗi ngày", "Turn on daily reminder")}"><i></i></button></div>
<div class="chips" ${r.on ? "" : "hidden"}>${GIO.map(([h, m]) => `<button data-h="${h}" data-m="${m}" aria-pressed="${r.h === h && r.m === m}">${hhmm(h, m)}</button>`).join("")}</div><p class="note" role="status">${esc(nhacMsg)}</p></section>
<div class="stats"><div><b>${nRead()}/${BAIS.length}</b>${LX("bài đã học", "lessons learned")}</div><div><b>${P.best || 0}</b>${LX("chuỗi dài nhất", "best streak")}</div><div><b>${P.tl || 0}</b>${LX("lượt xếp đúng", "timelines solved")}</div></div>
<h2>${LX("Giao diện", "Look")}</h2>
<div class="pickrow th">${[["a", LX("Trời đêm", "Night sky")], ["b", LX("Đêm xanh", "Navy night")], ["c", LX("Tối giản", "Minimal dark")]].map(([k, t]) => `<button data-k="${k}" aria-pressed="${(P.theme || "a") === k}"><i class="sw-${k}"></i>${t}</button>`).join("")}</div>
<h2>${LX("Icon trên màn hình chính", "Home screen icon")}</h2>
<div class="pickrow ic">${ICONS.map(([k]) => `<button data-k="${k}" aria-pressed="${(P.icon || window.ICON_PRIMARY) === k}" aria-label="${LX("Icon", "Icon")} ${k}"><img src="icons/${k}.png" alt=""></button>`).join("")}</div>
<button class="devlink">${LX("Ứng dụng khác của gaconlonton", "More apps by gaconlonton")}<span aria-hidden="true">›</span></button>
<h2>${LX("Quyền riêng tư", "Privacy")}</h2>
<p class="plain">${LX("App không thu thập dữ liệu nào. Không cần tài khoản, không có quảng cáo, không kết nối mạng. Tiến độ học chỉ lưu trên iPhone của bạn, xóa app là xóa hết. Lời nhắc là thông báo nội bộ của iPhone, không đi qua máy chủ nào.", "This app collects no data. No account, no ads, no internet connection. Your progress is stored only on your iPhone, and deleting the app deletes it. Reminders are local iPhone notifications and never pass through any server.")}</p>
<h2>${LX("Về app", "About")}</h2>
<p class="plain">${LX("La Bàn Địa Chính Trị, phát triển bởi gaconlonton. Đây là app học kiến thức phổ thông về địa lý, lịch sử và quan hệ quốc tế, trình bày trung lập. App không đưa tin thời sự và không bày tỏ quan điểm chính trị. Số liệu được làm tròn theo các nguồn công khai, có thể thay đổi theo thời gian. Hình minh họa vẽ riêng cho app, không phải bản đồ.", "Geo Compass, made by gaconlonton. This app teaches general knowledge of geography, history and international relations in a neutral way. It does not report news or take political positions. Figures are rounded from public sources and may change over time. Illustrations are drawn for the app and are not maps.")}</p>`, "dem", true);
  $(".sw").onclick = () => { nhacMsg = ""; P.nhac = { ...r, on: !r.on }; save(); syncRemind(); native("haptic")?.postMessage("light"); more(); };
  document.querySelectorAll(".th button").forEach(b => b.onclick = () => { P.theme = b.dataset.k; save(); native("haptic")?.postMessage("light"); more(); });
  document.querySelectorAll(".ic button").forEach(b => b.onclick = () => { P.icon = b.dataset.k; save(); native("icon")?.postMessage(P.icon); more(); });
  document.querySelectorAll(".chips button").forEach(b => b.onclick = () => { P.nhac = { ...P.nhac, h: +b.dataset.h, m: +b.dataset.m }; save(); syncRemind(); more(); });
  $(".devlink").onclick = () => window.gaconDev && gaconDev(false, window.EN);
}

document.addEventListener("visibilitychange", () => { if (!document.hidden) { syncRemind(); if (app.classList.contains("home")) home(); } });
home(); syncRemind();
