# Bé vui học Toán (iOS)

App iOS cho bé học Toán Lớp 1–5 với hai nhân vật Thỏ & Mèo và Phi công. Toàn bộ nội dung là trang HTML
`BeVuiHocToan/www/index.html` đóng gói trong app (chạy offline), bọc bằng WKWebView trong SwiftUI.

- Mọi câu hỏi là chọn đáp án, không bật bàn phím. Đổi tên bé = chọn tên và hình trong danh sách.
- Tiến độ lưu trong app (UserDefaults) qua cầu nối `window.webkit.messageHandlers.store`.
- Build: push nhánh `bevui/check` (build thử) hoặc `bevui/testflight` (archive + upload TestFlight).

© 2026 gaconlonton
