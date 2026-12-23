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
