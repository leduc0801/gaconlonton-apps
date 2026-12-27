"use strict";
// Vũ trụ mỗi ngày (gaconlonton). Mỗi ngày một bài ngắn về vũ trụ, rồi 5 câu đố. Mỗi câu đúng thắp một khúc vành đai của Bé Hành Tinh.
// Không cần mạng, không gửi dữ liệu đi đâu: tiến độ chỉ lưu trên máy.
const KEY = "vutru-moingay", N = 5;
const $ = q => document.querySelector(q), app = $("#app");
const native = name => window.webkit?.messageHandlers?.[name];
const L = window.EN ? "en" : "vi";

// ---- Nội dung theo ngôn ngữ máy ----
const BAIS = BAI.map(b => { const [ten, the, hoi] = b[L]; return { id: b.id, g: b.g, hinh: b.hinh, troi: b.troi, ten, the, hoi: hoi.map((q, k) => ({ id: b.id + "#" + k, bai: b.id, cau: q[0], dung: q[1], sai: [q[2], q[3]], why: q[4] })) }; });
const BY = Object.fromEntries(BAIS.map(b => [b.id, b]));
const QALL = BAIS.flatMap(b => b.hoi);
const FACTS = LA[L];
const NH = g => NHOM[g][L === "en" ? 1 : 0];

// ---- Ngày ----
const key = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
const dayN = k => { const [y, m, d] = k.split("-").map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 864e5); };
const before = k => { const [y, m, d] = k.split("-").map(Number); return key(new Date(y, m - 1, d - 1)); };
const plus = (k, n) => { const [y, m, d] = k.split("-").map(Number); return key(new Date(y, m - 1, d + n)); };
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; };
// Thứ tự bài cố định, xáo một lần cho các nhóm xen kẽ nhau
const ORDER = BAIS.slice().sort((a, b) => hash("thu-tu" + a.id) - hash("thu-tu" + b.id));
const lessonOf = k => ORDER[dayN(k) % ORDER.length];
// 5 câu của ngày: 2 câu của bài hôm nay, 3 câu từ các bài khác
function pick(k) {
  const h = lessonOf(k), pool = QALL.filter(q => q.bai !== h.id).sort((a, b) => hash(k + a.id) - hash(k + b.id));
  return [...h.hoi, ...pool.slice(0, N - h.hoi.length)].map(q => mix(q, k));
}
const mix = (q, k) => {
  const o = [{ t: q.dung, ok: true }, ...q.sai.map(t => ({ t, ok: false }))].map((x, n) => ({ ...x, h: hash(k + q.id + "|" + n) })).sort((a, b) => a.h - b.h);
  return { ...q, lua_chon: o.map(x => x.t), dap_an: o.findIndex(x => x.ok) };
};

// ---- Lưu trên máy ----
let P = { streak: 0, best: 0, last: "", scores: {}, run: null, read: [], dung: 0, nhac: { on: false, h: 7, m: 0 }, theme: "a", icon: "A" };
try { P = { ...P, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch (e) {}
if (!Array.isArray(P.read)) P.read = [];
function save() {
  const s = JSON.stringify(P);
  try { localStorage.setItem(KEY, s); } catch (e) {}
  native("store")?.postMessage(s);
}
const seen = id => P.read.includes(id);
const markRead = id => { if (seen(id)) return false; P.read = [...P.read, id]; save(); return true; };

// ---- Trăng thật tối nay: giờ trăng mới theo thuật toán âm lịch của Hồ Ngọc Đức, giờ Việt Nam ----
function newMoon(k) {
  const T = k / 1236.85, R = Math.PI / 180, S = x => Math.sin(x * R);
  const M = 359.2242 + 29.10535608 * k - 333e-7 * T * T, Ll = 306.0253 + 385.81691806 * k + .0107306 * T * T, F = 21.2964 + 390.67050646 * k - .0016528 * T * T;
  return 2415020.75933 + 29.53058868 * k + 1178e-7 * T * T + 33e-5 * S(166.56 + 132.87 * T)
    + (.1734 - 393e-6 * T) * S(M) + .0021 * S(2 * M) - .4068 * S(Ll) + .0161 * S(2 * Ll) - .0004 * S(3 * Ll) + .0104 * S(2 * F) - .0051 * S(M + Ll) - .0074 * S(M - Ll)
    + .0004 * S(2 * F + M) - .0004 * S(2 * F - M) - .0006 * S(2 * F + Ll) + .001 * S(2 * F - Ll) + .0005 * S(2 * Ll + M) + 278e-6 - 265e-6 * T - 262e-6 * T * T;
}
function moonDay(k) {
  const jd = dayN(k) + 2440588, local = n => Math.floor(newMoon(n) + .5 + 7 / 24);
  let n = Math.floor((jd - 2415021) / 29.530588853) + 1;
  while (local(n) > jd) n--;
  const am = jd - local(n) + 1, tuoi = jd + 1 / 24 - newMoon(n);
  const vong = newMoon(n + 1) - newMoon(n), f = (1 - Math.cos(2 * Math.PI * tuoi / vong)) / 2;
  return { am, f: Math.min(1, Math.max(0, f)), west: tuoi > vong / 2 };
}
const phaseName = (f, west) => f < .04 ? LX("Trăng mới", "New Moon") : f > .96 ? LX("Trăng tròn", "Full Moon")
  : Math.abs(f - .5) < .08 ? (west ? LX("Trăng hạ huyền", "Last quarter") : LX("Trăng thượng huyền", "First quarter"))
  : f < .5 ? (west ? LX("Trăng lưỡi liềm cuối tháng", "Waning crescent") : LX("Trăng lưỡi liềm đầu tháng", "Waxing crescent"))
  : (west ? LX("Trăng khuyết dần", "Waning gibbous") : LX("Trăng gần tròn", "Waxing gibbous"));

// ---- Khung màn hình ----
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
let tab = "nay";
const TABS = { nay: [LX("Hôm nay", "Today"), () => home()], hoc: [LX("Bài học", "Lessons"), () => learn()], them: [LX("Cài đặt", "Settings"), () => more()] };
function paint(cls, html, sky = "tim", bar = false) {
  document.body.className = "sky-" + sky + (bar ? " bar" : "") + " t-" + (P.theme || "a");
  document.documentElement.style.background = { a: "#1f1160", b: "#0c1433", c: "#090d1f" }[P.theme || "a"];
  app.className = cls; app.innerHTML = html; $("#bar").hidden = !bar; scrollTo(0, 0);
  document.querySelectorAll("#bar button").forEach(b => b.setAttribute("aria-current", b.dataset.t === tab ? "page" : "false"));
}
$("#bar").innerHTML = Object.keys(TABS).map(t => `<button data-t="${t}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t]}</svg>${TABS[t][0]}</button>`).join("");
$("#bar").setAttribute("aria-label", LX("Điều hướng", "Navigation"));
document.querySelectorAll("#bar button").forEach(b => b.onclick = () => { tab = b.dataset.t; TABS[tab][1](); });
$("#sky").innerHTML = [...Array(30)].map((_, n) => { const h = hash("sao" + n), z = 2 + h % 3; return `<i style="left:${h % 97}%;top:${(h >>> 8) % 80}%;width:${z}px;height:${z}px;animation-delay:-${(h >>> 16) % 50 / 10}s"></i>`; }).join("") + "<b></b>";

// ---- Hôm nay ----
const ids = s => s.map(q => q.id).join();
const unfinished = (k, s) => P.run?.day === k && P.run.ids === ids(s) ? P.run.res : [];
function home() {
  tab = "nay";
  const t = key(new Date()), h = lessonOf(t), s = P.scores[t], alive = P.last === t || P.last === before(t);
  const chain = alive && P.streak > 1 ? LX(`Chuỗi ${P.streak} ngày. `, `${P.streak}-day streak. `) : "";
  const mid = unfinished(t, pick(t)).length, read = seen(h.id);
  const [title, sub, btn] = s !== undefined
    ? [LX("Hẹn bạn<br>ngày mai", "See you<br>tomorrow"), LX(`${chain}Hôm nay bạn đúng ${s}/${N} câu.`, `${chain}Today you got ${s}/${N} right.`), LX("Đọc lại bài hôm nay", "Read today's lesson again")]
    : [LX("Vũ trụ<br>mỗi ngày", "Space<br>every day"), chain ? chain + LX("Học tiếp để giữ chuỗi.", "Keep going to keep your streak.") : LX("Một bài ngắn, năm câu đố, một vành đai sáng.", "One short lesson, five questions, one glowing ring."),
       mid ? LX(`Đố tiếp câu ${Math.min(mid + 1, N)}`, `Continue from question ${Math.min(mid + 1, N)}`) : read ? LX("Đố nhanh 5 câu", "Quick quiz, 5 questions") : LX("Bắt đầu bài hôm nay", "Start today's lesson")];
  const f = s === undefined ? 1 : s / N, mood = s === undefined ? "cuoi" : s < 2 ? "ngu" : s < 4 ? "cuoi" : "vui";
  paint("home", `<h1>${title}</h1><p class="sub">${sub}</p><div class="grow"></div><button class="say" aria-live="polite"></button><button class="tap" aria-label="${LX("Nghe chuyện lạ khác", "Hear another fun fact")}">${planet(f, "big", 0, mood)}</button>${card(h, true)}<button class="cta go">${btn}</button>`, "tim", true);
  let n = dayN(t);
  const tell = () => { const e = $(".say"); e.innerHTML = `<b>${LX("Bạn có biết?", "Did you know?")}</b><span>${esc(FACTS[n % FACTS.length])}</span>`; e.style.animation = "none"; e.offsetWidth; e.style.animation = ""; };
  tell();
  $(".say").onclick = $(".tap").onclick = () => { n++; tell(); native("haptic")?.postMessage("light"); };
  $(".card").onclick = () => read(h, "day");
  $(".go").onclick = () => s !== undefined ? read(h, "day") : (mid || read) ? start() : read(h, "day");
}

// ---- Bài học ----
const CHOM = [[14, 60], [34, 34], [56, 52], [78, 24], [100, 44], [120, 72], [142, 58], [162, 30], [184, 46], [204, 76], [226, 62], [246, 32], [268, 50], [288, 78], [308, 48], [328, 22]];
function sky() {
  // 40 bài vẽ thành 3 dòng chòm sao nhỏ, mỗi bài một ngôi sao
  const rows = [0, 1, 2].map(r => BAIS.slice(r * 14, r * 14 + 14));
  const n = P.read.filter(id => BY[id]).length;
  return `<svg viewBox="0 0 346 ${rows.length * 70}" role="img" aria-label="${LX(`Đã thắp ${n} trên ${BAIS.length} sao`, `${n} of ${BAIS.length} stars lit`)}">${rows.map((row, r) => {
    const pt = row.map((h, i) => ({ x: CHOM[i % 16][0] + (r % 2) * 8, y: CHOM[(i + r * 5) % 16][1] * .7 + 6 + r * 70, on: seen(h.id) }));
    return pt.slice(1).map((q, i) => `<path d="M${pt[i].x} ${pt[i].y}L${q.x} ${q.y}" stroke="#fff" stroke-width="1.5" opacity="${q.on && pt[i].on ? .8 : .16}"/>`).join("")
      + pt.map(q => q.on ? `<path transform="translate(${q.x} ${q.y})" d="${star5(7)}" fill="#ffd95e" stroke="#ffd95e" stroke-width="3.5" stroke-linejoin="round"/>` : `<circle cx="${q.x}" cy="${q.y}" r="3.5" fill="#fff" opacity=".45"/>`).join("");
  }).join("")}</svg>`;
}
const card = (h, big) => `<button class="card c-${h.troi}${big ? " wide" : ""}" data-id="${h.id}">${tranh(h.hinh)}<span>${big ? `<small>${LX("Bài hôm nay", "Today's lesson")}</small>` : ""}${esc(h.ten)}</span>${seen(h.id) ? `<em>${LX("Đã thắp", "Lit")}</em>` : ""}</button>`;
function learn() {
  tab = "hoc";
  const t = key(new Date()), m = moonDay(t), today = lessonOf(t), n = P.read.filter(id => BY[id]).length, pct = Math.round(m.f * 100);
  paint("learn", `<h1>${LX("Bài học", "Lessons")}</h1>
<section class="chom"><p>${n ? LX(`Bạn đã thắp ${n}/${BAIS.length} ngôi sao`, `You have lit ${n}/${BAIS.length} stars`) : LX("Đọc xong một bài, thắp một ngôi sao", "Finish a lesson to light a star")}</p>${sky()}</section>
${card(today, true)}
<section class="tonight">${moon(m.f, "", 64, m.west, LX("Hình trăng tối nay", "Tonight's Moon"))}<p><b>${LX("Trăng tối nay", "Tonight's Moon")}</b>${phaseName(m.f, m.west)}, ${LX(`sáng ${pct}%, ngày ${m.am} âm lịch`, `${pct}% lit, lunar day ${m.am}`)}</p></section>
${Object.keys(NHOM).map(g => `<h2>${NH(g)}</h2><div class="grid">${BAIS.filter(h => h.g === g && h !== today).map(h => card(h)).join("")}</div>`).join("")}`, "dem", true);
  document.querySelectorAll(".card").forEach(b => b.onclick = () => read(BY[b.dataset.id], b.classList.contains("wide") ? "day" : "lib"));
}
// mode "day": bài hôm nay, xong chuyển sang 5 câu đố. mode "lib": đọc trong thư viện, cuối bài 1 câu đố nhỏ.
function read(h, mode) {
  const n = h.the.length + (mode === "lib" ? 1 : 0), back = mode === "day" ? home : learn; let at = 0;
  const show = () => {
    const quiz = mode === "lib" && at === n - 1, last = at === h.the.length - 1;
    const nextLabel = !last ? LX("Tiếp", "Next") : mode === "day" ? (P.scores[key(new Date())] !== undefined ? LX("Xong", "Done") : LX("Đố nhanh 5 câu", "Quick quiz")) : LX("Đố một câu", "One question");
    const [a, b] = quiz ? [h.hoi[0].cau, ""] : h.the[at];
    paint("read", `<div class="bars" role="img" aria-label="${LX(`Trang ${at + 1} trên ${n}`, `Page ${at + 1} of ${n}`)}">${[...Array(n)].map((_, j) => `<i class="${j <= at ? "on" : ""}"></i>`).join("")}</div><div class="top"><button class="x" aria-label="${LX("Đóng", "Close")}">×</button><p>${esc(h.ten)}</p></div>
${quiz ? "" : `<div class="pic">${tranh(h.hinh)}</div>`}<h2 class="${quiz ? "" : "key"}">${esc(a)}</h2>${quiz ? `<div id="opts"></div><div id="aft"></div>` : `<p class="txt">${esc(b)}</p><div class="grow"></div><div class="nav"><button class="back" ${at ? "" : "disabled"}>${LX("Trước", "Back")}</button><button class="cta">${nextLabel}</button></div>`}`, h.troi);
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
        $("#aft").innerHTML = `<p class="why" role="status"></p><div class="lit"><svg viewBox="-40 -40 80 80" width="110" height="110" aria-hidden="true"><path d="${star5(26)}" fill="#ffd95e" stroke="#ffd95e" stroke-width="12" stroke-linejoin="round"/></svg><p>${first ? LX("Bạn vừa thắp một ngôi sao mới.", "You just lit a new star.") : LX("Ngôi sao này bạn đã thắp rồi.", "You already lit this star.")}</p></div><button class="cta">${LX("Xem bầu trời của bạn", "See your sky")}</button>`;
        $(".why").textContent = q.why;
        $("#aft .cta").onclick = learn;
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
  paint("run", `<div class="top"><button class="x" aria-label="${LX("Thoát", "Exit")}">×</button><p>${LX(`Câu ${i + 1}/${N}`, `Question ${i + 1}/${N}`)}, ${esc(NH(b.g))}</p>${planet(right() / N, "sm", 64, "cuoi")}</div><h2></h2><div id="opts"></div><div id="aft"></div>`, b.troi);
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
  $(".top .art").outerHTML = planet(right() / N, "sm", 64, ok ? "vui" : "ngu");
  $("#aft").innerHTML = `<p class="why" role="status"></p><button class="cta">${i + 1 < N ? LX("Câu tiếp", "Next question") : LX("Xem kết quả", "See results")}</button>`;
  $(".why").textContent = q.why;
  $("#aft .cta").onclick = () => { ++i < N ? ask() : end(); };
}
function end() {
  const r = right();
  if (!again) { P.streak = P.last === before(day) ? P.streak + 1 : 1; P.best = Math.max(P.best || 0, P.streak); P.last = day; P.scores[day] = r; P.run = null; save(); }
  const h = [LX("Vành đai còn tối", "The ring is still dark"), LX("Một khúc đã sáng", "One part is glowing"), LX("Vành đai đang sáng", "The ring is lighting up"), LX("Sáng hơn nửa rồi", "More than half lit"), LX("Gần trọn vòng", "Almost a full ring"), LX("Trọn vòng sáng!", "A full glowing ring!")][r];
  const sub = again ? LX(`Chơi lại không tính điểm. Điểm hôm nay của bạn là ${P.scores[day]}/${N}.`, `Replays don't count. Your score today is ${P.scores[day]}/${N}.`)
    : LX(`Bạn đúng ${r}/${N} câu.${P.streak > 1 ? ` Chuỗi ${P.streak} ngày.` : ""} Mai có bài mới.`, `You got ${r}/${N} right.${P.streak > 1 ? ` ${P.streak}-day streak.` : ""} A new lesson tomorrow.`);
  paint("end", `<div class="grow"></div>${planet(r / N, "", 240, r < 2 ? "ngu" : r < 4 ? "cuoi" : "vui")}<h1 style="margin-top:22px">${h}</h1><p class="sub">${sub}</p><div class="grow"></div><button class="cta">${LX("Rủ bạn cùng học", "Invite a friend")}</button><p id="msg" role="status"></p><button class="link">${LX("Về trang chính", "Home")}</button>`, r > 3 ? "hong" : "tim");
  $(".link").onclick = home;
  $(".cta").onclick = () => chiaSe(LX(`Vũ Trụ Mỗi Ngày ${day.split("-").reverse().join("/")}: mình đúng ${r}/${N} ${res.map(x => x ? "🟨" : "⬛").join("")}. Bài hôm nay: ${lessonOf(day).ten}`, `Space Daily ${day}: I got ${r}/${N} ${res.map(x => x ? "🟨" : "⬛").join("")}. Today's lesson: ${lessonOf(day).ten}`));
}
async function chiaSe(t) {
  if (native("share")) return native("share").postMessage(t);
  try { await navigator.clipboard.writeText(t); $("#msg").textContent = LX("Đã chép, dán vào tin nhắn để gửi bạn.", "Copied. Paste it into a message to send to a friend."); } catch (e) { $("#msg").textContent = t; }
}

// ---- Nhắc nhở và thông tin ----
const GIO = [[6, 30], [7, 0], [8, 0], [12, 0], [20, 0], [21, 30]];
const hhmm = (h, m) => window.EN ? `${(h + 11) % 12 + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}` : `${h}:${String(m).padStart(2, "0")}`;
// Gửi lịch nhắc 60 ngày tới cho iPhone, mỗi ngày ghi tên bài của ngày đó
function syncRemind() {
  const t = key(new Date()), r = P.nhac || {};
  native("remind")?.postMessage(JSON.stringify({ on: !!r.on, h: r.h ?? 7, m: r.m ?? 0, title: LX("Vũ Trụ Mỗi Ngày", "Space Daily"),
    days: [...Array(60)].map((_, n) => LX("Bài hôm nay: ", "Today's lesson: ") + lessonOf(plus(t, n)).ten) }));
}
let nhacMsg = "";
window.nhacKetQua = ok => {
  if (!ok && P.nhac.on) { P.nhac = { ...P.nhac, on: false }; save(); nhacMsg = LX("iPhone chưa cho phép thông báo. Bạn có thể bật trong Cài đặt > Vũ Trụ > Thông báo.", "Notifications are off for this app. You can turn them on in Settings > Space Daily > Notifications."); }
  if (app.classList.contains("more")) more();
};
function more() {
  tab = "them";
  const r = P.nhac, n = P.read.filter(id => BY[id]).length;
  paint("more", `<h1>${LX("Cài đặt", "Settings")}</h1>
<section class="box"><div class="row"><p><b>${LX("Nhắc mỗi ngày", "Daily reminder")}</b>${LX("Một thông báo nhỏ kèm tên bài của ngày hôm đó.", "A small notification with that day's lesson title.")}</p><button class="sw" role="switch" aria-checked="${r.on}" aria-label="${LX("Bật nhắc mỗi ngày", "Turn on daily reminder")}"><i></i></button></div>
<div class="chips" ${r.on ? "" : "hidden"}>${GIO.map(([h, m]) => `<button data-h="${h}" data-m="${m}" aria-pressed="${r.h === h && r.m === m}">${hhmm(h, m)}</button>`).join("")}</div><p class="note" role="status">${esc(nhacMsg)}</p></section>
<section class="stats"><div><b>${n}/${BAIS.length}</b>${LX("bài đã đọc", "lessons read")}</div><div><b>${P.best || 0}</b>${LX("chuỗi dài nhất", "best streak")}</div><div><b>${P.dung || 0}</b>${LX("câu trả lời đúng", "right answers")}</div></section>
<h2>${LX("Giao diện", "Look")}</h2>
<div class="pickrow th">${[["a", LX("Tím đêm", "Night purple")], ["b", LX("Đêm xanh", "Navy night")], ["c", LX("Tối giản", "Minimal dark")]].map(([k, t]) => `<button data-k="${k}" aria-pressed="${(P.theme || "a") === k}"><i class="sw-${k}"></i>${t}</button>`).join("")}</div>
<h2>${LX("Icon trên màn hình chính", "Home screen icon")}</h2>
<div class="pickrow ic">${[["A", LX("Kính mờ", "Glass")], ["B", LX("Nét vàng", "Gold line")], ["C", LX("Phẳng sáng", "Bright")]].map(([k, t]) => `<button data-k="${k}" aria-pressed="${(P.icon || "A") === k}"><img src="icons/${k}.png" alt="">${t}</button>`).join("")}</div>
<h2>${LX("Quyền riêng tư", "Privacy")}</h2>
<p class="plain">${LX("App không thu thập dữ liệu nào. Không cần tài khoản, không có quảng cáo, không kết nối mạng. Tiến độ học chỉ lưu trên iPhone của bạn, xóa app là xóa hết. Lời nhắc là thông báo nội bộ của iPhone, không đi qua máy chủ nào.", "This app collects no data. No account, no ads, no internet connection. Your progress is stored only on your iPhone, and deleting the app deletes it. Reminders are local iPhone notifications and never pass through any server.")}</p>
<h2>${LX("Về app", "About")}</h2>
<p class="plain">${LX("Vũ Trụ Mỗi Ngày, phát triển bởi gaconlonton. Nội dung viết lại từ loạt bài thiên văn mỗi ngày của gaconlonton, hình minh họa vẽ riêng cho app.", "Space Daily, made by gaconlonton. Lessons are adapted from gaconlonton's daily astronomy series, with illustrations drawn for the app.")}</p>`, "dem", true);
  $(".sw").onclick = () => { nhacMsg = ""; P.nhac = { ...r, on: !r.on }; save(); syncRemind(); native("haptic")?.postMessage("light"); more(); };
  document.querySelectorAll(".th button").forEach(b => b.onclick = () => { P.theme = b.dataset.k; save(); native("haptic")?.postMessage("light"); more(); });
  document.querySelectorAll(".ic button").forEach(b => b.onclick = () => { P.icon = b.dataset.k; save(); native("icon")?.postMessage(P.icon); more(); });
  document.querySelectorAll(".chips button").forEach(b => b.onclick = () => { P.nhac = { ...P.nhac, h: +b.dataset.h, m: +b.dataset.m }; save(); syncRemind(); more(); });
}

document.addEventListener("visibilitychange", () => { if (!document.hidden) { syncRemind(); if (app.classList.contains("home")) home(); else if (app.classList.contains("learn")) learn(); } });
home(); syncRemind();
