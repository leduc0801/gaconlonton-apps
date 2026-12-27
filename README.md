# Đố Sao (tên cũ Số & Sao: Đố vui)

App iOS: trang web trong `SoVaSao/www` gói trong vỏ Swift. Đặt ở repo này để dùng chung khóa App Store Connect.

- `sosao/sim`: build và chụp màn hình trên Simulator, ảnh ở nhánh `sosao/shots`.
- `sosao/check`: như trên, kèm đăng ký Bundle ID và kiểm tra app trên App Store Connect.
- `sosao/testflight`: ký và đưa lên TestFlight.

Câu hỏi: `SoVaSao/www/questions.js`. App chỉ gửi mã câu và đúng/sai tới Supabase `so-va-sao-do-vui`; xem câu nhiều người sai ở view `cau_kho`.

Đua hạng và hội nhóm: màn hình ở `SoVaSao/www/dua.js`, máy chủ ở `may-chu/` (chạy `dua_hang.sql` rồi `dap_an.sql`). Khi thêm hoặc sửa câu hỏi phải cập nhật lại bảng đáp án `dua.cau`, nếu không lượt chơi hôm đó không tính hạng được.
