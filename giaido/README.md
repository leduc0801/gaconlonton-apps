# Bé Giải Đố · Puzzle Kids

App iOS cho trẻ học giải đố, mở đầu bằng khối lập phương 3x3 (cách cho người mới, 8 bước từng lớp) và Tháp Hà Nội.
Giao diện là trang HTML trong WKWebView (`GiaiDo/www`), chạy không cần mạng, không thu thập dữ liệu, tiến độ lưu trên máy.

- `www/khoi.js`: mô hình khối 3x3, nước đi, bộ giải từng bước (dùng cho gợi ý / làm giúp). Kiểm thử: `node tests/solver.cjs 1000`.
- `www/khoi3d.js`: vẽ khối 3D bằng CSS, kéo để xoay, có kiểu trải phẳng 2D.
- `www/app.js`: khung dùng chung (trang chủ, bản đồ bước, bài học, luyện tập, sao, cài đặt). Mỗi trò đăng ký bằng `PUZZLE({...})`.
- `www/mod_khoi.js`, `mod_thap.js`, `mod_truot.js`, `mod_den.js`, `mod_sudoku.js`: các trò hiện có (khối 3x3, Tháp Hà Nội, Trượt số, Tắt đèn, Sudoku trái cây 4x4). Thêm trò mới = thêm một file `mod_*.js` theo cùng mẫu và một dòng `<script>` trong `index.html`.
- Bấm thử toàn app: `JSDOM=<đường dẫn jsdom> node tests/clicks.cjs`.
- CI: đổi dòng 1 của `ci/giaido/RUN` (sim | check | testflight) rồi push nhánh `claude/project-thread-rjdy7b` → workflow `GiaiDo`.

Không dùng nhãn hiệu "Rubik" trong tên app hay trang store.
