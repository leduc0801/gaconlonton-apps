# 1.0.0 (build 2) – tối ưu iPhone/iPad (28/11/2026)
- Màn chơi rộng theo tỉ lệ màn hình (tới 1280 điểm ảnh), không còn viền thừa hai bên trên iPhone.
- iPhone nằm ngang: ẩn thanh tiêu đề, thanh nút thành 2 cột icon tròn bên phải; tôn trọng tai thỏ/home bar; dựng dọc sẽ nhắc xoay ngang.
- iPad/laptop: giữ thanh nút có chữ, canvas lớn nhất có thể.
- Bộ icon tròn đồng bộ cho mọi nút và tiêu đề hộp thoại (thêm 9 icon: máy bay, giải toán, nhiệm vụ, kết quả, hộ chiếu, người chơi, EN, VI, tắt tiếng); trái tim HUD dùng icon.
- Nhà chứa máy bay hiện đúng ảnh máy bay đẹp ngay từ lần mở đầu.
- Chặn phóng to/bôi chọn chữ khi chạm trên iOS. Tên app: Little Pilot Math / Phi Công Toán Học. Icon app mới (tàu vũ trụ).

# Phi Công Toán Học – 1.0.0 (bản phát hành App Store)

## Rà soát trước khi phát hành (28/11/2026)
- Chơi thử tự động đủ 4 thế giới: chuyển thế giới, qua cửa 100, lưu và tải lại tiến độ. Không có lỗi JavaScript. Kiểm tra 256.000 câu hỏi ngẫu nhiên: không có câu sai đáp án.
- Màn hình iPhone nằm ngang: thanh nút gọn thành 1 hàng cuộn ngang, nút Dừng/Bay nằm đầu hàng; ẩn nút toàn màn hình khi thiết bị không hỗ trợ.
- Nén ảnh nhà ga và 4 nền Trái Đất: file 1 HTML giảm từ 10,2 MB còn 4,6 MB (nhìn bằng mắt không khác).
- Sao lưu tiến độ chạy đúng trong app iOS. Chốt phiên bản 1.0.0 và cố định phiên bản thư viện Capacitor.
- App iOS: xem thư mục `PhiCongToanHoc_iOS` bên cạnh.

# Phi Công Toán Học – Visual Refresh v0.10

## Nội dung cập nhật
- Thay mới toàn bộ 41 PNG trong `assets/`: 6 máy bay người chơi, máy bay đối thủ, chim, khinh khí cầu, mây bão, vật phẩm, phương tiện không gian, nhà ga, bệ phóng, trạm vũ trụ, cổng sao/hố giun và 7 nền thế giới.
- Bổ sung 13 icon giao diện PNG trong `assets/ui/`; các nút chính trên thanh công cụ đã được gắn icon.
- Giữ nguyên tên các sprite để tương thích với `src/js/game/sprites.js` và logic game.
- Cập nhật build để nhúng cả icon ở thư mục con vào HTML offline; bản HTML độc lập không cần thư mục assets đi kèm.

## Chạy game
- Mở `dist/PhiCongToanHoc_1file.html` để chơi offline bằng trình duyệt.
- Hoặc mở `dist/PhiCongToanHoc.html` khi giữ nguyên thư mục `dist/assets/`.
- `www/index.html` là bản web root đã build cho Capacitor.

## Build lại (Windows/macOS/Linux)
Cài Node.js, mở terminal tại thư mục dự án rồi chạy:
```bash
npm run build
npm run build:1file
npm run build:app
```

## Kiểm tra
Đã kiểm tra cú pháp JavaScript, build ba mục tiêu và kiểm tra file ZIP. Chưa thực hiện kiểm thử gameplay đầy đủ trên iPhone/iPad thực tế.
