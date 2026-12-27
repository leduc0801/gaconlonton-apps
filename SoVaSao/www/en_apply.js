// Máy đặt ngôn ngữ khác tiếng Việt: thay câu đố, bài Tìm hiểu và chuyện lạ bằng bản tiếng Anh (giữ nguyên id và đáp án).
(function () {
  if (!window.EN) return;
  const QE = window.QUESTIONS_EN || {};
  (window.QUESTIONS || []).forEach(q => { const e = QE[q.id]; if (e && e.lua_chon.length === q.lua_chon.length) { q.cau = e.cau; q.lua_chon = e.lua_chon.slice(); q.giai_thich = e.giai_thich; } });
  const HE = {}; (window.HOC_EN || []).forEach(h => HE[h.id] = h);
  (window.HOC || []).forEach(h => { const e = HE[h.id]; if (e) { h.nhom = e.nhom; h.ten = e.ten; h.the = e.the; h.do = e.do; } });
  if (window.LA_EN && window.LA_EN.length) window.LA = window.LA_EN;
  try { document.getElementById("bar").setAttribute("aria-label", "Navigation"); } catch (e) {}
})();
