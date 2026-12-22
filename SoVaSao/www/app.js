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
  const o = q.lua_chon.map((t, n) => ({ t, ok: n === q.dap_an, h: hash(k + q.id + "|" + n) })).sort((a, b) => a.h - b.h);
  return { ...q, lua_chon: o.map(x => x.t), dap_an: o.findIndex(x => x.ok) };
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
addEventListener("online", flush);

// ---- Hình trăng, f = phần sáng từ 0 tới 1 ----
function moon(f, cls, size) {
  const rx = Math.abs(1 - 2 * f) * 100;
  const lit = f <= 0 ? "M0 0" : f >= 1 ? "M0-100A100 100 0 1 1 0 100A100 100 0 1 1 0-100" : `M0-100A100 100 0 0 1 0 100A${rx} 100 0 0 ${f < .5 ? 0 : 1} 0-100`;
  return `<svg class="art ${cls}" viewBox="-104 -104 208 208" ${size ? `width="${size}" height="${size}"` : ""} role="img" aria-label="Mặt Trăng sáng ${Math.round(f * N)} phần 5"><defs><clipPath id="k"><path d="${lit}"/></clipPath></defs><circle r="100" fill="#2a2560"/><path d="${lit}" fill="#ffe08a"/><g clip-path="url(#k)" fill="#f3c65c"><circle cx="-42" cy="-46" r="17"/><circle cx="38" cy="-58" r="10"/><circle cx="58" cy="-14" r="21"/><circle cx="-8" cy="-14" r="8"/><circle cx="-60" cy="14" r="12"/><circle cx="18" cy="52" r="15"/></g></svg>`;
}

// ---- Màn hình ----
let set, i, res, day, again;
const ids = s => s.map(q => q.id).join();
// Lượt chơi dở chỉ còn giá trị khi bộ câu trong ngày chưa đổi (bản cập nhật có thể thêm câu).
const unfinished = (k, s) => P.run?.day === k && P.run.ids === ids(s) ? P.run.res : [];
const right = () => res.filter(Boolean).length;
function paint(cls, html) { app.className = cls; app.innerHTML = html; scrollTo(0, 0); }

function home() {
  const t = key(new Date()), s = P.scores[t], alive = P.last === t || P.last === before(t);
  const chain = alive && P.streak > 1 ? `Chuỗi ${P.streak} ngày. ` : "";
  const mid = unfinished(t, pick(t)).length;
  const [h, sub, btn, f] = s !== undefined
    ? ["Hẹn trăng<br>ngày mai", `${chain}Hôm nay bạn đúng ${s}/${N} câu.`, "Chơi lại", s / N]
    : ["Năm câu,<br>một vầng trăng", chain ? chain + "Chơi tiếp để giữ chuỗi." : "Đúng càng nhiều, trăng càng tròn.", mid ? `Chơi tiếp câu ${Math.min(mid + 1, N)}` : "Chơi luôn", 1];
  paint("home" + (f > .5 ? " full" : ""), `<h1>${h}</h1><p class="sub">${sub}</p>${moon(f, "big")}<div class="grow"></div><button class="cta">${btn}</button>`);
  $(".cta").onclick = start;
}
function start() {
  day = key(new Date()); set = pick(day); again = P.scores[day] !== undefined;
  res = again ? [] : [...unfinished(day, set)]; i = res.length;
  i < N ? ask() : end();
}
function ask() {
  paint("run", `<div class="top"><button class="x" aria-label="Thoát">×</button>${moon(right() / N, "sm", 60)}</div><h2></h2><div id="opts"></div><div id="aft"></div>`);
  $(".sm").style.margin = 0;
  $("h2").textContent = set[i].cau; $(".x").onclick = home;
  set[i].lua_chon.forEach((t, k) => {
    const b = document.createElement("button"), s = document.createElement("span");
    s.textContent = t; b.append(s); b.onclick = () => answer(k); $("#opts").append(b);
  });
}
function answer(k) {
  const q = set[i], ok = k === q.dap_an;
  res.push(ok);
  if (!again) { P.run = { day, ids: ids(set), res: [...res] }; P.queue = [...P.queue, { cau: q.id, dung: ok }].slice(-200); save(); flush(); }
  native("haptic")?.postMessage(ok ? "success" : "error");
  [...$("#opts").children].forEach((b, j) => { b.disabled = true; b.className = j === q.dap_an ? "ok" : j === k ? "no" : "hide"; });
  $(".top .art").outerHTML = moon(right() / N, "sm", 60); $(".sm").style.margin = 0;
  $("#aft").innerHTML = `<p class="why" role="status"></p><button class="cta">${i + 1 < N ? "Câu tiếp" : "Xem kết quả"}</button>`;
  $(".why").textContent = q.giai_thich;
  $("#aft .cta").onclick = () => { ++i < N ? ask() : end(); };
}
function end() {
  const r = right();
  if (!again) { P.streak = P.last === before(day) ? P.streak + 1 : 1; P.last = day; P.scores[day] = r; P.run = null; save(); }
  const h = ["Trăng còn ngủ", "Trăng lưỡi liềm", "Trăng đang lên", "Trăng sáng rồi", "Gần tròn rồi", "Trăng tròn!"][r];
  const sub = again ? `Chơi lại không tính điểm. Điểm hôm nay của bạn là ${P.scores[day]}/${N}.` : `Bạn đúng ${r}/${N} câu.${P.streak > 1 ? ` Chuỗi ${P.streak} ngày.` : ""} Mai có bộ mới.`;
  paint("end", `<div class="grow"></div>${moon(r / N, "", 230)}<h1 style="margin-top:26px">${h}</h1><p class="sub">${sub}</p><div class="grow"></div><button class="cta">Rủ bạn chơi</button><p id="msg" role="status"></p><button class="link">Về trang chính</button>`);
  $(".link").onclick = home;
  $(".cta").onclick = async () => {
    const t = `Số & Sao đố vui ${day.split("-").reverse().join("/")}: mình đúng ${r}/${N} ${res.map(x => x ? "🟩" : "🟥").join("")}. Bạn thử không?${window.CONFIG?.link ? "\n" + CONFIG.link : ""}`;
    if (native("share")) return native("share").postMessage(t);
    try { await navigator.clipboard.writeText(t); $("#msg").textContent = "Đã chép, dán vào tin nhắn để gửi bạn."; } catch (e) { $("#msg").textContent = t; }
  };
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) { flush(); if (app.classList.contains("home")) home(); } });
home(); flush();
