"use strict";
// Đua hạng và hội nhóm. Đăng nhập bằng mã gửi qua email; máy chủ chấm điểm (hàm dua_* trên Supabase, xem may-chu/dua_hang.sql).
// Nạp trước app.js, dùng chung P, save, paint, $, esc, native, star5 của app khi chạy.
const HANG = (() => {
  const band = (a, b) => { const x = y => Math.sqrt(1e4 - y * y).toFixed(1); return `M-${x(a)} ${a}L${x(a)} ${a}A100 100 0 0 1 ${x(b)} ${b}L-${x(b)} ${b}A100 100 0 0 1 -${x(a)} ${a}Z`; };
  const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const rays = [...Array(12)].map((_, n) => { const p = (a, r) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`, a = n * Math.PI / 6; return `M${p(a - .16, 96)}L${p(a, 142)}L${p(a + .16, 96)}Z`; }).join("");
  return [
    { ten: LX("Mặt Trăng","Moon"), ngan: LX("Trăng","Moon"), troi: "tim", c: "#ffe08a", m: "#f3c65c", s: "#e0a93f", d: dot(-42, -46, 17) + dot(38, -58, 10) + dot(50, -10, 21) + dot(-60, 14, 12) + dot(10, 52, 15) },
    { ten: LX("Sao Hỏa","Mars"), ngan: LX("Hỏa","Mars"), troi: "hong", c: "#ff8a5c", m: "#f2703f", s: "#d9482a", d: "M-78 -30C-50 -50 -20 -22 10 -34S50 -20 30 -6S-70 -4 -78 -30ZM-30 40C0 26 40 34 58 50S0 74 -30 40Z" + dot(-52, 30, 9) },
    { ten: LX("Trái Đất","Earth"), ngan: LX("Trái Đất","Earth"), troi: "dem", c: "#5cbcff", m: "#5fdc9f", s: "#1f6fd0", d: "M-70 -52C-40 -84 0 -80 4 -58S-24 -34 -22 -14S-44 14 -56 -6S-84 -30 -70 -52ZM-20 22C4 8 28 24 22 46S-2 84 -12 70S-34 34 -20 22ZM40 -50C60 -58 78 -34 82 -10S50 12 44 -8S28 -40 40 -50Z" },
    { ten: LX("Sao Thổ","Saturn"), ngan: LX("Thổ","Saturn"), troi: "bien", c: "#ffc861", m: "#f2ab45", s: "#c97f2a", ring: "#fff0c2", d: band(-46, -26) + band(34, 50) },
    { ten: LX("Sao Mộc","Jupiter"), ngan: LX("Mộc","Jupiter"), troi: "xanh", c: "#ffd3b0", m: "#e0895a", s: "#b9653c", d: band(-58, -36) + band(-12, 4) + band(28, 52) + dot(34, 20, 15) },
    { ten: LX("Mặt Trời","Sun"), ngan: LX("Mặt Trời","Sun"), troi: "cam", c: "#ffc02e", m: "#ffe07a", s: "#ff8d1a", rays, d: dot(-20, -20, 54) },
  ];
})();
const hanh = (h, z, cls = "") => {
  const t = HANG[h - 1], r = d => t.ring ? d : "";
  return `<svg class="${cls}" ${z ? `width="${z}" height="${z}"` : ""} viewBox="-150 -150 300 300" aria-hidden="true">${t.rays ? `<path d="${t.rays}" fill="${t.c}" opacity=".5"/>` : ""}${r(`<ellipse rx="146" ry="36" fill="none" stroke="${t.ring}" stroke-width="15" transform="rotate(-18)"/>`)}<circle r="100" fill="${t.c}"/><path d="${t.d}" fill="${t.m}"/><path d="M0-100A100 100 0 0 1 0 100A134 134 0 0 0 0-100" fill="${t.s}" opacity=".5"/>${r(`<path d="M-146 0A146 36 0 0 0 146 0" fill="none" stroke="${t.ring}" stroke-width="15" transform="rotate(-18)"/>`)}</svg>`;
};
const KIEU = ["Hội", "Đội", "Xóm", "Biệt đội"], BIEU = ["Thỏ Ngọc", "Sao Băng", "Cú Đêm", "Số Pi", "Tên Lửa", "Cầu Vồng", "Mèo Mun", "Gió Mùa"];
const MAU = ["#ff9cc0", "#6fd0ff", "#8ae896", "#c6adff", "#ffbd73", "#ff9477", "#ffe066"];
const LOI = {
  mang: LX("Không kết nối được. Bạn kiểm tra mạng rồi thử lại nhé.","Could not connect. Please check your internet and try again."), ten_sai: LX("Tên dài 1 đến 16 ký tự, chỉ gồm chữ, số và dấu cách.","Names are 1 to 16 characters, using only letters, numbers and spaces."), ten_xau: LX("Tên này không dùng được, bạn chọn tên khác nhé.","That name can't be used. Please pick another."),
  khong_co_nhom: LX("Không tìm thấy nhóm. Bạn kiểm tra lại mã nhé.","Group not found. Please check the code."), nhom_day: LX("Nhóm đã đủ 30 người.","This group already has 30 people."), cham_lai: LX("Bạn vừa tạo nhóm xong, chờ một chút nhé.","You just made a group. Please wait a moment."),
  bi_khoa: LX("Tài khoản này đang bị khóa. Bạn nhắn kênh TikTok @gaconlonton0801 để được xem lại.","This account is locked. Message the TikTok channel @gaconlonton0801 to ask for a review."), ma: LX("Mã không đúng hoặc đã hết hạn.","The code is wrong or has expired."), nhieu: LX("Bạn thử hơi nhanh. Chờ một phút rồi thử lại nhé.","That was a bit fast. Wait a minute and try again."), ra: LX("Phiên đăng nhập đã hết, bạn đăng nhập lại nhé.","Your sign-in has expired. Please sign in again."),
};
const loi = e => LOI[e.message] || LX("Có lỗi, bạn thử lại sau nhé.","Something went wrong. Please try again later.");
const nhanhDua = t => Math.max(0, 5 - Math.max(0, Math.ceil((t - 5) / 3)));

const DUA = {
  x: null, R: null, muc: "hang", dem: 0,
  // ---- Kết nối ----
  async goi(path, body, token) {
    const C = window.CONFIG, stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000);
    let r, d;
    try {
      r = await fetch(C.url + path, { method: "POST", signal: stop.signal, headers: { apikey: C.key, "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) }, body: JSON.stringify(body) });
      d = await r.text();
    } catch (e) { throw new Error("mang"); } finally { clearTimeout(t); }
    try { d = d ? JSON.parse(d) : null; } catch (e) { d = null; }
    if (r.ok) return d;
    if (r.status >= 500) throw new Error("mang");
    const e = new Error(r.status === 429 ? "nhieu" : d?.message || d?.msg || d?.error_code || "loi"); e.status = r.status; throw e;
  },
  // Tài khoản dành cho người duyệt của Apple (không nhận được thư): không gửi mã, máy chủ kiểm tra mã cố định của riêng tài khoản đó.
  duyet() { return !!window.CONFIG?.duyet && this.email === CONFIG.duyet; },
  async guiMa() { if (!this.duyet()) await this.goi("/auth/v1/otp", { email: this.email, create_user: true }); },
  xetMa(ma) { return this.duyet() ? this.goi("/auth/v1/token?grant_type=password", { email: this.email, password: ma }) : this.goi("/auth/v1/verify", { type: "email", email: this.email, token: ma }); },
  luuPhien(s) { P.acc = { ...P.acc, at: s.access_token, rt: s.refresh_token, het: Date.now() + s.expires_in * 1000, email: s.user?.email || P.acc?.email }; save(); },
  thoat() { P.acc = null; P.cho = []; this.x = this.R = null; save(); },
  doi: null,
  async token(moi) {
    if (!P.acc) throw new Error("ra");
    if (!moi && P.acc.het - Date.now() > 60000) return P.acc.at;
    this.doi ||= this.goi("/auth/v1/token?grant_type=refresh_token", { refresh_token: P.acc.rt }).then(s => this.luuPhien(s))
      .catch(e => { if (e.status && e.message !== "nhieu") { this.thoat(); throw new Error("ra"); } throw new Error(e.status ? "nhieu" : "mang"); }).finally(() => { this.doi = null; });
    await this.doi; return P.acc.at;
  },
  async rpc(ten, body = {}) {
    try { return await this.goi("/rest/v1/rpc/" + ten, body, await this.token()); }
    catch (e) { if (e.status !== 401) throw e; return this.goi("/rest/v1/rpc/" + ten, body, await this.token(true)); }
  },
  async tai() { const x = await this.rpc("dua_xem"); P.acc.vao = !x.moi; save(); return this.x = x; },

  // ---- Lượt chơi tính hạng: câu trả lời xếp hàng trong P.cho, mất mạng thì gửi lại sau ----
  gui() {
    return this.dang ||= (async () => {
      while (P.acc && P.cho?.length) {
        const c = P.cho[0];
        try { await this.R?.mo; const k = await this.rpc("dua_tra", { p_ngay: c.ngay, p_i: c.i, p_chon: c.chon, p_giay: c.giay }); if (this.R?.ngay === c.ngay) this.R.diem = k.diem, this.R.nhanh = k.nhanh; }
        catch (e) { if (["mang", "nhieu"].includes(e.message)) throw e; }
        if (P.cho?.[0] === c) { P.cho.shift(); save(); }
      }
    })().finally(() => { this.dang = null; });
  },
  // Trả về true nếu lượt hôm nay tính hạng. set, res trong app được chỉnh theo máy chủ.
  async vaoLuot() {
    this.R = null;
    if (!P.acc?.vao || again) return;
    await this.gui();
    const x = await this.tai(), l = await this.rpc("dua_choi", { p_cau: set.map(q => q.id) });
    const cau = l.cau.map(id => QS.find(q => q.id === id));
    if (l.kq.length >= N || cau.some(q => !q) || (res.length && res.length !== l.kq.length)) return;
    set = cau.map(q => mix(q, day)); res = [...l.kq]; i = res.length;
    this.R = { ngay: l.ngay, diem: l.diem, nhanh: l.nhanh, truoc: x.bang.findIndex(r => r.toi) + 1, mo: null };
  },
  hoi() {
    if (!this.R) return;
    const R = this.R; R.t0 = Date.now(); R.mo = this.rpc("dua_mo", { p_ngay: R.ngay, p_i: i }).catch(() => {});
    $(".top").insertAdjacentHTML("afterend", `<div class="dua-gio"><i><b></b></i><span></span></div>`);
    const ve = () => {
      const s = $(".dua-gio span"); if (!s || R.t0 === null) return clearInterval(R.k);
      const t = (Date.now() - R.t0) / 1000, n = nhanhDua(t);
      s.textContent = n ? `nhanh +${n}` : LX("cứ từ từ","take your time"); $(".dua-gio b").style.width = Math.max(0, Math.min(100, 100 - (t - 5) / 15 * 100)) + "%";
    };
    clearInterval(R.k); ve(); R.k = setInterval(ve, 200);
  },
  tra(k, ok) {
    const R = this.R; if (!R) return;
    const t = (Date.now() - R.t0) / 1000, d = ok ? 10 + nhanhDua(t) + (i === N - 1 && right() === N ? 10 : 0) : 0;
    R.t0 = null; clearInterval(R.k);
    $(".dua-gio span").textContent = LX(`+${d} điểm`,`+${d} points`); $(".dua-gio b").style.width = ok ? nhanhDua(t) / 5 * 100 + "%" : "0";
    P.cho = [...(P.cho || []), { ngay: R.ngay, i, chon: set[i].goc[k], giay: Math.round(t * 10) / 10 }]; save();
    this.gui().catch(() => {});
  },
  async ketQua() {
    const R = this.R, lan = ++this.dem;
    paint("dua end", LX(`<div class="grow"></div><p class="sub">Đang tính điểm…</p><div class="grow"></div>`,`<div class="grow"></div><p class="sub">Working out your points…</p><div class="grow"></div>`), "tim");
    try {
      await this.gui(); const x = await this.tai(); if (lan !== this.dem) return;
      const h = x.bang.findIndex(r => r.toi) + 1, v = R.truoc ? R.truoc - h : 0, dung = right() * 10;
      paint("dua end", LX(`<div class="grow"></div><p class="dua-so">+${R.diem}</p><h1>${v > 0 ? `Bạn vượt ${v} người` : R.truoc ? "Giữ vững vị trí" : "Bạn vào đường đua"}</h1><p class="sub">${h ? `Đang thứ ${h} hạng ${HANG[x.hang - 1].ten}.` : ""}${P.streak > 1 ? ` Chuỗi ${P.streak} ngày.` : ""}</p>
<div class="dua-cong"><p><b>${dung}</b>đúng ${right()}/${N}</p><p><b>${R.nhanh}</b>trả lời nhanh</p><p><b>${R.diem - dung - R.nhanh}</b>trọn 5 câu</p></div><div class="grow"></div><button class="cta">Xem bảng hạng</button><button class="link">Rủ bạn chơi</button><p id="msg" role="status"></p>`,`<div class="grow"></div><p class="dua-so">+${R.diem}</p><h1>${v > 0 ? `You passed ${v} people` : R.truoc ? "You held your place" : "You joined the race"}</h1><p class="sub">${h ? `Now ${ordE(h)} in the ${HANG[x.hang - 1].ten} league.` : ""}${P.streak > 1 ? ` ${P.streak}-day streak.` : ""}</p>
<div class="dua-cong"><p><b>${dung}</b>right ${right()}/${N}</p><p><b>${R.nhanh}</b>quick answers</p><p><b>${R.diem - dung - R.nhanh}</b>all 5 right</p></div><div class="grow"></div><button class="cta">See the table</button><button class="link">Invite a friend</button><p id="msg" role="status"></p>`), HANG[x.hang - 1].troi);
      $(".cta").onclick = () => { tab = "hang"; this.muc = "hang"; rank(); }; $(".link").onclick = () => chiaSe(ketQuaChu());
    } catch (e) {
      if (lan !== this.dem) return;
      paint("dua end", LX(`<div class="grow"></div><h1>Đúng ${right()}/${N} câu</h1><p class="sub">${e.message === "mang" ? "Mất mạng nên điểm chưa gửi được. App sẽ tự gửi lại khi có mạng." : loi(e)}</p><div class="grow"></div><button class="cta">Gửi lại</button><button class="link">Về trang chính</button>`,`<div class="grow"></div><h1>${right()}/${N} right</h1><p class="sub">${e.message === "mang" ? "No internet, so your points haven't been sent yet. The app will send them when you're back online." : loi(e)}</p><div class="grow"></div><button class="cta">Send again</button><button class="link">Home</button>`), "tim");
      $(".cta").onclick = () => this.ketQua(); $(".link").onclick = home;
    }
  },
  // Không nối được máy chủ lúc bắt đầu: người chơi tự chọn, vì lượt đầu trong ngày mới tính hạng.
  hong(e) {
    paint("dua end", LX(`<div class="grow"></div>${moon(.3, "", 170, "ngu")}<h1 style="margin-top:22px">Chưa vào được đường đua</h1><p class="sub">${loi(e)}</p><div class="grow"></div><button class="cta">Thử lại</button><button class="link">Chơi không tính hạng</button>`,`<div class="grow"></div>${moon(.3, "", 170, "ngu")}<h1 style="margin-top:22px">Couldn't join the race</h1><p class="sub">${loi(e)}</p><div class="grow"></div><button class="cta">Try again</button><button class="link">Play without ranking</button>`), "tim");
    $(".cta").onclick = () => start(); $(".link").onclick = () => start(true);
  },

  // ---- Màn đăng nhập ----
  form(html, sky, act, back) {
    this.dem++;
    paint("dua form", (back ? LX(`<div class="top"><button class="x" aria-label="Quay lại">×</button></div>`,`<div class="top"><button class="x" aria-label="Back">×</button></div>`) : "") + html, sky, !back);
    if (back) $(".x").onclick = back;
    const f = $("form"), b = f.querySelector(".cta"), l = f.querySelector(".dua-loi"), nhac = l.textContent;
    f.onsubmit = async e => { e.preventDefault(); if (b.disabled) return; b.disabled = true; l.textContent = nhac; try { await act(f); } catch (x) { l.textContent = loi(x); l.classList.add("sai"); if (x.message === "ra") this.man(); } b.disabled = false; };
  },
  dangKy() {
    this.form(LX(`<div class="dua-hanh">${hanh(2, 0)}</div><h1>Vào đua hạng</h1><p class="sub">Lập nhóm với bạn bè, leo hạng mỗi tuần.</p>
<form novalidate><label for="dua-email">Email của bạn</label><input id="dua-email" type="email" autocomplete="email" autocapitalize="none" placeholder="ten@email.com" value="${esc(this.email || "")}"><p class="dua-loi" role="status">Không cần mật khẩu. Người chơi khác không thấy email.</p><button class="cta">Gửi mã đăng nhập</button></form>
<div class="grow"></div><button class="dua-phu">Chơi ẩn danh cho vui</button><p class="dua-nho">Chỉ trả lời câu hỏi, không tính hạng và không vào nhóm.</p><button class="link d-rieng">Quyền riêng tư</button>`,`<div class="dua-hanh">${hanh(2, 0)}</div><h1>Join the league</h1><p class="sub">Make a group with friends and climb the leagues each week.</p>
<form novalidate><label for="dua-email">Your email</label><input id="dua-email" type="email" autocomplete="email" autocapitalize="none" placeholder="name@email.com" value="${esc(this.email || "")}"><p class="dua-loi" role="status">No password needed. Other players can't see your email.</p><button class="cta">Send sign-in code</button></form>
<div class="grow"></div><button class="dua-phu">Play anonymously for fun</button><p class="dua-nho">Just answer questions, with no ranking and no group.</p><button class="link d-rieng">Privacy</button>`), "hong", async f => {
      this.email = f.querySelector("input").value.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(this.email)) { f.querySelector(".dua-loi").textContent = LX("Email chưa đúng, bạn kiểm tra lại nhé.","That email doesn't look right. Please check it."); return; }
      await this.guiMa(); this.nhapMa();
    });
    $(".dua-phu").onclick = () => { tab = "choi"; start(); }; $(".d-rieng").onclick = () => this.rieng(() => this.dangKy());
  },
  nhapMa() {
    this.form(LX(`<h1>Nhập mã trong email</h1><p class="sub">Mã 6 số đã gửi tới ${esc(this.email)}. Nếu chưa thấy, bạn xem cả hộp thư rác.</p><form novalidate><label for="dua-ma" class="an">Mã 6 số</label><input id="dua-ma" class="ma" inputmode="numeric" autocomplete="one-time-code" maxlength="6"><p class="dua-loi" role="status"></p><button class="cta">Tiếp tục</button></form><button class="link">Gửi lại mã</button>`,`<h1>Enter the code from your email</h1><p class="sub">A 6-digit code was sent to ${esc(this.email)}. If you can't see it, check your spam folder too.</p><form novalidate><label for="dua-ma" class="an">6-digit code</label><input id="dua-ma" class="ma" inputmode="numeric" autocomplete="one-time-code" maxlength="6"><p class="dua-loi" role="status"></p><button class="cta">Continue</button></form><button class="link">Send code again</button>`), "hong", async f => {
      const token = f.querySelector("input").value.replace(/\D/g, "");
      if (token.length !== 6) throw new Error("ma");
      let s; try { s = await this.xetMa(token); } catch (e) { throw e.status && e.message !== "nhieu" ? new Error("ma") : e; }
      this.luuPhien(s); const x = await this.tai(); x.moi ? this.datTen() : rank();
    }, () => this.dangKy());
    $("#dua-ma").focus();
    $(".link").onclick = async () => { const l = $(".dua-loi"); try { await this.guiMa(); l.textContent = LX("Đã gửi mã mới.","A new code has been sent."); } catch (e) { l.textContent = loi(e); } };
  },
  datTen() {
    const cu = P.acc?.vao;
    this.form(LX(`<h1>${cu ? "Đổi tên" : "Bạn bè gọi bạn là gì?"}</h1><p class="sub">Chỉ người cùng nhóm thấy tên này. Trên bảng hạng chung, app dùng một biệt danh.</p><form novalidate><label for="dua-ten" class="an">Tên của bạn</label><input id="dua-ten" maxlength="16" autocomplete="nickname" value="${esc(this.x?.ten || "")}"><p class="dua-loi" role="status"></p><button class="cta">${cu ? "Lưu" : "Bắt đầu đua"}</button></form>`,`<h1>${cu ? "Change name" : "What do your friends call you?"}</h1><p class="sub">Only your group sees this name. On the main table, the app uses a nickname.</p><form novalidate><label for="dua-ten" class="an">Your name</label><input id="dua-ten" maxlength="16" autocomplete="nickname" value="${esc(this.x?.ten || "")}"><p class="dua-loi" role="status"></p><button class="cta">${cu ? "Save" : "Start racing"}</button></form>`), "hong", async f => {
      await this.rpc("dua_vao", { p_ten: f.querySelector("input").value }); await this.tai(); cu ? this.taiKhoan() : rank();
    }, cu ? () => this.taiKhoan() : home);
  },

  // ---- Màn chính ----
  async man() {
    if (!P.acc) return this.dangKy();
    const lan = ++this.dem;
    if (this.x && !this.x.moi) this.ve(); else paint("dua", LX(`<h1>Đua hạng</h1><p class="sub">Đang tải…</p>`,`<h1>League</h1><p class="sub">Loading…</p>`), "tim", true);
    try {
      await this.gui(); await this.tai();
      if (lan !== this.dem || tab !== "hang" || !app.classList.contains("dua") || $("form")) return;
      if (this.x.moi) return this.datTen();
      this.x.het ? this.hetTuan() : this.ve();
    } catch (e) {
      if (lan !== this.dem || tab !== "hang") return;
      if (e.message === "ra") return this.dangKy();
      if (this.x) return this.noi(loi(e));
      paint("dua", LX(`<h1>Đua hạng</h1><p class="sub">${loi(e)}</p><div class="grow"></div><button class="cta">Thử lại</button>`,`<h1>League</h1><p class="sub">${loi(e)}</p><div class="grow"></div><button class="cta">Try again</button>`), "tim", true); $(".cta").onclick = () => this.man();
    }
  },
  ve() {
    const x = this.x, y = scrollY, m = this.muc, cu = app.classList.contains("dua");
    const seg = LX(`<div class="dua-seg">${[["hang", "Hạng"], ["nhom", "Nhóm tôi"], ["dau", "Đấu nhóm"]].map(([k, n]) => `<button data-m="${k}" aria-pressed="${k === m}">${n}</button>`).join("")}</div>`,`<div class="dua-seg">${[["hang", "League"], ["nhom", "My group"], ["dau", "Group battle"]].map(([k, n]) => `<button data-m="${k}" aria-pressed="${k === m}">${n}</button>`).join("")}</div>`);
    paint("dua", seg + { hang: () => this.veHang(x), nhom: () => this.veNhom(x), dau: () => this.veDau(x) }[m](), m === "hang" ? HANG[x.hang - 1].troi : m === "nhom" ? "hong" : "xanh", true);
    if (cu) scrollTo(0, y);
    document.querySelectorAll(".dua-seg button").forEach(b => b.onclick = () => { this.muc = b.dataset.m; this.ve(); scrollTo(0, 0); });
    const on = (s, f) => { const e = $(s); if (e) e.onclick = f; };
    on(".d-tk", () => this.taiKhoan()); on(".d-luat", () => this.luat()); on(".d-choi", () => { tab = "choi"; start(); });
    on(".d-tao", () => this.taoNhom()); on(".d-nhap", () => this.vaoNhom());
    on(".d-moi", () => chiaSe(LX(`Vào ${x.nhom.ten} thi đố vui với mình nhé. Mở app Đố Sao, mục Đua hạng, nhập mã ${x.nhom.ma}.${window.CONFIG?.link ? "\n" + CONFIG.link : ""}`,`Join ${x.nhom.ten} for a quiz with me. Open the Đố Sao app, go to League and enter the code ${x.nhom.ma}.${window.CONFIG?.link ? "\n" + CONFIG.link : ""}`)));
    document.querySelectorAll(".d-them").forEach(b => b.onclick = () => this.chon(x.nhom.tv[b.dataset.n]));
  },
  dong: (r, n, giua, cuoi = "") => `<li class="${r.toi ? "toi" : ""}"><span class="thu">${n + 1}</span><svg width="34" height="34" viewBox="-104 -104 208 208" aria-hidden="true"><circle r="100" fill="${r.toi ? "#24104f" : MAU[n % 7]}"/><circle cx="-34" cy="-30" r="22" fill="#fff" opacity=".45"/></svg><div>${giua}</div><b>${r.d}</b>${cuoi}</li>`,
  veHang(x) {
    const t = HANG[x.hang - 1], n = x.bang.length, h = x.bang.findIndex(r => r.toi) + 1, k = x.doi, con = x.con === 1 ? LX("hết hôm nay là chốt","it closes at the end of today") : LX(`còn ${x.con} ngày`,`${x.con} days left`);
    const dong = (a, g) => LX(`<ul class="dua-ds">${x.bang.slice(a, g).map((r, j) => this.dong(r, a + j, `${esc(r.n)}${r.toi ? " (bạn)" : ""}`)).join("")}</ul>`,`<ul class="dua-ds">${x.bang.slice(a, g).map((r, j) => this.dong(r, a + j, `${esc(r.n)}${r.toi ? " (you)" : ""}`)).join("")}</ul>`);
    const xuong = k && x.hang > 1 ? k : 0, len = x.hang < 6 ? k : 0, choi = P.scores[key(new Date())] === undefined;
    return LX(`<div class="dua-hanh">${hanh(x.hang, 0)}</div><h1>${t.ten}</h1><p class="sub">${h ? `Bạn đang thứ ${h}, ${con}` : choi ? "Chơi 5 câu hôm nay để vào bảng tuần này." : "Hôm nay bạn đã chơi rồi. Từ ngày mai, mỗi lượt đều tính điểm."}</p>
<div class="dua-nut"><button class="d-luat">Cách tính điểm</button><button class="d-tk">Tài khoản</button></div>
<div class="dua-bac">${HANG.map((q, j) => `<p class="${j + 1 === x.hang ? "day" : ""}">${hanh(j + 1, 44)}${q.ngan}</p>`).join("")}</div>
${!h && choi ? `<button class="cta d-choi">Chơi ngay</button>` : ""}
${n ? (k ? (len ? `<h2>${len} người đầu lên ${HANG[x.hang].ten}</h2>` + dong(0, len) + `<h2></h2>` : "") + dong(len, n - xuong) + (xuong ? `<h2>${xuong} người cuối về ${HANG[x.hang - 2].ten}</h2>` + dong(n - xuong, n) : "")
        : (x.hang < 6 ? `<h2>Đạt 250 điểm là lên ${HANG[x.hang].ten}</h2>` : `<h2></h2>`) + dong(0, n)) : ""}`,`<div class="dua-hanh">${hanh(x.hang, 0)}</div><h1>${t.ten}</h1><p class="sub">${h ? `You are ${ordE(h)}, ${con}` : choi ? "Play 5 questions today to get on this week's table." : "You have already played today. From tomorrow, every round counts."}</p>
<div class="dua-nut"><button class="d-luat">How points work</button><button class="d-tk">Account</button></div>
<div class="dua-bac">${HANG.map((q, j) => `<p class="${j + 1 === x.hang ? "day" : ""}">${hanh(j + 1, 44)}${q.ngan}</p>`).join("")}</div>
${!h && choi ? `<button class="cta d-choi">Play now</button>` : ""}
${n ? (k ? (len ? `<h2>Top ${len} go up to ${HANG[x.hang].ten}</h2>` + dong(0, len) + `<h2></h2>` : "") + dong(len, n - xuong) + (xuong ? `<h2>Bottom ${xuong} go down to ${HANG[x.hang - 2].ten}</h2>` + dong(n - xuong, n) : "")
        : (x.hang < 6 ? `<h2>Reach 250 points to go up to ${HANG[x.hang].ten}</h2>` : `<h2></h2>`) + dong(0, n)) : ""}`);
  },
  veNhom(x) {
    const g = x.nhom, nut = LX(`<div class="dua-doi"><button class="dua-phu d-tao">Tạo nhóm${g ? " khác" : ""}</button><button class="dua-phu d-nhap">Nhập mã</button></div>`,`<div class="dua-doi"><button class="dua-phu d-tao">${g ? "New group" : "Create group"}</button><button class="dua-phu d-nhap">Enter code</button></div>`);
    if (!g) return LX(`<h1>Rủ bạn lập nhóm</h1><p class="sub">Cả nhóm cùng chơi 5 câu mỗi ngày, cuối tuần xem ai đứng đầu.</p><div class="dua-hanh nhom">${hanh(3, 0)}</div>${nut}`,`<h1>Make a group with friends</h1><p class="sub">Everyone plays 5 questions a day, and at the end of the week you see who is on top.</p><div class="dua-hanh nhom">${hanh(3, 0)}</div>${nut}`);
    const tong = g.tv.reduce((s, r) => s + r.d, 0);
    return LX(`<section class="dua-the"><h1>${esc(g.ten)}</h1><p>${g.tv.length > 1 ? `${g.tv.length} người, tuần này ${tong} điểm` : "Mới có mình bạn, gửi mã để rủ thêm"}</p><div><b>${esc(g.ma)}</b><button class="d-moi">Mời bạn</button></div></section><p id="msg" role="status"></p>
<ul class="dua-ds cao">${g.tv.map((r, j) => this.dong(r, j, `${esc(r.n)}${r.toi ? " (bạn)" : ""}<small role="img" aria-label="Đã chơi ${r.ngay.length} ngày tuần này">${[1, 2, 3, 4, 5, 6, 7].map(d => `<i class="${r.ngay.includes(d) ? "on" : ""}"></i>`).join("")}</small>`, `<button class="d-them" data-n="${j}" aria-label="Tùy chọn"><svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><circle cx="10" cy="4" r="1.8"/><circle cx="10" cy="10" r="1.8"/><circle cx="10" cy="16" r="1.8"/></svg></button>`)).join("")}</ul>${nut}`,`<section class="dua-the"><h1>${esc(g.ten)}</h1><p>${g.tv.length > 1 ? `${g.tv.length} people, ${tong} points this week` : "Just you so far. Send the code to invite more"}</p><div><b>${esc(g.ma)}</b><button class="d-moi">Invite</button></div></section><p id="msg" role="status"></p>
<ul class="dua-ds cao">${g.tv.map((r, j) => this.dong(r, j, `${esc(r.n)}${r.toi ? " (you)" : ""}<small role="img" aria-label="Played ${r.ngay.length} days this week">${[1, 2, 3, 4, 5, 6, 7].map(d => `<i class="${r.ngay.includes(d) ? "on" : ""}"></i>`).join("")}</small>`, `<button class="d-them" data-n="${j}" aria-label="Options"><svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><circle cx="10" cy="4" r="1.8"/><circle cx="10" cy="10" r="1.8"/><circle cx="10" cy="16" r="1.8"/></svg></button>`)).join("")}</ul>${nut}`);
  },
  veDau(x) {
    const max = Math.max(1, ...x.dau.map(r => +r.d));
    return LX(`<h1>Nhóm đấu nhóm</h1><p class="sub">Cộng điểm 5 người cao nhất mỗi nhóm.</p>${x.dau.length ? `<ul class="dua-cot">${x.dau.map(r => `<li class="${r.toi ? "toi" : ""}"><p><span>${r.i}</span><b>${esc(r.n)}</b>${r.d}</p><i><b style="width:${Math.max(4, r.d / max * 100)}%"></b></i></li>`).join("")}</ul>` : `<p class="sub">Tuần này chưa có nhóm nào đủ người. Rủ bạn vào nhóm để mở màn nhé.</p>`}<p class="dua-nho">Nhóm cần từ 3 người chơi trong tuần để được xếp hạng.</p>`,`<h1>Group battle</h1><p class="sub">Adds up the top 5 scores in each group.</p>${x.dau.length ? `<ul class="dua-cot">${x.dau.map(r => `<li class="${r.toi ? "toi" : ""}"><p><span>${r.i}</span><b>${esc(r.n)}</b>${r.d}</p><i><b style="width:${Math.max(4, r.d / max * 100)}%"></b></i></li>`).join("")}</ul>` : `<p class="sub">No group has enough players this week yet. Invite friends to your group to get started.</p>`}<p class="dua-nho">A group needs at least 3 players in the week to be ranked.</p>`);
  },
  hetTuan() {
    const k = this.x.het, t = HANG[k.hang - 1];
    paint("dua end het", LX(`<h1>${k.doi > 0 ? `Bạn lên<br>${t.ten}!` : k.doi < 0 ? `Về ${t.ten},<br>làm lại nào` : `Bạn ở lại<br>${t.ten}`}</h1><p class="sub">Tuần trước bạn đứng thứ ${k.thu} với ${k.diem} điểm.</p><div class="grow"></div><div class="dua-hanh to">${hanh(k.hang, 0)}</div><div class="grow"></div><button class="cta">Vào tuần mới</button>`,`<h1>${k.doi > 0 ? `You moved up to<br>${t.ten}!` : k.doi < 0 ? `Back to ${t.ten},<br>let's go again` : `You stay in<br>${t.ten}`}</h1><p class="sub">Last week you came ${ordE(k.thu)} with ${k.diem} points.</p><div class="grow"></div><div class="dua-hanh to">${hanh(k.hang, 0)}</div><div class="grow"></div><button class="cta">Start the new week</button>`), t.troi);
    native("haptic")?.postMessage(k.doi < 0 ? "light" : "success");
    $(".cta").onclick = () => { this.x.het = null; this.muc = "hang"; this.rpc("dua_da_xem").catch(() => {}); this.ve(); };
  },
  luat() {
    this.dem++;
    paint("dua", LX(`<div class="top"><button class="x" aria-label="Quay lại">×</button><p>Cách tính điểm</p></div><dl><dt>10</dt><dd>điểm cho mỗi câu đúng</dd><dt>+5</dt><dd>điểm nếu đúng trong 5 giây, chậm hơn thì giảm dần</dd><dt>+10</dt><dd>điểm khi đúng trọn 5 câu</dd></dl>
<p class="doan">Chỉ lượt chơi đầu tiên trong ngày được tính. Chơi không có mạng vẫn được, nhưng không cộng điểm hạng.</p><p class="doan">Tuần đua từ thứ Hai đến hết Chủ nhật, mỗi bảng tối đa 20 người. Hết tuần, nhóm đầu bảng lên hạng và nhóm cuối bảng xuống hạng, nhiều nhất 5 người mỗi phía.</p><p class="doan">Bảng ít hơn 10 người thì không ai xuống hạng, ai đạt 250 điểm được lên hạng.</p>`,`<div class="top"><button class="x" aria-label="Back">×</button><p>How points work</p></div><dl><dt>10</dt><dd>points for each right answer</dd><dt>+5</dt><dd>points if right within 5 seconds, less the slower you are</dd><dt>+10</dt><dd>points for getting all 5 right</dd></dl>
<p class="doan">Only your first round of the day counts. You can play offline, but it won't add league points.</p><p class="doan">A race week runs from Monday to the end of Sunday, with up to 20 people per table. At the end of the week, the top players move up and the bottom players move down, at most 5 each way.</p><p class="doan">On a table with fewer than 10 people nobody moves down, and anyone with 250 points moves up.</p>`), "dem");
    $(".x").onclick = () => this.ve();
  },
  // Nội dung phải khớp với trang chính sách công khai và khai báo trên App Store Connect.
  rieng(ve) {
    this.dem++;
    paint("dua", LX(`<div class="top"><button class="x" aria-label="Quay lại">×</button><p>Quyền riêng tư</p></div>
<h2>Chơi không đăng nhập</h2><p class="doan">App chỉ đếm mỗi câu có bao nhiêu lượt đúng và sai, không kèm tên, email hay mã máy. Tiến độ của bạn nằm trên máy và mất khi xóa app.</p>
<h2>Khi đăng ký đua hạng</h2><p class="doan">App lưu email, tên bạn nhập, nhóm, câu trả lời và điểm để đăng nhập và xếp hạng. Email chỉ mình bạn thấy, tên chỉ người cùng nhóm thấy. Bảng hạng chung dùng biệt danh.</p>
<h2>Nơi lưu và chia sẻ</h2><p class="doan">Dữ liệu nằm trên máy chủ thuê của Supabase, thư chứa mã gửi qua Gmail. App không bán dữ liệu, không quảng cáo, không theo dõi bạn trên app khác.</p>
<h2>Xóa dữ liệu</h2><p class="doan">Vào Đua hạng, Tài khoản, Xóa tài khoản. Email, tên và điểm bị xóa ngay. Nếu bạn còn nhỏ, hãy hỏi cha mẹ trước khi đăng ký.</p>
<h2>Liên hệ</h2><p class="doan">Kênh TikTok @gaconlonton0801.</p>`,`<div class="top"><button class="x" aria-label="Back">×</button><p>Privacy</p></div>
<h2>Playing without signing in</h2><p class="doan">The app only counts how many times each question is answered right or wrong, with no name, email or device ID. Your progress stays on your device and is lost if you delete the app.</p>
<h2>When you join the league</h2><p class="doan">The app stores your email, the name you enter, your group, your answers and your points so you can sign in and be ranked. Only you see your email, and only your group sees your name. The main table uses a nickname.</p>
<h2>Where data is kept and shared</h2><p class="doan">Data is kept on servers rented from Supabase, and code emails are sent through Gmail. The app does not sell data, show ads or track you in other apps.</p>
<h2>Deleting data</h2><p class="doan">Go to League, Account, Delete account. Your email, name and points are deleted straight away. If you are young, ask a parent before signing up.</p>
<h2>Contact</h2><p class="doan">TikTok channel @gaconlonton0801.</p>`), "dem");
    $(".x").onclick = ve;
  },
  taiKhoan() {
    this.dem++;
    const x = this.x;
    paint("dua", LX(`<div class="top"><button class="x" aria-label="Quay lại">×</button><p>Tài khoản</p></div>
<section class="dua-ho"><p>Bảng hạng chung thấy bạn là<b>${esc(x.biet)}</b></p><button class="d-biet">Đổi</button></section><section class="dua-ho"><p>Bạn cùng nhóm thấy bạn là<b>${esc(x.ten)}</b></p><button class="d-ten">Đổi</button></section><section class="dua-ho"><p>Email, chỉ mình bạn thấy<b>${esc(P.acc.email || "")}</b></p></section>
<p class="doan">App lưu email, tên, nhóm và điểm của bạn trên máy chủ để xếp hạng. Cần hỗ trợ hoặc báo người chơi xấu, bạn nhắn kênh TikTok @gaconlonton0801.</p><p id="msg" role="status"></p><div class="grow"></div><button class="link d-rieng">Quyền riêng tư</button><button class="dua-phu d-ra">Đăng xuất</button><button class="link d-xoa">Xóa tài khoản</button>`,`<div class="top"><button class="x" aria-label="Back">×</button><p>Account</p></div>
<section class="dua-ho"><p>The main table shows you as<b>${esc(x.biet)}</b></p><button class="d-biet">Change</button></section><section class="dua-ho"><p>Your group sees you as<b>${esc(x.ten)}</b></p><button class="d-ten">Change</button></section><section class="dua-ho"><p>Email, only you can see it<b>${esc(P.acc.email || "")}</b></p></section>
<p class="doan">The app stores your email, name, group and points on the server for ranking. For help or to report a player, message the TikTok channel @gaconlonton0801.</p><p id="msg" role="status"></p><div class="grow"></div><button class="link d-rieng">Privacy</button><button class="dua-phu d-ra">Sign out</button><button class="link d-xoa">Delete account</button>`), "dem");
    $(".x").onclick = () => this.ve(); $(".d-rieng").onclick = () => this.rieng(() => this.taiKhoan()); $(".d-ten").onclick = () => this.datTen();
    $(".d-biet").onclick = async () => { try { x.biet = await this.rpc("dua_doi_biet"); this.taiKhoan(); } catch (e) { $("#msg").textContent = loi(e); } };
    $(".d-ra").onclick = async () => { const t = P.acc?.at; this.thoat(); this.dangKy(); if (t) this.goi("/auth/v1/logout?scope=local", {}, t).catch(() => {}); };
    $(".d-xoa").onclick = () => this.hop(LX("Xóa tài khoản?","Delete your account?"), LX("Email, tên, nhóm và điểm sẽ bị xóa hẳn, không lấy lại được.","Your email, name, group and points will be deleted for good and can't be recovered."), [[LX("Xóa hết","Delete everything"), async () => { await this.rpc("dua_xoa"); this.thoat(); this.dangKy(); this.noi(LX("Đã xóa tài khoản.","Account deleted.")); }]]);
  },
  taoNhom() {
    let a = Math.floor(Math.random() * 4), b = Math.floor(Math.random() * 8);
    const ve = () => {
      const chip = (m, c, k) => `<div class="dua-chip">${m.map((n, j) => `<button type="button" data-k="${k}" data-j="${j}" aria-pressed="${j === c}">${n}</button>`).join("")}</div>`;
      this.form(LX(`<section class="dua-the giua"><h1>${KIEU[a]} ${BIEU[b]}</h1></section>${chip(KIEU, a, "a")}${chip(BIEU, b, "b")}<div class="grow"></div><form><p class="dua-loi" role="status">${this.x.nhom ? `Bạn sẽ rời ${esc(this.x.nhom.ten)}.` : ""}</p><button class="cta">Tạo nhóm</button></form>`,`<section class="dua-the giua"><h1>${KIEU[a]} ${BIEU[b]}</h1></section>${chip(KIEU, a, "a")}${chip(BIEU, b, "b")}<div class="grow"></div><form><p class="dua-loi" role="status">${this.x.nhom ? `You will leave ${esc(this.x.nhom.ten)}.` : ""}</p><button class="cta">Create group</button></form>`), "hong",
        async () => { await this.rpc("dua_tao_nhom", { p_kieu: a, p_bieu: b }); await this.tai(); this.ve(); }, () => this.ve());
      document.querySelectorAll(".dua-chip button").forEach(e => e.onclick = () => { e.dataset.k === "a" ? a = +e.dataset.j : b = +e.dataset.j; ve(); });
    };
    ve();
  },
  vaoNhom() {
    this.form(LX(`<h1>Nhập mã bạn gửi</h1><p class="sub">Mã gồm 6 chữ và số.${this.x.nhom ? ` Vào nhóm mới, bạn sẽ rời ${esc(this.x.nhom.ten)}.` : ""}</p><form novalidate><label for="dua-nhom" class="an">Mã nhóm</label><input id="dua-nhom" class="ma" maxlength="6" autocapitalize="characters" autocomplete="off" autocorrect="off"><p class="dua-loi" role="status"></p><button class="cta">Vào nhóm</button></form>`,`<h1>Enter your friend's code</h1><p class="sub">The code has 6 letters and numbers.${this.x.nhom ? ` Joining a new group means leaving ${esc(this.x.nhom.ten)}.` : ""}</p><form novalidate><label for="dua-nhom" class="an">Group code</label><input id="dua-nhom" class="ma" maxlength="6" autocapitalize="characters" autocomplete="off" autocorrect="off"><p class="dua-loi" role="status"></p><button class="cta">Join group</button></form>`), "hong",
      async f => { await this.rpc("dua_vao_nhom", { p_ma: f.querySelector("input").value }); await this.tai(); this.ve(); }, () => this.ve());
    $("#dua-nhom").focus();
  },
  chon(r) {
    const lai = async s => { await this.tai(); this.ve(); this.noi(s); };
    this.hop(r.n, "", r.toi ? [[LX("Đổi tên","Change name"), () => this.datTen()], [LX("Rời nhóm","Leave group"), async () => { await this.rpc("dua_roi_nhom"); await lai(LX("Bạn đã rời nhóm.","You left the group.")); }]]
      : [[LX("Báo cáo tên này","Report this name"), async () => { await this.rpc("dua_bao_cao", { p_stt: r.stt }); await lai(LX("Đã nhận báo cáo, chúng tôi sẽ xem lại.","Report received. We will look into it.")); }], [LX("Chặn người này","Block this person"), async () => { await this.rpc("dua_chan", { p_stt: r.stt }); await lai(LX(`Đã chặn ${r.n}.`,`Blocked ${r.n}.`)); }]]);
  },
  // ---- Hộp chọn và thông báo ngắn ----
  hop(ten, chu, nut) {
    $("#dua-hop")?.remove();
    document.body.insertAdjacentHTML("beforeend", LX(`<div id="dua-hop" role="dialog" aria-modal="true" aria-label="${esc(ten)}"><div><h2>${esc(ten)}</h2>${chu ? `<p>${chu}</p>` : ""}${nut.map(([n]) => `<button class="dua-phu">${n}</button>`).join("")}<button class="link">Đóng</button></div></div>`,`<div id="dua-hop" role="dialog" aria-modal="true" aria-label="${esc(ten)}"><div><h2>${esc(ten)}</h2>${chu ? `<p>${chu}</p>` : ""}${nut.map(([n]) => `<button class="dua-phu">${n}</button>`).join("")}<button class="link">Close</button></div></div>`));
    const h = $("#dua-hop"), dong = () => h.remove();
    h.onclick = e => { if (e.target === h) dong(); }; h.querySelector(".link").onclick = dong;
    h.querySelectorAll(".dua-phu").forEach((b, j) => b.onclick = async () => { b.disabled = true; try { await nut[j][1](); } catch (e) { this.noi(loi(e)); } dong(); });
    h.querySelector("button").focus();
  },
  noi(s) {
    $("#dua-noi")?.remove(); document.body.insertAdjacentHTML("beforeend", `<div id="dua-noi" role="status">${esc(s)}</div>`);
    const e = $("#dua-noi"); setTimeout(() => e.remove(), 3200);
  },
};
