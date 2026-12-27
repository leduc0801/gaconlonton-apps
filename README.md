# Vũ Trụ Mỗi Ngày · Space Daily (gaconlonton)

App iOS: trang web trong `VuTru/www` gói trong vỏ Swift (WKWebView), cùng kiểu Đố Sao. Không mạng, không thu dữ liệu; tiến độ lưu trên máy; nhắc mỗi ngày bằng thông báo nội bộ.

- Nội dung: `VuTru/www/bai1.js`, `bai2.js`, `bai3.js` (40 bài, mỗi bài 4 thẻ + 2 câu đố, song ngữ vi/en), chuyện lạ `LA` ở cuối `bai3.js`.
- Giao diện A/B/C và icon A/B/C (bộ chung nhánh Kiến thức) đổi được trong tab Cài đặt.
- Kiểm thử: `node tests/smoke.cjs` (cần jsdom).
- CI: `.github/workflows/vutru-testflight.yml` (nhánh vutru/sim, vutru/check, vutru/testflight).
