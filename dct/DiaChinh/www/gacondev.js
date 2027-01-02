/* Mở trang nhà phát triển gaconlonton bằng trình duyệt ngoài (Safari). © 2026 gaconlonton
   gaconDev(kids, en): kids=true thì hỏi một phép nhân cho bố mẹ trước khi mở. App không gửi gì đi. */
(function () {
  var PAGE = 'https://claude.ai/artifact/87zbrNEGATnQhzbYgBD5jK';
  function go(en) { location.href = PAGE + (en ? '#en' : '#vi'); }
  var B = 'font:inherit;font-size:17px;font-weight:700;min-height:46px;padding:0 22px;border-radius:14px;border:0;cursor:pointer;';
  window.gaconDev = function (kids, en) {
    if (!kids) { go(en); return; }
    var old = document.getElementById('gdv'); if (old) old.remove();
    var a = 12 + Math.floor(Math.random() * 8), b = 6 + Math.floor(Math.random() * 4);
    var o = document.createElement('div');
    o.id = 'gdv';
    o.setAttribute('style', 'position:fixed;inset:0;z-index:2147483000;background:rgba(20,10,60,.72);display:flex;align-items:center;justify-content:center;padding:20px');
    o.innerHTML = '<div role="dialog" aria-modal="true" style="background:#fff;color:#2b1a66;border-radius:22px;padding:22px 20px;max-width:340px;width:100%;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.3)">' +
      '<h3 style="margin:0 0 8px;font-size:21px">' + (en ? 'For grown-ups' : 'Dành cho bố mẹ') + '</h3>' +
      '<p style="margin:0 0 12px;font-size:15px;line-height:1.4">' + (en ? 'This opens the gaconlonton website in Safari. Please enter the answer to continue.' : 'Mục này mở trang web gaconlonton bằng Safari. Bố mẹ nhập kết quả để tiếp tục.') + '</p>' +
      '<p style="font-size:28px;font-weight:700;margin:0 0 10px">' + a + ' × ' + b + ' = ?</p>' +
      '<input id="gdvI" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" style="font:inherit;font-size:22px;width:130px;text-align:center;padding:8px;border:2px solid #c9bdf3;border-radius:12px;-webkit-user-select:text;user-select:text;color:#2b1a66;background:#fff">' +
      '<p id="gdvE" style="color:#d9485b;min-height:20px;margin:6px 0 8px;font-size:14px"></p>' +
      '<div style="display:flex;gap:10px;justify-content:center"><button id="gdvC" type="button" style="' + B + 'background:#eee8ff;color:#2b1a66">' + (en ? 'Cancel' : 'Huỷ') + '</button>' +
      '<button id="gdvO" type="button" style="' + B + 'background:#ffd257;color:#2b1a66">' + (en ? 'Open' : 'Mở') + '</button></div></div>';
    document.body.appendChild(o);
    var i = document.getElementById('gdvI');
    function close() { o.remove(); }
    function ok() {
      if (parseInt(i.value, 10) === a * b) { close(); go(en); }
      else { document.getElementById('gdvE').textContent = en ? 'Not quite. Ask a grown-up to help.' : 'Chưa đúng. Nhờ bố mẹ giúp nhé.'; i.value = ''; }
    }
    document.getElementById('gdvC').onclick = close;
    document.getElementById('gdvO').onclick = ok;
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter') ok(); });
    o.addEventListener('click', function (e) { if (e.target === o) close(); });
    setTimeout(function () { try { i.focus(); } catch (e) {} }, 60);
  };
})();
