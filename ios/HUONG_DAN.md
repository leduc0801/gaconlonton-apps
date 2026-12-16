# Đưa Little Pilot Math (Phi Công Toán Học) lên App Store

Máy Windows không build iOS trực tiếp được, nên app được build trên máy chủ macOS của Expo (EAS), giống cách đã làm với Hissa.

## Một lần bấm
1. Bấm đúp **`build_ios.bat`**.
2. Khi được hỏi: đăng nhập Expo, đăng nhập Apple ID (Team "Le Duc") + mã 2FA, chọn **Yes** cho các câu hỏi tạo chứng chỉ/hồ sơ và tạo app trên App Store Connect.
3. Chờ 15–30 phút: bản build tự lên **App Store Connect › TestFlight**.

## Sau khi có build
Điền trang app trên App Store Connect theo `store/APP_STORE_LISTING.md`, tải ảnh trong `store/screenshots/`, chọn build, rồi **Submit for Review**.

## Cập nhật bản game mới
Chạy `build.bat` của game → `update_game.bat` → tăng `version`/`buildNumber` trong `app.json` → `build_ios.bat`.
