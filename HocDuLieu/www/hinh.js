// Hình vẽ của app: trăng soi kính lúp (linh vật, cùng nhà Số & Sao), ngôi sao, huy hiệu, biểu tượng thanh điều hướng.
const star5 = (R, r = .55) => "M" + [...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * r : R; return (q * Math.cos(a)).toFixed(1) + " " + (q * Math.sin(a)).toFixed(1); }).join("L") + "Z";
const GOLD = '<linearGradient id="g" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset=".5" stop-color="#ffd95e"/><stop offset="1" stop-color="#ffab2e"/></linearGradient>';
const EYE = "#3a1d5c";
// mood: vui (cười tươi), cuoi (mỉm), ngu (lim dim); kinh = có kính lúp
function moon(mood = "cuoi", kinh = true, label = "Linh vật trăng") {
  const ln = d => `<path d="${d}" fill="none" stroke="${EYE}" stroke-width="5" stroke-linecap="round"/>`;
  const eyes = mood === "ngu" ? ln("M-42-4Q-32 4-22-4") + ln("M22-4Q32 4 42-4")
    : `<g class="eyes">${[-32, 32].map(x => `<ellipse cx="${x}" cy="-6" rx="10" ry="13" fill="${EYE}"/><circle cx="${x + 3.5}" cy="-11" r="4" fill="#fff"/>`).join("")}</g>`;
  const mouth = mood === "vui" ? `<path d="M-15 12Q0 32 15 12Z" fill="${EYE}" stroke="${EYE}" stroke-width="5" stroke-linejoin="round"/>` : ln(mood === "ngu" ? "M-6 18Q0 22 6 18" : "M-12 14Q0 25 12 14");
  const mag = kinh ? `<g transform="translate(50 52)"><path d="M24 24L52 52" stroke="#3a254f" stroke-width="15" stroke-linecap="round"/><path d="M24 24L50 50" stroke="#8b5a33" stroke-width="8" stroke-linecap="round"/><circle r="34" fill="#bfe9ff" stroke="#3a254f" stroke-width="7"/><g fill="#5a30c4"><rect x="-18" y="2" width="9" height="13" rx="2"/><rect x="-5" y="-8" width="9" height="23" rx="2"/><rect x="8" y="-17" width="9" height="32" rx="2"/></g><circle cx="-12" cy="-15" r="6" fill="#fff" opacity=".8"/></g>` : "";
  return `<svg class="art" viewBox="-104 -104 214 214" role="img" aria-label="${label}"><defs>${GOLD}</defs><circle r="92" fill="url(#g)" stroke="#3a254f" stroke-width="6"/><g fill="#f5a93a" opacity=".5"><circle cx="-52" cy="-46" r="12"/><circle cx="58" cy="-40" r="8"/><circle cx="-60" cy="44" r="7"/></g>${eyes}${mouth}<g fill="#ff8f6b" opacity=".85"><ellipse cx="-52" cy="16" rx="10" ry="6"/><ellipse cx="52" cy="16" rx="10" ry="6"/></g>${mag}</svg>`;
}
const bigStar = (s = 120) => `<svg viewBox="-40 -40 80 80" width="${s}" height="${s}" aria-hidden="true"><path d="${star5(26)}" fill="#ffd95e" stroke="#ffd95e" stroke-width="12" stroke-linejoin="round"/></svg>`;
// Huy hiệu khoá: ngôi sao có số khoá
const badge = (n, on) => `<svg viewBox="-40 -40 80 80" aria-hidden="true"><defs>${GOLD}</defs><circle r="34" fill="${on ? "url(#g)" : "#ffffff22"}" stroke="${on ? "#3a254f" : "#ffffff55"}" stroke-width="4"/><path d="${star5(16)}" fill="${on ? "#fff" : "#ffffff55"}" stroke="${on ? "#fff" : "#ffffff00"}" stroke-width="5" stroke-linejoin="round" transform="translate(0 -4)"/><text y="26" text-anchor="middle" font-size="13" font-weight="700" fill="${on ? "#3a1d5c" : "#ffffffaa"}">${n}</text></svg>`;
const LOCK = `<svg class="lk" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
const ICON = {
  hoc: `<path d="M12 6.5C9.5 4.5 6 4.3 3 5v13.5c3-.7 6.5-.5 9 1.5 2.5-2 6-2.2 9-1.5V5c-3-.7-6.5-.5-9 1.5Zm0 0V20"/>`,
  on: `<path d="M4 12a8 8 0 1 1 2.3 5.6M4 18v-6h6"/>`,
  sao: `<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.3 6.8 19.1l1-5.8L3.5 9.2l5.9-.8Z"/>`
};
// Biểu tượng phần thưởng sau mỗi bài: 8 đồ vật dân văn phòng, cùng nét viền với trăng.
const CUTE = (() => {
  const O = "#3a254f", s = `stroke="${O}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const spark = (x, y, r = 7, c = "#ffd95e") => `<path d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z" fill="${c}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>`;
  return {
    // bóng đèn ý tưởng
    den: `<path d="M-30-24A30 30 0 1 1 30-24Q30-6 16 8L14 22H-14L-16 8Q-30-6-30-24Z" fill="#ffe27a" ${s}/><path d="M-10-26Q-12-44 4-46" fill="none" stroke="#fff8d6" stroke-width="6" stroke-linecap="round"/><path d="M-8 20L-4-6M8 20L4-6M-4-6Q0-12 4-6" fill="none" stroke="#e0a21a" stroke-width="3.5" stroke-linecap="round"/><rect x="-15" y="22" width="30" height="16" rx="4" fill="#b8b2cf" ${s}/><path d="M-15 30H15" stroke="${O}" stroke-width="3"/><path d="M-7 38Q0 46 7 38" fill="#8c86a6" ${s}/><path d="M-46-58L-38-50M46-58L38-50M0-74V-64M-54-24H-44M54-24H44" stroke="#ffab2e" stroke-width="5" stroke-linecap="round"/>`,
    // cốc cà phê
    cafe: `<path d="M30-6Q50-6 50 10Q50 26 28 26" fill="none" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M30-6Q50-6 50 10Q50 26 28 26" fill="none" stroke="#7aa7ff" stroke-width="4" stroke-linecap="round"/><path d="M-36-16H36L30 34Q28 44 18 44H-18Q-28 44-30 34Z" fill="#7aa7ff" ${s}/><path d="M-36-16H36" stroke="${O}" stroke-width="5"/><ellipse cy="-16" rx="36" ry="7" fill="#8a5434" ${s}/><path d="M-22 12H22" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M-12-30Q-20-42-12-52Q-4-62-12-72M8-30Q0-42 8-52Q16-62 8-72" fill="none" stroke="#c9c2e0" stroke-width="5" stroke-linecap="round"/>${spark(42, -44)}`,
    // biểu đồ đi lên
    bieu: `<rect x="-50" y="-60" width="100" height="104" rx="14" fill="#fff" ${s}/><rect x="-36" y="10" width="16" height="22" rx="3" fill="#9b7cf0" ${s}/><rect x="-8" y="-6" width="16" height="38" rx="3" fill="#5db8ff" ${s}/><rect x="20" y="-24" width="16" height="56" rx="3" fill="#5fd39a" ${s}/><path d="M-38-14L-12-30L4-22L32-48" fill="none" stroke="#ff7a59" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M18-50L34-50L34-34" fill="none" stroke="#ff7a59" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${spark(-40, -66, 8)}`,
    // chồng đồng xu
    xu: `${[24, 8, -8].map(y => `<ellipse cx="-14" cy="${y + 12}" rx="30" ry="10" fill="#ffc93c" ${s}/><path d="M-44 ${y + 4}V${y + 12}M16 ${y + 4}V${y + 12}" stroke="${O}" stroke-width="5"/><ellipse cx="-14" cy="${y + 4}" rx="30" ry="10" fill="#ffd95e" ${s}/>`).join("")}<circle cx="24" cy="-24" r="28" fill="#ffd95e" ${s}/><circle cx="24" cy="-24" r="19" fill="none" stroke="#e8a420" stroke-width="4"/><path d="${star5(11)}" fill="#fff3bf" stroke="#b9740f" stroke-width="3" stroke-linejoin="round" transform="translate(24 -23)"/>${spark(-40, -40, 8)}`,
    // kính lúp soi dữ liệu
    kinh: `<rect x="-52" y="-58" width="78" height="96" rx="10" fill="#fff" ${s}/><path d="M-38-38H10M-38-24H0M-38-10H12M-38 4H-6M-38 18H6" stroke="#c9c2e0" stroke-width="5" stroke-linecap="round"/><path d="M22 22L42 42" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path d="M22 22L40 40" stroke="#8b5a33" stroke-width="8" stroke-linecap="round"/><circle cx="6" cy="4" r="28" fill="#bfe9ff" fill-opacity=".85" ${s}/><path d="M-6 10L2 0L10 6L20-8" fill="none" stroke="#5a30c4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-8-10Q-4-18 4-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    // khiên an toàn
    khien: `<path d="M0-64Q24-50 46-52Q48 0 26 26Q14 38 0 46Q-14 38-26 26Q-48 0-46-52Q-24-50 0-64Z" fill="#5fd39a" ${s}/><path d="M0-50Q16-40 32-40Q32 0 16 18Q8 26 0 32Z" fill="#8ee6b8"/><path d="M-18-8L-4 6L22-22" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M-18-8L-4 6L22-22" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".25"/>${spark(44, -62, 7)}`,
    // cúp
    cup: `<path d="M-30-40Q-56-40-50-16Q-44 2-22 2M30-40Q56-40 50-16Q44 2 22 2" fill="none" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M-30-40Q-56-40-50-16Q-44 2-22 2M30-40Q56-40 50-16Q44 2 22 2" fill="none" stroke="#ffc93c" stroke-width="4" stroke-linecap="round"/><path d="M-32-56H32V-30Q32 10 0 14Q-32 10-32-30Z" fill="#ffd95e" ${s}/><path d="M-18-46V-28Q-18-10-6-4" fill="none" stroke="#fff3bf" stroke-width="6" stroke-linecap="round"/><rect x="-8" y="12" width="16" height="16" fill="#e8a420" ${s}/><rect x="-26" y="28" width="52" height="16" rx="4" fill="#9b7cf0" ${s}/>${spark(-46, -62, 7)}${spark(48, -58, 6, "#fff")}`,
    // sổ checklist
    so: `<rect x="-42" y="-58" width="84" height="102" rx="10" fill="#ffefb0" ${s}/><rect x="-16" y="-66" width="32" height="16" rx="5" fill="#b8b2cf" ${s}/>${[-34, -10, 14].map((y, i) => `<rect x="-30" y="${y - 7}" width="14" height="14" rx="3" fill="#fff" stroke="${O}" stroke-width="3.5"/>${i < 2 ? `<path d="M-27 ${y}L-23 ${y + 4}L-15 ${y - 6}" fill="none" stroke="#2fb36f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : ""}<path d="M-6 ${y}H30" stroke="#c9a94a" stroke-width="5" stroke-linecap="round"/>`).join("")}<path d="M50-20L20 30L12 34L14 26L44-24Z" fill="#ff8f6b" ${s}/><path d="M44-24L50-20" stroke="${O}" stroke-width="5"/>`
  };
})();
const cute = (k, size = 120) => `<svg viewBox="-64 -82 128 132" width="${size}" height="${size}" aria-hidden="true">${CUTE[k] || CUTE.den}</svg>`;
