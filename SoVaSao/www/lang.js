// Ngôn ngữ: tiếng Việt khi máy đặt tiếng Việt, còn lại tiếng Anh.
window.EN = (() => { try { const l = (navigator.languages && navigator.languages[0]) || navigator.language || "vi"; return !String(l).toLowerCase().startsWith("vi"); } catch (e) { return false; } })();
window.LX = (vi, en) => window.EN ? en : vi;
window.ordE = n => { n = Number(n); const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" })[n % 10] || "th"; return n + s; };
try { document.documentElement.lang = window.EN ? "en" : "vi"; } catch (e) {}
