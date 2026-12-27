// Ngôn ngữ: tiếng Việt khi máy đặt tiếng Việt, còn lại tiếng Anh.
window.EN = (() => { try { const l = (navigator.languages && navigator.languages[0]) || navigator.language || "vi"; return !String(l).toLowerCase().startsWith("vi"); } catch (e) { return false; } })();
window.LX = (vi, en) => window.EN ? en : vi;
try { document.documentElement.lang = window.EN ? "en" : "vi"; } catch (e) {}
