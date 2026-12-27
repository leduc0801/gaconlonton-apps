// Máy đặt ngôn ngữ khác tiếng Việt: thay nội dung 12 khoá và phần thưởng bằng bản tiếng Anh (giữ nguyên mã bài và đáp án).
(function () {
  if (!window.EN) return;
  const E = {}; (window.NOIDUNG_EN || []).forEach(k => E[k.id] = k);
  const ok = (window.NOIDUNG || []).every(k => { const e = E[k.id]; return e && e.bai.length === k.bai.length && e.bai.every((b, i) => b.id === k.bai[i].id && b.cau.length === k.bai[i].cau.length); });
  if (ok) window.NOIDUNG = window.NOIDUNG.map(k => E[k.id]);
  const QE = window.QUA_EN || {};
  Object.keys(window.QUA || {}).forEach(id => { const e = QE[id]; if (e) { window.QUA[id].hay = e.hay; window.QUA[id].meo = e.meo; } });
  try { document.getElementById("bar").setAttribute("aria-label", "Navigation"); } catch (e) {}
})();
