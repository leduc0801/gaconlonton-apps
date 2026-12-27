# Chill chill

App iOS nhỏ màu hồng pastel: lướt từng thẻ mỗi ngày (câu vui, fun fact, nhiệm vụ nhỏ, món ăn xinh, tâm trạng, góc vẽ, nhạc chill tự tạo, bài hát hôm nay, pháo hoa) và đếm ngày tới cuối tuần và các ngày lễ sắp tới gần nhất (dương và âm lịch). Trang web trong `ChillChill/www` gói trong vỏ Swift (WKWebView).

- Không mạng, không tài khoản, không thu thập dữ liệu. Mọi thứ (tranh, tâm trạng, chuỗi ngày, cài đặt) lưu trong file trên máy (`Application Support/chill_state.json`). Chỉ mở YouTube khi người dùng bấm một bài hát.
- Nhắc mỗi ngày: thông báo cục bộ (UNUserNotificationCenter), trang soạn sẵn 60 ngày tới, đặt lại mỗi lần mở app.
- Tết Âm: `www/lunar.js`, thuật toán âm lịch Việt Nam (múi giờ +7), đúng cho mọi năm.
- Font Baloo 2 và Nunito (SIL OFL) đóng gói sẵn trong `www/fonts`.
- Nhánh: `chill/sim` (build + ảnh Simulator ở `chill/shots`), `chill/check` (Bundle ID + kiểm tra app record), `chill/testflight` (upload TestFlight), `chill/store` (điền hồ sơ), `chill/submit` (gửi duyệt, chỉ khi được đồng ý).
- App Store: https://apps.apple.com/app/id6851499941 (app id 6851499941).
