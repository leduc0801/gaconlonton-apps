# Đua Lên Mây (Cloud Race Math)

Game luyện Toán Lớp 1–5: trả lời đúng là nhân vật nhảy lên đám mây cao hơn. App iOS = trang web trong `NhayMay/www` gói trong vỏ SwiftUI + WKWebView. Đặt ở repo này để dùng chung khóa App Store Connect.

- `www/bank.js`: ngân hàng câu hỏi (lấy từ Bé vui học Toán), `www/game.js`: toàn bộ trò chơi, `www/rt.js`: kết nối phòng online.
- Chơi cùng bạn: 2 bạn 1 máy (không cần mạng) và phòng online mã 4 số qua Supabase Realtime (kênh broadcast + presence `nhaymay-<mã>`, project `so-va-sao-do-vui`). Không có bảng, không lưu dữ liệu, không chat.
- Nhánh: `nhaymay/sim` (build Simulator + ảnh ở `nhaymay/shots`), `nhaymay/check` (thêm Bundle ID), `nhaymay/testflight` (upload TestFlight).

© 2026 gaconlonton
