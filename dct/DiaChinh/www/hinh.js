// Hình vẽ của app (vẽ riêng, SVG): la bàn linh vật, tranh cho từng bài, biểu tượng thanh điều hướng.
// Phong cách nhánh Kiến thức của gaconlonton: hình trắng kính mờ, điểm nhấn vàng. Không vẽ bản đồ hay biên giới.
const spark = (x, y, s, f = "#fff", o = 1) => `<path opacity="${o}" transform="translate(${x} ${y}) scale(${s})" d="M0-18C2-5 5-2 18 0C5 2 2 5 0 18C-2 5-5 2-18 0C-5-2-2-5 0-18Z" fill="${f}"/>`;
const DEFS = '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7A3"/><stop offset="1" stop-color="#F6B73C"/></linearGradient><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#DCE3FF"/></linearGradient>';

// La bàn: 5 kim sáng dần theo số câu đúng. f từ 0 tới 1.
function compass(f, cls = "", size = 0, label = "") {
  const n = Math.round(f * 5);
  const pts = [...Array(5)].map((_, k) => {
    const a = -90 + k * 72;
    return `<path transform="rotate(${a + 90})" d="M0-92L12-46L0-38L-12-46Z" fill="${k < n ? "url(#g)" : "#ffffff30"}" stroke="${k < n ? "#F6B73C" : "#ffffff50"}" stroke-width="2" stroke-linejoin="round"/>`;
  }).join("");
  const ticks = [...Array(40)].map((_, k) => `<path transform="rotate(${k * 9})" d="M0-${k % 2 ? 30 : 33}V-36" stroke="#fff" stroke-width="${k % 2 ? 1.5 : 2.5}" opacity=".55"/>`).join("");
  return `<svg class="art ${cls}" viewBox="-100 -100 200 200" ${size ? `width="${size}" height="${size}"` : ""} role="img" aria-label="${label || LX(`La bàn sáng ${n} trên 5 kim`, `Compass: ${n} of 5 points lit`)}"><defs>${DEFS}</defs>${pts}<circle r="40" fill="url(#w)" opacity=".16"/><circle r="38" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>${ticks}<g class="kim"><path d="M0-28L7 0L0 6L-7 0Z" fill="url(#g)"/><path d="M0 28L7 0L0-6L-7 0Z" fill="#fff" opacity=".85"/></g><circle r="4.5" fill="#24104f"/></svg>`;
}

const HINH = (() => {
  const W = "url(#w)", G = "url(#g)", S = "#fff";
  const c = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
  const r = (x, y, w, h, f, rx = 6, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${o}"/>`;
  const p = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
  const l = (d, s, w = 6, o = 1, x = "") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}" ${x}/>`;
  const globe = (R = 62) => c(0, 0, R, W) + l(`M${-R} 0H${R}`, "#8fa2e8", 3, .7) + l(`M0 ${-R}V${R}`, "#8fa2e8", 3, .7) + `<ellipse rx="${R * .45}" ry="${R}" fill="none" stroke="#8fa2e8" stroke-width="3" opacity=".7"/>` + l(`M${-R * .87} ${-R * .5}Q0 ${-R * .62} ${R * .87} ${-R * .5}M${-R * .87} ${R * .5}Q0 ${R * .38} ${R * .87} ${R * .5}`, "#8fa2e8", 3, .7);
  const wave = y => l(`M-90 ${y}q15-8 30 0t30 0t30 0t30 0t30 0t30 0`, S, 4, .45);
  const ship = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p("M-26 0H26L18 12H-18Z", W)}${r(-16, -12, 22, 12, G, 2)}${r(8, -8, 6, 8, S, 1, .8)}</g>`;
  const shore = (side) => side < 0 ? p("M-100-100H-38Q-20-60-34-20T-30 40Q-46 80-40 100H-100Z", W, .9) : p("M100-100H40Q26-60 38-20T30 40Q44 80 42 100H100Z", W, .9);
  return {
    cau: globe() + l("M-80 20A84 30 -18 0 0 80-20", G, 6) + spark(62, -62, 1.4, "#FFE7A3"),
    nui: p("M-90 70L-30-30L0 10L30-50L90 70Z", W) + p("M30-50L44-26L34-30L24-20L14-30Z", S) + p("M-30-30L-18-10L-28-14L-38-6Z", S) + l("M-90 70H90", G, 6) + c(62, -60, 14, G),
    "trai-tim": globe(60) + `<ellipse cx="4" cy="-6" rx="30" ry="20" fill="${G}" opacity=".9"/>` + l("M-26-6H34", "#fff", 3, .9, 'stroke-dasharray="4 7"') + spark(70, -64, 1.2, "#FFE7A3"),
    tau: wave(40) + wave(58) + ship(0, 30, 2.1) + l("M-4-6V-60", S, 4) + p("M-2-58L40-30L-2-20Z", G) + c(-62, -58, 12, G),
    "vanh-dai": `<ellipse rx="84" ry="56" fill="none" stroke="${G}" stroke-width="16" opacity=".95"/>` + `<ellipse rx="44" ry="28" fill="${W}"/>` + [[-84, 0], [84, 0], [0, -56], [0, 56]].map(([x, y]) => c(x, y, 6, S)).join(""),
    an: r(-70, -56, 140, 100, W, 10) + l("M-50-30H50M-50-10H50M-50 10H20", "#8fa2e8", 5, .8) + c(46, 44, 24, G) + spark(46, 44, .7, "#fff"),
    can: l("M0-70V60M-50 60H50", S, 6) + l("M-70-44H70", G, 7) + l("M-70-44L-90 10H-50ZM70-44L50 10H90Z", S, 4) + p("M-92 10A22 10 0 0 0-48 10Z", W) + p("M48 10A22 10 0 0 0 92 10Z", W) + c(0, -70, 9, G),
    tim: p("M0 56C-70 10-74-40-40-52C-20-58-6-44 0-32C6-44 20-58 40-52C74-40 70 10 0 56Z", W) + spark(56, -60, 1.3, "#FFE7A3") + spark(-64, -40, .8, "#FFE7A3", .9) + c(0, -6, 14, G, .9),
    eo: shore(-1) + shore(1) + wave(70) + ship(-2, -2, 1.5) + l("M0-90V-34", G, 4, .9, 'stroke-dasharray="3 9"'),
    kenh: r(-100, -100, 200, 64, W, 0, .9) + r(-100, 36, 200, 64, W, 0, .9) + wave(0) + ship(-10, -4, 1.4) + r(56, -36, 10, 72, G, 3) + r(-66, -36, 10, 72, G, 3, .6),
    bang: p("M-90 40L-60-10L-30 30L0-40L34 24L60-6L90 40Z", W) + p("M0-40L10-16L-2-20L-12-12Z", S) + wave(62) + ship(-40, 52, 1.1) + spark(66, -60, 1.2, "#FFE7A3"),
    dau: p("M0-74C20-40 44-14 44 16A44 44 0 0 1-44 16C-44-14-20-40 0-74Z", W) + p("M-22 18A22 22 0 0 0 0 40", "none") + l("M-20 14A22 22 0 0 0 4 38", G, 7) + c(58, -56, 12, G),
    khi: r(-86, 10, 120, 26, W, 13) + r(34, -2, 24, 50, W, 6) + l("M58 22H90", W, 14) + p("M-40-10C-30-34-10-44-12-70C6-56 14-34 6-10Z", G) + p("M-18-14C-12-28 0-34-2-48C10-38 12-24 6-14Z", S, .9),
    song: p("M-100-40Q-40-70 0-30T100-10V14Q40-6 0 14T-100-16Z", W, .95) + l("M-80-40Q-40-58 0-24T90-4", "#8fa2e8", 3, .8) + c(-60, 40, 12, G) + c(60, 44, 8, G, .8) + l("M-60 40L60 44", G, 3, .8, 'stroke-dasharray="3 7"'),
    da: p("M-50 40L-70 0L-40-40L10-50L60-20L62 30L10 56Z", W) + p("M-40-40L10-50L0-6ZM10-50L60-20L0-6Z", "#dce3ff") + p("M0-6L62 30L10 56Z", G, .85) + spark(66, -60, 1.1, "#FFE7A3"),
    lua: l("M0 70V-40", S, 5) + [-30, -10, 10, 30].map((y, i) => `<ellipse cx="${i % 2 ? 14 : -14}" cy="${y - 20}" rx="10" ry="20" transform="rotate(${i % 2 ? 30 : -30} ${i % 2 ? 14 : -14} ${y - 20})" fill="${G}"/>`).join("") + `<ellipse cx="0" cy="-58" rx="9" ry="18" fill="${G}"/>` + l("M-70 70H70", W, 6),
    chip: r(-46, -46, 92, 92, W, 12) + r(-24, -24, 48, 48, G, 6) + [-30, -10, 10, 30].map(v => l(`M${v}-46V-70M${v} 46V70M-46 ${v}H-70M46 ${v}H70`, S, 5, .9)).join(""),
    pin: r(-30, -64, 60, 124, W, 12) + r(-12, -76, 24, 14, W, 4) + r(-20, -8, 40, 60, G, 6) + p("M6-50L-10-22H2L-6 0L14-30H2Z", "#24104f", .6),
    nguoi: [[-44, 18, 1], [0, 0, 1.25], [44, 18, 1]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${c(0, -30, 15, W)}${p("M-24 30A24 28 0 0 1 24 30Z", W)}</g>`).join("") + spark(0, -66, 1, "#FFE7A3") + l("M-80 66H80", G, 6),
    "bat-tay": p("M-90-10L-50-30L-10-10L-30 20Z", W) + p("M90-10L50-30L10-10L30 20Z", W) + p("M-34 14L-6-10Q6-18 14-8L30 12Q20 30 4 30L-14 30Z", G) + c(0, -56, 10, G, .8),
    khien: p("M0-74L60-52V0C60 40 30 62 0 76C-30 62-60 40-60 0V-52Z", W) + p("M0-52L38-38V0C38 26 20 42 0 52Z", G, .9),
    co: l("M-40-76V76", S, 6) + p("M-37-70Q0-84 30-66T70-66V-6Q40-24 10-10T-37-8Z", W) + l("M-10-50V-24M-23-37H3", G, 8),
    khoa: r(-50, -6, 100, 76, W, 12) + l("M-30-6V-34A30 30 0 0 1 30-34V-6", S, 12) + c(0, 26, 10, G) + r(-4, 28, 8, 20, G, 3),
    thung: r(-70, -20, 60, 50, W, 4) + r(-6, -20, 60, 50, G, 4) + r(-38, -70, 60, 50, W, 4, .9) + l("M-70-4H-10M-6-4H54M-38-54H22", "#8fa2e8", 3, .7) + l("M-90 46H90", S, 6),
    qua: r(-56, -20, 112, 80, W, 8) + r(-64, -40, 128, 26, W, 6) + r(-8, -40, 16, 100, G, 2) + p("M0-40C-20-74-50-60-30-44ZM0-40C20-74 50-60 30-44Z", G),
    thap: p("M-30 70L-20-40H20L30 70Z", W) + r(-26, -60, 52, 22, W, 4) + p("M-34-60L0-84L34-60Z", G) + l("M-20-50L-90-80M20-50L90-80", G, 3, .8, 'stroke-dasharray="4 8"'),
    tien: c(-20, 10, 46, W) + c(-20, 10, 34, "none") + l("M-20-12V32M-6-4Q-20-14-32-4T-20 10T-8 22Q-20 34-34 24", "#8fa2e8", 6) + c(40, -30, 30, G) + spark(40, -30, .8, "#fff"),
    "cung-dien": p("M-84-10L0-64L84-10Z", G) + r(-78, -10, 156, 14, W, 2) + [-60, -30, 0, 30, 60].map(x => r(x - 6, 6, 12, 54, W, 3)).join("") + r(-84, 60, 168, 12, W, 2),
    "ban-tron": `<ellipse cx="0" cy="20" rx="70" ry="30" fill="${W}"/>` + [[-70, -6], [-36, -22], [0, -28], [36, -22], [70, -6]].map(([x, y]) => c(x, y - 14, 11, G)).join("") + `<ellipse cx="0" cy="14" rx="46" ry="14" fill="#8fa2e8" opacity=".35"/>`,
    but: r(-60, -70, 100, 130, W, 8) + l("M-42-44H22M-42-24H22M-42-4H4", "#8fa2e8", 5, .8) + p("M76-66L88-54L8 26L-8 30L-4 14Z", G) + l("M-40 36Q-20 20-8 34T20 30", "#24104f", 3, .6),
    "hai-cuc": c(-40, 0, 36, W) + c(40, 0, 36, G) + l("M-4-40V40", S, 3, .6, 'stroke-dasharray="4 8"') + spark(0, -64, .9, "#FFE7A3"),
    "dong-ho": c(0, 6, 62, W) + l("M0 6V-30M0 6L26 20", "#24104f", 6) + c(0, 6, 5, "#24104f") + [...Array(12)].map((_, k) => `<path transform="translate(0 6) rotate(${k * 30})" d="M0-52V-44" stroke="#8fa2e8" stroke-width="4" stroke-linecap="round"/>`).join("") + p("M-46-58L-30-74L-18-60Z", G) + p("M46-58L30-74L18-60Z", G),
    tuong: [-60, -20, 20, 60].map((x, i) => r(x - 20, -40 + (i % 2) * 10, 38, 96 - (i % 2) * 10, i === 2 ? G : W, 4, i === 2 ? .9 : 1)).join("") + l("M-90 58H90", S, 6) + spark(0, -70, 1, "#FFE7A3"),
    "sao-vong": [...Array(12)].map((_, k) => { const a = k * Math.PI / 6; return `<path transform="translate(${(62 * Math.sin(a)).toFixed(1)} ${(-62 * Math.cos(a)).toFixed(1)}) scale(.55)" d="M0-18C2-5 5-2 18 0C5 2 2 5 0 18C-2 5-5 2-18 0C-5-2-2-5 0-18Z" fill="${G}"/>`; }).join("") + c(0, 0, 30, W, .9)
  };
})();
function tranh(k, cls = "") { return `<svg class="tr ${cls}" viewBox="-100 -100 200 200" aria-hidden="true"><defs>${DEFS}</defs>${HINH[k] || HINH.cau}</svg>`; }

// Biểu tượng thanh điều hướng (nét)
const ICON = {
  nay: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  hanh: '<path d="M4 19c2-6 4-9 8-9s6-3 8-6"/><circle cx="4" cy="19" r="1.6"/><circle cx="12" cy="10" r="1.6"/><circle cx="20" cy="4" r="1.6"/>',
  so: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  them: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'
};
