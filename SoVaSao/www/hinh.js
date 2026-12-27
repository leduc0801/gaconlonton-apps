// Hình vẽ của app: trăng có nét mặt, tranh cho từng bài Tìm hiểu, biểu tượng thanh điều hướng.
const star5 = (R, r = .55) => "M" + [...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * r : R; return (q * Math.cos(a)).toFixed(1) + " " + (q * Math.sin(a)).toFixed(1); }).join("L") + "Z";
const spark = (x, y, s, o = 1) => `<path opacity="${o}" transform="translate(${x} ${y}) scale(${s})" d="M0-18C2-5 5-2 18 0C5 2 2 5 0 18C-2 5-5 2-18 0C-5-2-2-5 0-18Z" fill="#fff"/>`;
const GOLD = '<linearGradient id="g" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset=".5" stop-color="#ffd95e"/><stop offset="1" stop-color="#ffab2e"/></linearGradient>';
// mood: ngu, cuoi, vui
function face(mood) {
  const e = "#3a1d5c", ln = d => `<path d="${d}" fill="none" stroke="${e}" stroke-width="5" stroke-linecap="round"/>`;
  const eyes = mood === "ngu" ? ln("M-44 0Q-34 8-24 0") + ln("M24 0Q34 8 44 0")
    : `<g class="eyes">${[-34, 34].map(x => `<ellipse cx="${x}" rx="10" ry="13.5" fill="${e}"/><circle cx="${x + 3.5}" cy="-5" r="4" fill="#fff"/>`).join("")}</g>`;
  const mouth = mood === "vui" ? `<path d="M-15 14Q0 34 15 14Z" fill="${e}" stroke="${e}" stroke-width="5" stroke-linejoin="round"/>` : ln(mood === "ngu" ? "M-6 20Q0 24 6 20" : "M-12 16Q0 27 12 16");
  return `<g class="face">${eyes}${mouth}<g fill="#ff8f6b" opacity=".85"><ellipse cx="-55" cy="19" rx="11" ry="7"/><ellipse cx="55" cy="19" rx="11" ry="7"/></g></g>`;
}
// Kính phi công trên trán, cùng bộ với icon app
const GOGGLES = `<g class="kinh"><path d="M-86-50Q0-66 86-50" fill="none" stroke="#3a254f" stroke-width="17"/><path d="M-86-50Q0-66 86-50" fill="none" stroke="#484068" stroke-width="10"/>${[-27, 27].map(x => `<circle cx="${x}" cy="-54" r="23" fill="#ffc233" stroke="#3a254f" stroke-width="5"/><circle cx="${x}" cy="-54" r="16" fill="#93dbff" stroke="#3a254f" stroke-width="3"/><circle cx="${x - 6}" cy="-61" r="4.5" fill="#fff"/>`).join("")}</g>`;
// f = phần sáng từ 0 tới 1; west = sáng bên trái (trăng cuối tháng)
function moon(f, cls = "", size = 0, mood = "", west = false, label = "") {
  const rx = Math.abs(1 - 2 * f) * 100, id = "k" + Math.random().toString(36).slice(2, 7);
  const lit = f <= 0 ? "M0 0" : f >= 1 ? "M0-100A100 100 0 1 1 0 100A100 100 0 1 1 0-100" : `M0-100A100 100 0 0 1 0 100A${rx} 100 0 0 ${f < .5 ? 0 : 1} 0-100`;
  return LX(`<svg class="art ${cls}" viewBox="-106 -106 212 212" ${size ? `width="${size}" height="${size}"` : ""} role="img" aria-label="${label || `Mặt Trăng sáng ${Math.round(f * 5)} phần 5`}"><defs>${GOLD}<clipPath id="${id}"><path d="${lit}"/></clipPath></defs><circle r="100" fill="#6a56bd"/><g ${west ? 'transform="scale(-1 1)"' : ""}><path d="${lit}" fill="url(#g)"/><g clip-path="url(#${id})" fill="#f5a93a" opacity=".5"><circle cx="-52" cy="-52" r="14"/><circle cx="66" cy="-40" r="9"/><circle cx="-4" cy="78" r="6"/><circle cx="-70" cy="50" r="8"/><circle cx="44" cy="62" r="13"/></g></g><circle r="100" fill="none" stroke="#3a254f" stroke-width="6"/>${mood && (size > 100 || cls === "big") ? GOGGLES : ""}${mood ? face(mood) : ""}</svg>`,`<svg class="art ${cls}" viewBox="-106 -106 212 212" ${size ? `width="${size}" height="${size}"` : ""} role="img" aria-label="${label || `Moon ${Math.round(f * 5)} fifths lit`}"><defs>${GOLD}<clipPath id="${id}"><path d="${lit}"/></clipPath></defs><circle r="100" fill="#6a56bd"/><g ${west ? 'transform="scale(-1 1)"' : ""}><path d="${lit}" fill="url(#g)"/><g clip-path="url(#${id})" fill="#f5a93a" opacity=".5"><circle cx="-52" cy="-52" r="14"/><circle cx="66" cy="-40" r="9"/><circle cx="-4" cy="78" r="6"/><circle cx="-70" cy="50" r="8"/><circle cx="44" cy="62" r="13"/></g></g><circle r="100" fill="none" stroke="#3a254f" stroke-width="6"/>${mood && (size > 100 || cls === "big") ? GOGGLES : ""}${mood ? face(mood) : ""}</svg>`);
}
const HINH = (() => {
  const W = "#fff", G = "url(#g)", D = "#24104f";
  const c = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
  const r = (x, y, w, h, f, rx = 6, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${o}"/>`;
  const p = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
  const l = (d, s, w = 5, x = "") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const t = (x, y, s, z, f = D) => `<text x="${x}" y="${y}" font-size="${z}" font-weight="700" text-anchor="middle" fill="${f}">${s}</text>`;
  const st = (x, y, R, f = W, rot = 0) => `<path transform="translate(${x} ${y}) rotate(${rot})" d="${star5(R)}" fill="${f}" stroke="${f}" stroke-width="${R * .45}" stroke-linejoin="round"/>`;
  return {
    troi: [...Array(12)].map((_, i) => `<g transform="rotate(${i * 30})">${r(-5, -92, 10, i % 2 ? 16 : 24, "#fff3bf", 5, .9)}</g>`).join("") + c(0, 0, 60, G) + p("M-44 20Q-20 6 0 22T46 18A60 60 0 0 1-44 40Z", "#ff8a2e", .45) + c(-18, -20, 7, "#f08a1e", .6) + c(20, -30, 4, "#f08a1e", .6),
    trang: l("M-74 62Q-10 88 48 46", W, 4, 'stroke-dasharray="2 12"') + c(-62, 40, 26, "#48b6ff") + p("M-80 32Q-66 22-58 34T-44 46Q-60 60-74 54Z", "#7be3a0") + c(28, -14, 52, G) + `<g fill="#f5a93a" opacity=".55"><circle cx="8" cy="-34" r="9"/><circle cx="48" cy="-22" r="12"/><circle cx="24" cy="14" r="7"/></g>`,
    kim: `<clipPath id="kc"><circle r="96"/></clipPath><g clip-path="url(#kc)"><circle r="96" fill="#ffb27a" opacity=".35"/>` + p("M-100 46H100V100H-100Z", D, .45) + p("M-100 46Q-60 26-30 44T40 40T100 46V60H-100Z", D, .6) + c(6, -22, 50, W, .12) + c(6, -22, 34, W, .16) + c(6, -22, 21, "#fff3bf") + spark(6, -22, 3.6, .9) + "</g>",
    tho: `<g transform="rotate(-18)">` + l("M-88 0A88 22 0 0 1 88 0", "#ffe9b0", 11) + c(0, 0, 50, G) + p("M-49-10Q0 4 49-10L48 6Q0 20-48 6Z", "#f0962c", .45) + l("M-88 0A88 22 0 0 0 88 0", "#fff3d0", 11) + "</g>" + c(72, -58, 9, W, .85),
    moc: c(0, -6, 54, "#ffd9a0") + `<clipPath id="mc"><circle cy="-6" r="54"/></clipPath><g clip-path="url(#mc)">` + r(-60, -36, 120, 12, "#e08a4a", 0) + r(-60, -10, 120, 16, "#d9733c", 0) + r(-60, 20, 120, 10, "#e08a4a", 0) + `<ellipse cx="22" cy="14" rx="14" ry="9" fill="#b8432c"/></g>` + c(-84, 72, 8, "#ffd95e") + c(-36, 78, 7, W) + c(24, 78, 12, "#d8c7ff") + c(76, 70, 10, "#a99be0"),
    neutron: p("M0 0L-46-100H6Z", W, .35) + p("M0 0L46 100H-6Z", W, .35) + l("M-70 18A74 26 0 1 0 70-18", "#8fe9ff", 4, 'opacity=".7"') + c(0, 0, 34, W, .25) + c(0, 0, 25, "#dff8ff") + c(-7, -8, 7, W),
    den: `<g transform="rotate(-14)">` + `<ellipse rx="92" ry="26" fill="#ff8f3e"/><ellipse rx="78" ry="18" fill="#ffd95e"/>` + c(0, 0, 52, "#ffb347") + c(0, 0, 44, "#0d0626") + p("M-90 4A92 26 0 0 0 90 4A92 14 0 0 1-90 4Z", "#fff3bf") + "</g>",
    tau: `<g transform="rotate(-20)">` + l("M-14 10L-84 44M14 10L70 52M0-10L-66-62", "#d8d2ff", 5) + p("M-54-24A56 40 0 0 0 54-24Z", W) + p("M-54-24A56 14 0 0 1 54-24A56 14 0 0 1-54-24Z", "#cfc6ff") + l("M0-24V-56", W, 4) + c(0, -58, 6, "#ffd95e") + r(-20, 12, 40, 24, "#8f7fe0", 5) + c(0, 24, 9, G) + "</g>",
    nga: `<g transform="rotate(-24)"><ellipse rx="96" ry="40" fill="#fff" opacity=".14"/>` + l("M-90 6C-70-46 30-52 52-8C60 18 6 26-14 12", "#e9c9ff", 9, 'opacity=".9"') + l("M90-6C70 46-30 52-52 8C-60-18-6-26 14-12", "#bfe0ff", 9, 'opacity=".9"') + `<ellipse rx="26" ry="17" fill="url(#g)"/></g>`,
    bang: p("M-34 34L96-92L-14 54Z", W, .35) + p("M-34 34L70-60L-22 48Z", "#fff3bf", .7) + c(-32, 42, 17, G) + p("M-90-50L-40-96L-84-44Z", W, .4) + p("M20 80L66 38L26 86Z", W, .4),
    banh: r(-62, 18, 124, 52, "#ff9ec4", 12) + p("M-62 32Q-46 50-31 32T0 32T31 32T62 32V26Q62 18 50 18H-50Q-62 18-62 26Z", W) + r(-42, -16, 84, 36, "#ffd0e2", 10) + [-22, 22].map(x => r(x - 4, -48, 8, 34, "#7be3ff", 3) + p(`M${x}-72Q${x + 12}-56 ${x}-50Q${x - 12}-56 ${x}-72Z`, "#ffd95e")).join("") + r(-78, 68, 156, 9, W, 5),
    giay: [0, 1, 2, 3, 4, 5].map(i => p(`M${-58 + i * 3} ${70 - i * 16}L0 ${52 - i * 16}L${58 - i * 3} ${70 - i * 16}L0 ${88 - i * 16}Z`, i % 2 ? "#ffe1ec" : W)).join("") + l("M0-36V-62", W, 4, 'stroke-dasharray="1 9"') + c(0, -80, 17, G),
    cua: [-62, 0, 62].map((x, i) => r(x - 25, -44, 50, 104, ["#ffd95e", "#7be3ff", "#ffd95e"][i], 8) + (i === 1 ? r(x - 18, -36, 36, 96, D, 5) : r(x - 17, -35, 34, 38, W, 5, .35) + c(x + 14, 16, 4, D)) + t(x, -56, i + 1, 22, W)).join("") + st(0, 22, 13, "#ffd95e"),
    xu: c(26, 18, 46, "#e08a1e") + c(20, 12, 46, G) + l("M20-22A34 34 0 1 1 19.900-22", "#e08a1e", 4) + st(20, 14, 15, "#e08a1e") + `<ellipse cx="-48" cy="-46" rx="26" ry="11" transform="rotate(-30-48-46)" fill="url(#g)"/>` + l("M-70 6Q-82-10-76-26M-34 0Q-20-14-22-30", W, 4, 'opacity=".7"'),
    lich: r(-60, -54, 120, 116, W, 16) + p("M-60-24V-38Q-60-54-44-54H44Q60-54 60-38V-24Z", "#ff5f8f") + r(-34, -68, 9, 26, D, 4) + r(25, -68, 9, 26, D, 4) + [...Array(12)].map((_, i) => c(-36 + i % 4 * 24, -4 + (i / 4 | 0) * 22, 7.500, i === 6 ? "#ffab2e" : "#d9cff5")).join("") + st(68, 54, 17, "#ffd95e", 12),
    lan: `<clipPath id="lc"><circle r="96"/></clipPath><g clip-path="url(#lc)"><circle r="96" fill="#ffb27a" opacity=".35"/>` + c(0, 18, 46, G) + p("M-100 26Q-60 6-24 26T44 24T100 22V100H-100Z", D, .75) + l("M-80-14A84 84 0 0 1 80-14", W, 4, 'stroke-dasharray="2 12" opacity=".8"') + l("M-20 52H20M-32 68H32", "#ffd95e", 5, 'opacity=".7"') + "</g>"
  };
})();
const tranh = (k, cls = "") => `<svg class="${cls}" viewBox="-104 -104 208 208" aria-hidden="true"><defs>${GOLD}</defs>${HINH[k]}</svg>`;
const ICON = {
  choi: `<path d="M20.500 14.200A8.700 8.700 0 1 1 10 3.500a7 7 0 0 0 10.500 10.700Z"/>`,
  hoc: `<path d="M12 6.500C9.500 4.500 6 4.300 3 5v13.500c3-.7 6.500-.5 9 1.500 2.500-2 6-2.200 9-1.500V5c-3-.7-6.500-.5-9 1.500Zm0 0V20"/>`,
  hang: `<path d="M7 4h10v5.500a5 5 0 0 1-10 0V4Zm0 1.500H3.800c0 3 1 5 3.700 5.300M17 5.500h3.200c0 3-1 5-3.700 5.300M12 14.500V18m-4 2.500h8"/>`
};
