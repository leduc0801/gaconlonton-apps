# Tầm nhìn & Lộ trình – Phi công Toán học

## 1. Tầm nhìn
**Mỗi bài Toán là một bình nhiên liệu cho chuyến bay khám phá thế giới.**

Đối tượng là học sinh tiểu học lớp 1–5. Câu hỏi bám chương trình GDPT 2018, sách *Kết nối tri thức*. Bé lái máy bay từ Việt Nam đi khắp các châu lục, rồi rời Trái Đất bay vào Hệ Mặt Trời, Ngân Hà và Vũ trụ. Mỗi điểm đến cho bé một kiến thức địa lý, lịch sử hoặc khoa học, thường gắn với con số để liên hệ với Toán.

### Nguyên tắc thiết kế
1. **Toán là cốt lõi, game là động lực.** Trung bình 1–2 phút chơi thì có 1 câu hỏi. Câu sai có lời giải từng bước.
2. **Thích ứng.** Chủ đề bé làm sai nhiều sẽ được hỏi nhiều hơn. Phụ huynh chọn phạm vi chủ đề theo học kì.
3. **Không gây ức chế.** Có 3 mức độ khó, có cờ hồi sinh, va chạm không làm mất sao.
4. **Offline và riêng tư.** Không cần mạng, không quảng cáo, không thu thập dữ liệu. Phù hợp nhóm App Store Kids.
5. **Nội dung tách khỏi code.** Thêm lớp, điểm đến, máy bay hay hình ảnh chỉ cần sửa dữ liệu, không đụng vào lõi game.

## 2. Bản đồ hành trình
| Chương | Phạm vi | Trạng thái |
|---|---|---|
| 1 · Việt Nam 🇻🇳 | Hà Nội → Hạ Long → Huế → Đà Nẵng → Nha Trang → Đà Lạt → TP.HCM → Phú Quốc | ✅ Có trong game |
| 2 · Châu Á 🌏 | Bangkok, Singapore, Bắc Kinh, Seoul, Tokyo, New Delhi, Dubai | ✅ Có trong game |
| 3 · Châu Phi & Châu Âu 🌍 | Cairo, Rome, Paris, London | ✅ Có trong game |
| 4 · Châu Mỹ & Châu Đại Dương 🌎 | New York, Rio de Janeiro, Sydney | ✅ Có trong game |
| 5 · Hệ Mặt Trời 🪐 | Trạm ISS, Mặt Trăng, Sao Hỏa, Sao Mộc, Sao Thổ, Sao Thiên Vương, Sao Hải Vương | 📝 Đã có dữ liệu (`SPACE_STOPS`), chưa mở |
| 6 · Ngân Hà 🌌 | Mặt Trời, sao Bắc Đẩu, chòm sao, tâm Ngân Hà | 💡 Ý tưởng |
| 7 · Vũ trụ ✨ | Thiên hà Tiên Nữ (Andromeda), tinh vân, lỗ đen | 💡 Ý tưởng |

**Gợi ý mở rộng:**
- **Mỗi chương có chướng ngại riêng.** Ví dụ: sa mạc có bão cát; Bắc Âu có cực quang; vũ trụ có thiên thạch, vệ tinh, rác vũ trụ.
- **Đổi phương tiện theo chương.** Máy bay dùng cho các chương trên Trái Đất; sang chương Vũ trụ thì dùng tàu vũ trụ.
- **Mở chương theo lớp.** Mỗi lớp có cả hành trình. Lớp cao hơn đi xa hơn hoặc gặp câu hỏi khó hơn trên cùng bản đồ.

## 3. Lộ trình phát triển
| Giai đoạn | Thời gian (dự kiến) | Nội dung chính |
|---|---|---|
| **GĐ0 – Bản mẫu** ✅ | 11/2026 | Lớp 1 & 4; 21 chặng thế giới; 6 máy bay, 3 độ khó; HTML offline; chạm trên điện thoại; tự lưu |
| **GĐ1 – Hoàn thiện cho 2 bé dùng** | 12/2026 – 01/2027 | Bộ hình mới làm bằng ChatGPT; nhạc nền; giao diện iPhone tối ưu (toàn màn hình, nút gọn); đối chiếu câu hỏi với mục lục SGK; theo dõi 2 bé chơi để chỉnh độ khó |
| **GĐ2 – Đủ 5 lớp** | Quý 1/2027 | Ngân hàng câu hỏi Lớp 2, 3, 5; nhiều hồ sơ bé trên 1 máy; báo cáo cho phụ huynh theo tuần; bản đồ thế giới để chọn chặng; chướng ngại riêng cho từng chương |
| **GĐ3 – App iOS** | Quý 2/2027 | Đóng gói Capacitor → TestFlight → App Store (nhóm Kids); lưu bền bằng Capacitor Preferences hoặc SQLite; có thể thêm đồng bộ iCloud |
| **GĐ4 – Vũ trụ** | Nửa cuối 2027 | Mở Chương 5–7; tàu vũ trụ và chướng ngại vũ trụ; câu đố khoa học kết hợp Toán |

## 4. Lưu ý khi lên App Store (cần kiểm tra lại hướng dẫn mới nhất của Apple)
- **Nhóm Kids Category:**
  - Không dùng quảng cáo hay công cụ thống kê (analytics) của bên thứ ba.
  - Phải có *cổng phụ huynh* (parental gate) trước mọi liên kết ra ngoài hoặc mua hàng.
- **Quyền riêng tư:** khai báo nhãn quyền riêng tư (Privacy label) là "Không thu thập dữ liệu".
- **Kiếm tiền (nếu muốn):** các hướng hợp lệ là trả phí một lần, hoặc miễn phí chương 1 và mở khóa các chương/lớp sau, có cổng phụ huynh. Không dùng quảng cáo.

## 5. Chỉ số đánh giá
- Số câu đúng trên tổng số câu, theo từng chủ đề.
- Số chủ đề có tỉ lệ đúng từ 80% trở lên.
- Số phút học mỗi tuần.
- Số chặng đã bay.
- Kết quả bài kiểm tra trên lớp của bé (phụ huynh tự ghi nhận).
