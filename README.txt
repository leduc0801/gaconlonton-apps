BIRD UP! - phiên bản iOS (Swift + SpriteKit)

Cách build:
1. Giải nén, mở file BirdUp.xcodeproj bằng Xcode 15 trở lên.
2. Bấm vào project BirdUp > target BirdUp > tab "Signing & Capabilities".
3. Chọn Team (Apple ID của anh). Nếu Xcode báo trùng Bundle ID thì đổi
   com.hoang.birdup thành tên khác, ví dụ com.hoang.birdup2.
4. Cắm iPhone, chọn iPhone ở thanh trên cùng, bấm Run (Cmd+R).
   Lần đầu trên iPhone: Cài đặt > Cài đặt chung > Quản lý VPN & thiết bị > tin cậy nhà phát triển.
   iOS 16+: bật Cài đặt > Quyền riêng tư & Bảo mật > Chế độ nhà phát triển.

Thông tin:
- Bundle ID: com.hoang.birdup, phiên bản 1.0 (build 1), iOS 15 trở lên, iPhone + iPad, màn hình dọc.
- Toàn bộ hình vẽ bằng code (CoreGraphics), âm thanh tạo bằng code, không có file ảnh/âm thanh ngoài icon.
- Kỷ lục, coin, thống kê, bảng vàng lưu trong máy (UserDefaults).

File:
- BirdUp/AppDelegate.swift, GameViewController.swift: khởi động app, chia sẻ, rung.
- BirdUp/GameScene.swift: logic game + vẽ khung hình.
- BirdUp/Art.swift: vẽ chim, xương rồng, nền sa mạc, nút, bảng gỗ.
- BirdUp/Sfx.swift: âm thanh. BirdUp/Store.swift: lưu điểm.
