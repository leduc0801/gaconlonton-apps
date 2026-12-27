// Hình vẽ của app: hành tinh nhỏ có nét mặt (linh vật), tranh cho từng bài, biểu tượng thanh điều hướng.
// Cùng bộ thiết kế với Đố Sao của gaconlonton: trời tím, vàng trăng, nét viền tím than, kính phi công.
const star5 = (R, r = .55) => "M" + [...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * r : R; return (q * Math.cos(a)).toFixed(1) + " " + (q * Math.sin(a)).toFixed(1); }).join("L") + "Z";
const spark = (x, y, s, o = 1) => `<path opacity="${o}" transform="translate(${x} ${y}) scale(${s})" d="M0-18C2-5 5-2 18 0C5 2 2 5 0 18C-2 5-5 2-18 0C-5-2-2-5 0-18Z" fill="#fff"/>`;
const GOLD = '<linearGradient id="g" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset=".5" stop-color="#ffd95e"/><stop offset="1" stop-color="#ffab2e"/></linearGradient>';
const PEACH = '<linearGradient id="pc" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#ffe0c2"/><stop offset=".55" stop-color="#ffab7a"/><stop offset="1" stop-color="#f0785a"/></linearGradient>';
// mood: ngu, cuoi, vui
function face(mood, s = 1) {
  const e = "#3a1d5c", ln = d => `<path d="${d}" fill="none" stroke="${e}" stroke-width="5" stroke-linecap="round"/>`;
  const eyes = mood === "ngu" ? ln("M-44 0Q-34 8-24 0") + ln("M24 0Q34 8 44 0")
    : `<g class="eyes">${[-34, 34].map(x => `<ellipse cx="${x}" rx="10" ry="13.5" fill="${e}"/><circle cx="${x + 3.5}" cy="-5" r="4" fill="#fff"/>`).join("")}</g>`;
  const mouth = mood === "vui" ? `<path d="M-15 14Q0 34 15 14Z" fill="${e}" stroke="${e}" stroke-width="5" stroke-linejoin="round"/>` : ln(mood === "ngu" ? "M-6 20Q0 24 6 20" : "M-12 16Q0 27 12 16");
  return `<g class="face" transform="scale(${s})">${eyes}${mouth}<g fill="#ff6f5b" opacity=".7"><ellipse cx="-55" cy="19" rx="11" ry="7"/><ellipse cx="55" cy="19" rx="11" ry="7"/></g></g>`;
}
// Kính phi công trên trán, cùng bộ với icon app
const GOGGLES = `<g class="kinh" transform="translate(0 8) scale(.86)"><path d="M-86-50Q0-66 86-50" fill="none" stroke="#3a254f" stroke-width="17"/><path d="M-86-50Q0-66 86-50" fill="none" stroke="#484068" stroke-width="10"/>${[-27, 27].map(x => `<circle cx="${x}" cy="-54" r="23" fill="#ffc233" stroke="#3a254f" stroke-width="5"/><circle cx="${x}" cy="-54" r="16" fill="#93dbff" stroke="#3a254f" stroke-width="3"/><circle cx="${x - 6}" cy="-61" r="4.5" fill="#fff"/>`).join("")}</g>`;
// Linh vật "Bé Hành Tinh": vành đai có 5 khúc, mỗi câu đúng thắp một khúc. f = phần đã thắp từ 0 tới 1.
function planet(f, cls = "", size = 0, mood = "", label = "") {
  const n = Math.round(f * 5), seg = (k, front) => {
    // vành elip rx 104, ry 30, nghiêng -14 độ, chia 5 khúc; nửa sau vẽ trước thân, nửa trước vẽ sau
    const a0 = (front ? 0 : Math.PI) + k * Math.PI / 5 + .05, a1 = a0 + Math.PI / 5 - .1;
    const P = a => `${(104 * Math.cos(a)).toFixed(1)} ${(30 * Math.sin(a)).toFixed(1)}`;
    const i = front ? k : 9 - k, on = i % 5 < n && (front ? k < 5 : true);
    return `<path d="M${P(a0)}A104 30 0 0 1 ${P(a1)}" fill="none" stroke="${(front ? k : 4 - k) < n ? "#ffd95e" : "#8f7fe0"}" stroke-width="13" stroke-linecap="round"/>`;
  };
  const back = [...Array(5)].map((_, k) => seg(k, false)).join(""), front = [...Array(5)].map((_, k) => seg(k, true)).join("");
  const big = mood && (size > 100 || cls === "big");
  return `<svg class="art ${cls}" viewBox="-116 -116 232 232" ${size ? `width="${size}" height="${size}"` : ""} role="img" aria-label="${label || LX(`Vành đai sáng ${n} phần 5`, `Ring ${n} of 5 lit`)}"><defs>${PEACH}</defs><g transform="translate(0 6) rotate(-14)">${back}</g><circle r="80" fill="url(#pc)"/><g fill="#e8664e" opacity=".35"><ellipse cx="-40" cy="-52" rx="16" ry="7"/><ellipse cx="46" cy="50" rx="20" ry="8"/><ellipse cx="54" cy="-30" rx="8" ry="5"/></g><circle r="80" fill="none" stroke="#3a254f" stroke-width="6"/>${big ? GOGGLES : ""}${mood ? `<g transform="translate(0 10)">${face(mood, .82)}</g>` : ""}<g transform="translate(0 6) rotate(-14)">${front}</g></svg>`;
}
// Trăng thật tối nay (dùng ở mục Bài học)
function moon(f, cls = "", size = 0, west = false, label = "") {
  const rx = Math.abs(1 - 2 * f) * 100, id = "k" + Math.random().toString(36).slice(2, 7);
  const lit = f <= 0 ? "M0 0" : f >= 1 ? "M0-100A100 100 0 1 1 0 100A100 100 0 1 1 0-100" : `M0-100A100 100 0 0 1 0 100A${rx} 100 0 0 ${f < .5 ? 0 : 1} 0-100`;
  return `<svg class="art ${cls}" viewBox="-106 -106 212 212" ${size ? `width="${size}" height="${size}"` : ""} role="img" aria-label="${label}"><defs>${GOLD}<clipPath id="${id}"><path d="${lit}"/></clipPath></defs><circle r="100" fill="#6a56bd"/><g ${west ? 'transform="scale(-1 1)"' : ""}><path d="${lit}" fill="url(#g)"/><g clip-path="url(#${id})" fill="#f5a93a" opacity=".5"><circle cx="-52" cy="-52" r="14"/><circle cx="66" cy="-40" r="9"/><circle cx="-4" cy="78" r="6"/><circle cx="-70" cy="50" r="8"/><circle cx="44" cy="62" r="13"/></g></g><circle r="100" fill="none" stroke="#3a254f" stroke-width="6"/></svg>`;
}
const HINH = (() => {
  const W = "#fff", G = "url(#g)", D = "#24104f";
  const c = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
  const r = (x, y, w, h, f, rx = 6, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${o}"/>`;
  const p = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
  const l = (d, s, w = 5, x = "") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const st = (x, y, R, f = W, rot = 0) => `<path transform="translate(${x} ${y}) rotate(${rot})" d="${star5(R)}" fill="${f}" stroke="${f}" stroke-width="${R * .45}" stroke-linejoin="round"/>`;
  const dots = (pts, f = W) => pts.map(([x, y, s]) => c(x, y, s || 3, f, .85)).join("");
  return {
    troi: [...Array(12)].map((_, i) => `<g transform="rotate(${i * 30})">${r(-5, -92, 10, i % 2 ? 16 : 24, "#fff3bf", 5, .9)}</g>`).join("") + c(0, 0, 60, G) + p("M-44 20Q-20 6 0 22T46 18A60 60 0 0 1-44 40Z", "#ff8a2e", .45) + c(-18, -20, 7, "#f08a1e", .6) + c(20, -30, 4, "#f08a1e", .6),
    trang: l("M-74 62Q-10 88 48 46", W, 4, 'stroke-dasharray="2 12"') + c(-62, 40, 26, "#48b6ff") + p("M-80 32Q-66 22-58 34T-44 46Q-60 60-74 54Z", "#7be3a0") + c(28, -14, 52, G) + `<g fill="#f5a93a" opacity=".55"><circle cx="8" cy="-34" r="9"/><circle cx="48" cy="-22" r="12"/><circle cx="24" cy="14" r="7"/></g>`,
    thuy: c(0, 0, 58, "#c9bfd8") + `<g fill="#9b8fb0" opacity=".7"><circle cx="-22" cy="-20" r="12"/><circle cx="24" cy="-28" r="7"/><circle cx="16" cy="18" r="15"/><circle cx="-26" cy="26" r="6"/><circle cx="40" cy="6" r="5"/></g>` + c(-86, -60, 16, G) + l("M-66-46L-48-34", "#fff3bf", 4, 'opacity=".7"'),
    kim: c(0, 0, 60, "#ffd9a0") + `<clipPath id="kc"><circle r="60"/></clipPath><g clip-path="url(#kc)">` + l("M-70-20Q-20-40 20-18T70-24", "#f2b36b", 12) + l("M-70 14Q-30-4 10 16T70 10", "#f7c98a", 12) + l("M-70 44Q-20 28 30 46T70 40", "#f2b36b", 10) + "</g>" + st(70, -64, 10, "#fff3bf"),
    dat: c(0, 0, 62, "#48b6ff") + `<clipPath id="dc"><circle r="62"/></clipPath><g clip-path="url(#dc)">` + p("M-50-30Q-30-50-6-38T10-10Q-4 6-24 0T-50-30Z", "#7be3a0") + p("M14 10Q38 0 50 20T40 56Q20 60 14 40T14 10Z", "#7be3a0") + p("M-40 30Q-20 26-18 44T-40 60Z", "#7be3a0") + l("M-70-48Q0-58 70-44", W, 7, 'opacity=".6"') + l("M-70 22Q-10 12 70 26", W, 6, 'opacity=".45"') + "</g>" + c(78, -60, 13, "#e6e0f5"),
    hoa: c(0, 0, 60, "#f07a52") + `<clipPath id="hc"><circle r="60"/></clipPath><g clip-path="url(#hc)">` + p("M-70-10Q-30-24 0-8T70-14V6Q30 -4 0 10T-70 8Z", "#c2492e", .6) + c(-20, 26, 12, "#c2492e", .55) + c(26, -32, 8, "#ffb08a", .8) + p("M-24-62Q0-52 24-62L20-54Q0-46-20-54Z", W, .9) + "</g>" + c(-78, -62, 8, "#d6c6b8") + c(80, 54, 6, "#d6c6b8"),
    moc: c(0, -6, 54, "#ffd9a0") + `<clipPath id="mc"><circle cy="-6" r="54"/></clipPath><g clip-path="url(#mc)">` + r(-60, -36, 120, 12, "#e08a4a", 0) + r(-60, -10, 120, 16, "#d9733c", 0) + r(-60, 20, 120, 10, "#e08a4a", 0) + `<ellipse cx="22" cy="14" rx="14" ry="9" fill="#b8432c"/></g>` + c(-84, 72, 8, "#ffd95e") + c(-36, 78, 7, W) + c(24, 78, 12, "#d8c7ff") + c(76, 70, 10, "#a99be0"),
    tho: `<g transform="rotate(-18)">` + l("M-88 0A88 22 0 0 1 88 0", "#ffe9b0", 11) + c(0, 0, 50, G) + p("M-49-10Q0 4 49-10L48 6Q0 20-48 6Z", "#f0962c", .45) + l("M-88 0A88 22 0 0 0 88 0", "#fff3d0", 11) + "</g>" + c(72, -58, 9, W, .85),
    thien: `<g transform="rotate(82)">` + l("M-84 0A84 16 0 0 1 84 0", "#bfeaf0", 4, 'opacity=".7"') + c(0, 0, 54, "#8ee3e8") + p("M-53-8H53V8H-53Z", "#6fcdd6", .5) + l("M-84 0A84 16 0 0 0 84 0", "#e3fbff", 4) + "</g>" + c(-60, -66, 5, W) + c(70, 60, 4, W),
    hai: c(0, 0, 58, "#4f7cf0") + `<clipPath id="nc"><circle r="58"/></clipPath><g clip-path="url(#nc)">` + l("M-70-26Q0-38 70-24", "#3a5ad8", 10) + l("M-70 18Q0 8 70 22", "#7aa2ff", 8, 'opacity=".7"') + `<ellipse cx="-14" cy="-4" rx="14" ry="8" fill="#253f9e"/>` + l("M10 30Q30 26 46 32", W, 4, 'opacity=".8"') + "</g>" + `<g transform="translate(-60 60)">${star5(6).length ? "" : ""}</g>` + l("M-80 70Q-40 92 0 76", W, 3, 'stroke-dasharray="2 10"'),
    pluto: c(0, 4, 48, "#d9b99b") + p("M-6 10C-6-6 14-10 18 4C22-10 42-6 38 10C34 26 14 36 14 40C14 36-6 26-6 10Z", "#fff2e6") + c(-26, -14, 6, "#a98a70", .7) + c(-20, 30, 5, "#a98a70", .7) + c(70, -50, 20, "#b8a8c8") + spark(-74, -60, 1.6, .8),
    choi: p("M30-30L-96 70L-80 82Z", W, .25) + p("M30-30L-70 92L-58 96Z", "#bfe0ff", .45) + p("M30-30L-96 40L-90 54Z", W, .35) + c(34, -34, 24, "#dff4ff") + c(34, -34, 16, W) + spark(76, -78, 1.4, .9) + c(80, 40, 18, G, .9),
    bang: p("M-34 34L96-92L-14 54Z", W, .35) + p("M-34 34L70-60L-22 48Z", "#fff3bf", .7) + c(-32, 42, 17, G) + p("M-90-50L-40-96L-84-44Z", W, .4) + p("M20 80L66 38L26 86Z", W, .4),
    sao: c(0, 0, 70, "#fff3bf", .15) + c(0, 0, 50, "#fff3bf", .2) + st(0, 0, 40, G) + spark(-66, -60, 1.5, .8) + spark(70, 52, 1.2, .7) + c(64, -64, 4, W) + c(-70, 60, 3, W),
    mau: [["#9fc9ff", -54, -30, 26], ["#fff7d6", 6, -48, 20], ["#ffd95e", 50, 10, 30], ["#ff9b5e", -20, 40, 22], ["#ff6b5b", 60, 70, 14]].map(([f, x, y, R]) => c(x, y, R + 12, f, .2) + c(x, y, R, f)).join(""),
    tinhvan: `<g opacity=".9">` + p("M-90 30Q-60-60 10-40T90-10Q70 60 0 50T-90 30Z", "#ff7ab8", .45) + p("M-70 10Q-30-50 30-30T80 10Q40 50-10 40T-70 10Z", "#a07aff", .55) + p("M-40 0Q-10-30 30-14T50 14Q20 34-14 24Z", "#7be3ff", .5) + "</g>" + st(-6, -2, 11, W) + dots([[-50, -40, 3], [40, -50, 2.5], [60, 40, 3], [-30, 50, 2], [20, 20, 2.5]]),
    sieu: [...Array(16)].map((_, i) => `<g transform="rotate(${i * 22.5})">${l(`M0-${i % 2 ? 40 : 34}V-${i % 2 ? 72 : 92}`, i % 3 ? "#ffd95e" : "#ff8a5e", 6)}</g>`).join("") + c(0, 0, 40, "#fff3bf", .5) + c(0, 0, 26, W),
    neutron: p("M0 0L-46-100H6Z", W, .35) + p("M0 0L46 100H-6Z", W, .35) + l("M-70 18A74 26 0 1 0 70-18", "#8fe9ff", 4, 'opacity=".7"') + c(0, 0, 34, W, .25) + c(0, 0, 25, "#dff8ff") + c(-7, -8, 7, W),
    den: `<g transform="rotate(-14)">` + `<ellipse rx="92" ry="26" fill="#ff8f3e"/><ellipse rx="78" ry="18" fill="#ffd95e"/>` + c(0, 0, 52, "#ffb347") + c(0, 0, 44, "#0d0626") + p("M-90 4A92 26 0 0 0 90 4A92 14 0 0 1-90 4Z", "#fff3bf") + "</g>",
    bac: l("M-86 40L-54 30L-28 38L-6 22L14-8L52-14L60 20L22 30L14-8", W, 3, 'opacity=".55"') + dots([[-86, 40, 5], [-54, 30, 5], [-28, 38, 5], [-6, 22, 5], [14, -8, 6], [52, -14, 6], [60, 20, 5], [22, 30, 5]]) + l("M52-14L66-74", "#ffd95e", 3, 'stroke-dasharray="3 8"') + st(68, -82, 13, G),
    nga: `<g transform="rotate(-24)"><ellipse rx="96" ry="40" fill="#fff" opacity=".14"/>` + l("M-90 6C-70-46 30-52 52-8C60 18 6 26-14 12", "#e9c9ff", 9, 'opacity=".9"') + l("M90-6C70 46-30 52-52 8C-60-18-6-26 14-12", "#bfe0ff", 9, 'opacity=".9"') + `<ellipse rx="26" ry="17" fill="url(#g)"/></g>`,
    andro: `<g transform="rotate(-36)"><ellipse rx="98" ry="30" fill="#e9c9ff" opacity=".18"/><ellipse rx="74" ry="20" fill="#e9c9ff" opacity=".3"/><ellipse rx="44" ry="12" fill="#fff3bf" opacity=".6"/><ellipse rx="16" ry="7" fill="#fff"/></g>` + c(36, -36, 6, W, .7) + c(-40, 44, 5, W, .6) + spark(-70, -64, 1.2, .8),
    gian: [30, 56, 84].map((R, i) => `<circle r="${R}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 10" opacity="${.8 - i * .2}"/>`).join("") + [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a})">${l("M0-30V-70", "#ffd95e", 4)}${p("M-8-64L0-80L8-64Z", "#ffd95e")}${c(0, -88, 6, "#bfe0ff")}</g>`).join("") + c(0, 0, 12, G),
    bigbang: c(0, 0, 96, "#ff7ab8", .15) + c(0, 0, 70, "#ffab2e", .25) + c(0, 0, 44, "#ffd95e", .5) + c(0, 0, 22, W) + [...Array(10)].map((_, i) => `<g transform="rotate(${i * 36 + 10})">${c(0, -60 - (i % 3) * 12, 4 + i % 3, W, .8)}</g>`).join(""),
    toi: dots([[-70, -60], [-30, -80], [20, -66], [70, -76], [-80, 0], [-40, -20], [10, -30], [60, -10], [-60, 50], [-10, 30], [40, 40], [80, 60], [0, 80]], "#bfe0ff") + c(0, 0, 50, "#a07aff", .18) + c(-10, 10, 70, "#7be3ff", .1) + l("M-60 60Q0-20 60-60", "#ffd95e", 4, 'stroke-dasharray="2 10"'),
    xa: c(-62, 0, 18, G) + l("M-40 0H60", W, 4, 'stroke-dasharray="3 10"') + p("M54-10L74 0L54 10Z", W) + c(84, 0, 8, "#7be3ff") + c(-62, 0, 30, "#ffd95e", .2) + `<g opacity=".7">${spark(10, -50, 1.1)}${spark(-10, 56, .9)}</g>`,
    ngoai: c(-30, 10, 40, G) + c(-30, 10, 56, "#ffd95e", .2) + c(58, -6, 16, "#7be3a0") + l("M-30 10m-88 0a88 30 0 1 0 176 0a88 30 0 1 0-176 0", W, 2, 'opacity=".45"') + l("M-70 74H70", "#ffd95e", 3) + l("M-70 74L-20 74L-10 86L30 86L40 74L70 74", "#7be3ff", 3),
    thuc: c(0, 0, 70, "#fff3bf", .25) + c(0, 0, 54, "#ffd95e", .45) + c(0, 0, 42, "#fff3bf") + c(0, 0, 40, "#1a0f55") + spark(30, -30, 1.1, .95),
    chom: l("M-80 50L-40 20L-10 40L30 0L70 20L50-50L10-70", W, 3, 'opacity=".55"') + dots([[-80, 50, 5], [-40, 20, 6], [-10, 40, 5], [30, 0, 7], [70, 20, 5], [50, -50, 6], [10, -70, 5]]) + st(30, 0, 9, G),
    lapho: l("M-50-70L-20-6M50-60L20-6M-20-6L-40 70M20-6L46 66", W, 3, 'opacity=".45"') + dots([[-50, -70, 7], [50, -60, 6], [-40, 70, 6], [46, 66, 7]]) + c(-50, -70, 10, "#ff9b5e", .5) + c(46, 66, 11, "#9fc9ff", .5) + [-14, 0, 14].map((x, i) => c(x, -6 + i * -2, 5, W)).join("") + c(2, 26, 6, "#ff7ab8", .6) + c(2, 36, 3, W),
    tay: p("M-30 60V-10Q-30-22-20-22T-10-10V-40Q-10-52 0-52T10-40V-44Q10-56 20-56T30-44V-30Q30-42 40-42T50-30V20Q50 60 10 60Z", "#ffd0a8") + l("M-60-70H60", "#ffd95e", 3, 'stroke-dasharray="3 7"') + c(-74, -70, 8, G) + c(74, -70, 8, W),
    thanh: c(40, -50, 4, W, .4) + c(-50, -60, 3, W, .4) + c(70, -76, 5, W) + p("M-100 100V30H-74V0H-50V40H-30V-14H-4V50H14V10H40V-30H62V20H80V-6H100V100Z", "#160a40") + [-62, -40, -18, 0, 26, 50, 70, 88].map((x, i) => r(x - 3, 20 + (i % 3) * 14, 6, 8, "#ffd95e", 1, .8)).join("") + c(0, -40, 90, "#ff9b5e", .08),
    roc: `<g transform="rotate(40)">` + p("M0-90Q26-60 22 30H-22Q-26-60 0-90Z", W) + c(0, -34, 12, "#7be3ff") + c(0, -34, 12, "none") + p("M-22 0L-44 40L-22 30Z", "#ff6b8a") + p("M22 0L44 40L22 30Z", "#ff6b8a") + p("M-14 30L0 74L14 30Z", G) + "</g>" + spark(-70, -60, 1.2, .8) + c(70, 70, 4, W),
    tau: `<g transform="rotate(-20)">` + l("M-14 10L-84 44M14 10L70 52M0-10L-66-62", "#d8d2ff", 5) + p("M-54-24A56 40 0 0 0 54-24Z", W) + p("M-54-24A56 14 0 0 1 54-24A56 14 0 0 1-54-24Z", "#cfc6ff") + l("M0-24V-56", W, 4) + c(0, -58, 6, "#ffd95e") + r(-20, 12, 40, 24, "#8f7fe0", 5) + c(0, 24, 9, G) + "</g>",
    kinh: [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3, x = (30 * Math.cos(a)).toFixed(1), y = (30 * Math.sin(a)).toFixed(1); return `<path transform="translate(${x} ${y})" d="M0-16L14-8V8L0 16L-14 8V-8Z" fill="url(#g)" stroke="#a86a1a" stroke-width="2"/>`; }).join("") + `<path d="M0-16L14-8V8L0 16L-14 8V-8Z" fill="url(#g)" stroke="#a86a1a" stroke-width="2"/>` + p("M-92 70L-40 52H40L92 70L40 86H-40Z", "#b9a8ff", .55) + l("M0-46V-80", W, 3) + c(0, -84, 6, "#7be3ff"),
    hubble: `<g transform="rotate(-24)">` + r(-60, -22, 104, 44, "#e6e0f5", 10) + r(-60, -22, 30, 44, "#c9bfd8", 10) + c(48, 0, 18, "#3a254f") + r(-50, -76, 26, 50, "#5a8cff", 3) + r(-50, 26, 26, 50, "#5a8cff", 3) + "</g>" + spark(70, -60, 1.1, .9),
    iss: r(-90, -30, 50, 24, "#5a8cff", 3) + r(-90, 6, 50, 24, "#5a8cff", 3) + r(40, -30, 50, 24, "#5a8cff", 3) + r(40, 6, 50, 24, "#5a8cff", 3) + r(-40, -4, 80, 8, "#e6e0f5", 3) + r(-18, -18, 36, 36, W, 8) + c(0, 0, 7, "#7be3ff") + c(-60, 70, 34, "#48b6ff", .35),
    xe: r(-50, -20, 100, 34, "#e6e0f5", 8) + l("M30-20V-60", W, 4) + r(20, -76, 30, 18, W, 5) + c(35, -67, 5, "#3a254f") + [-40, 0, 40].map(x => c(x, 28, 14, "#3a254f") + c(x, 28, 6, "#8f7fe0")).join("") + p("M-100 60Q-40 44 20 56T100 50V100H-100Z", "#f07a52", .55) + l("M-80-60L-60-80L-40-60", "#ffd95e", 3, 'opacity=".8"') + c(-60, -80, 6, "#ffd95e")
  };
})();
const tranh = (k, cls = "") => `<svg class="${cls}" viewBox="-104 -104 208 208" aria-hidden="true"><defs>${GOLD}</defs>${HINH[k] || HINH.sao}</svg>`;
const ICON = {
  nay: `<path d="M12 3.500l2.400 5 5.400.700-4 3.700 1 5.300L12 15.600l-4.800 2.600 1-5.300-4-3.700 5.400-.700Z"/>`,
  hoc: `<path d="M12 6.500C9.500 4.500 6 4.300 3 5v13.500c3-.7 6.500-.5 9 1.500 2.500-2 6-2.200 9-1.500V5c-3-.7-6.500-.5-9 1.500Zm0 0V20"/>`,
  them: `<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8.500-3 8.500h18S18 15 18 8ZM10 20a2.200 2.200 0 0 0 4 0"/>`
};
