# Bộ hình Phi Công Toán Học v0.10 – Visual Refresh toàn bộ

## Cách dùng
1. Giải nén cả thư mục và giữ nguyên cấu trúc:
   ```
   dist/PhiCongToanHoc.html (hoặc src/index.html khi phát triển)
   assets/   (41 file PNG và thư mục ui/ chứa 13 icon)
   ```
2. Thay từng file PNG trong `assets/` bằng hình mới. **Giữ nguyên tên file.**
3. Mở lại file HTML bằng Chrome. Game tự dùng hình mới, không cần sửa code.
   - Xem số hình đang được dùng tại ⚙️ Phụ huynh → mục "Hình ảnh".
   - File nào thiếu hoặc lỗi thì game tự dùng hình vẽ mặc định.
4. Dựng lại bản chơi: **bấm đúp `build.bat`** (Windows, cần cài Node.js từ nodejs.org). File này tạo:
   - `dist/PhiCongToanHoc.html` + `dist/assets/` (bản thường),
   - `dist/PhiCongToanHoc_1file.html` (1 file duy nhất, đã nhúng hết hình – dùng để gửi/lưu Drive),
   - `www/index.html` (cho bản iOS/Capacitor).
5. Xem nhanh toàn bộ hình hiện tại: `docs/XEM_TRUOC_bo_hinh.png và docs/XEM_TRUOC_bo_nen.png`.

> 18 hình vũ trụ hiện là **hình vẽ tạm bằng code** (đơn giản). Đây là nhóm nên nhờ GPT vẽ lại trước.

> Lưu ý: nếu không gói lại thành 1 file thì phải luôn để file HTML và thư mục `assets` **cạnh nhau**.

## Yêu cầu chung cho mọi hình (trừ ảnh nền bg_*)
- **Nền trong suốt (transparent PNG)**, không có viền trắng.
- Hình nằm sát khung, ít khoảng trống thừa.
- Game tự co giãn và giữ đúng tỉ lệ, nên chỉ cần làm **gần đúng tỉ lệ dài × rộng** ghi trong bảng.
- **Hướng:**
  - 6 máy bay của người chơi quay đầu về **PHẢI**.
  - Chim quay về **PHẢI** (game tự lật lại cho chim bay sang trái).
  - Máy bay chướng ngại (`enemy_plane`), `ufo`, `alien_ship` quay về **TRÁI** (bay ngược chiều người chơi).
  - Sao chổi (`comet`): đầu bên **TRÁI**, đuôi kéo về **PHẢI**.
  - `asteroid` (thiên thạch) game tự xoay tròn, nên vẽ cân đối mọi phía.
- Phong cách thống nhất cho cả bộ, có thể dán đoạn này vào đầu mỗi câu lệnh cho ChatGPT:
  > *Cute 2D cartoon game sprite for kids, flat vector style, bright cheerful colors, thick soft dark outline, simple shading, side view, transparent background, no text, centered.*

## Danh sách file

### Thế giới 1 – 🌍 Trái Đất (cửa 1–100) và hình dùng chung
| File | Kích thước gợi ý | Mô tả | Gợi ý câu lệnh (tiếng Anh) |
|---|---|---|---|
| plane_airliner.png | 240×120 | Máy bay chở khách (người chơi) | side view of a cute white passenger airliner with red and blue stripes and round windows, facing right |
| plane_prop.png | 240×120 | Máy bay cánh quạt | side view of a cute small yellow propeller plane, facing right |
| plane_jet.png | 240×120 | Tiêm kích phản lực | side view of a cute gray jet fighter with cockpit canopy and small afterburner flame, facing right |
| plane_heli.png | 240×120 | Trực thăng | side view of a cute red helicopter with top rotor and tail rotor, facing right |
| plane_biplane.png | 240×120 | Máy bay hai tầng cánh | side view of a cute red vintage biplane, facing right |
| plane_shuttle.png | 240×120 | Tàu vũ trụ | side view of a cute white space shuttle with orange engine flame, facing right |
| enemy_plane.png | 240×110 | Máy bay chướng ngại, màu tím | side view of a cute purple cartoon airplane, facing LEFT |
| bird.png | 120×90 | Chim (chướng ngại) | cute blue cartoon bird flying with wings up, facing right |
| balloon.png | 140×180 | Khinh khí cầu (chướng ngại) | colorful striped hot air balloon with small basket |
| cloud_storm.png | 260×140 | Mây bão (chướng ngại) | dark gray angry storm cloud, cartoon |
| lightning.png | 70×240 | Tia sét (đứng dọc) | tall vertical yellow cartoon lightning bolt, glowing |
| warning.png | 80×80 | Biển báo sắp có sét | yellow triangle warning sign with exclamation mark |
| star.png | 80×80 | Ngôi sao thưởng | shiny golden five-pointed star with orange outline, sparkle |
| flag_off.png | 70×90 | Cờ hồi sinh chưa qua | small white checkpoint flag on a gray pole, waving to the right |
| flag_on.png | 70×90 | Cờ hồi sinh đã qua | same flag but red |
| cloud.png | 400×120 | Mây bay sát phía trước (trang trí, hơi trong) | wide fluffy white cloud, soft blue shading at bottom |
| deco_cloud.png | 260×110 | Mây trang trí phía xa | soft distant white cloud, simple |
| airport_start.png | 340×220 | Nhà ga sân bay xuất phát | cute small airport terminal building with control tower, side view, no text |
| airport_end.png | 440×260 | Sân bay đích (to hơn, có cờ) | bigger cute airport terminal with control tower and a flag, festive, side view, no text |
| bg_1.png | 1920×540 | Nền trời ban ngày | seamless horizontally tileable cartoon daytime sky with sun, soft distant hills at bottom, 1920x540, **không cần nền trong suốt** |
| bg_2.png | 1920×540 | Nền trời hoàng hôn | same style, sunset orange sky |
| bg_3.png | 1920×540 | Nền trời tím hồng | same style, pink-purple dreamy sky |
| bg_4.png | 1920×540 | Nền trời đêm | same style, night sky with moon and stars |

### Thế giới 2 – 🪐 Hệ Mặt Trời (cửa 101–200)
| File | Kích thước | Mô tả | Gợi ý câu lệnh (tiếng Anh) |
|---|---|---|---|
| asteroid.png | 120×100 | Thiên thạch (thay chim) | cute round brown cartoon asteroid with craters, roughly circular |
| ufo.png | 240×110 | Đĩa bay (thay máy bay tím) | cute silver flying saucer with glass dome and colorful lights, side view, slightly tilted LEFT |
| satellite.png | 180×140 | Vệ tinh (thay khinh khí cầu) | cute cartoon satellite with two blue solar panels and a small dish |
| ion_cloud.png | 260×140 | Mây ion (thay mây bão) | glowing purple electric space cloud with small sparks, cartoon |
| laser.png | 70×240 | Tia plasma đứng dọc (thay sét) | tall vertical glowing cyan and magenta energy beam |
| deco_nebula.png | 260×110 | Tinh vân trang trí xa | soft pink-purple distant nebula wisp, very soft edges, semi-transparent |
| space_dust.png | 400×120 | Bụi sao bay sát phía trước | wide faint band of tiny white space dust particles, mostly transparent |
| launchpad.png | 340×220 | Bệ phóng xuất phát | cute rocket launch pad with small rocket and launch tower, side view, flat ground at the bottom, no text |
| spaceport.png | 440×260 | Trạm vũ trụ đích | cute domed space station base on rocky ground with antenna dish, side view, flat ground at the bottom, no text |
| bg_5.png | 1920×540 | Nền Hệ Mặt Trời | seamless horizontally tileable cartoon outer-space background, dark navy with stars, a few small planets (red, ringed gold), gray rocky moon ground strip at the bottom, 1920x540, **không cần nền trong suốt** |

### Thế giới 3 – ✨ Ngân Hà (cửa 201–300)
| File | Kích thước | Mô tả | Gợi ý câu lệnh (tiếng Anh) |
|---|---|---|---|
| comet.png | 200×100 | Sao chổi (thay chim) | cute glowing comet, icy blue head on the LEFT, long light-blue tail trailing to the RIGHT |
| alien_ship.png | 240×110 | Tàu lạ (thay máy bay tím) | cute friendly green alien spaceship, side view, facing LEFT |
| space_probe.png | 140×180 | Tàu thăm dò (thay khinh khí cầu) | cute deep-space probe with big dish antenna on top and thin legs, like Voyager, cartoon |
| spaceport.png | (dùng chung) | Điểm xuất phát | như thế giới 2 |
| star_gate.png | 440×260 | Cổng sao – đích | glowing round star gate portal with golden ring and swirling cyan center, on a flat platform, side view, no text |
| bg_7.png | 1920×540 | Nền Ngân Hà | seamless horizontally tileable cartoon background of the Milky Way: dark blue sky with a bright glowing band of countless stars across the middle, soft dark dust lanes, dark blue glow strip at the bottom, 1920x540, **không cần nền trong suốt** |

### Thế giới 4 – 🌌 Vũ trụ (cửa 301–400)
| File | Kích thước | Mô tả | Gợi ý câu lệnh (tiếng Anh) |
|---|---|---|---|
| black_hole.png | 120×120 | Hố đen tí hon (thay chim, game tự xoay) | cute small cartoon black hole: black centre with a glowing orange-pink swirling ring, round |
| alien_ship.png, space_probe.png | (dùng chung) | Tàu lạ, tàu thăm dò | như thế giới 3 |
| star_gate.png | (dùng chung) | Điểm xuất phát | như thế giới 3 |
| wormhole.png | 440×260 | Hố giun – đích | glowing swirling blue-purple wormhole tunnel portal on a flat platform, side view, no text |
| bg_6.png | 1920×540 | Nền vũ trụ sâu | seamless horizontally tileable cartoon deep-space background with purple and blue nebulae, a spiral galaxy, many stars, faint purple glow strip at the bottom, 1920x540, **không cần nền trong suốt** |

`ion_cloud`, `laser`, `deco_nebula`, `space_dust` dùng chung cho thế giới 2, 3 và 4.

## Mẹo khi nhờ ChatGPT vẽ
- Vẽ **từng hình một**. Mỗi lần nhắc lại đoạn phong cách chung để cả bộ trông giống nhau.
- Nếu ChatGPT trả về nền trắng, nhắc lại: *"regenerate with transparent background (PNG with alpha)"*.
- Ảnh nền bg_* phải **nối liền hai mép trái–phải** (seamless) vì game lặp ảnh liên tục khi bay.
- Không để chữ trong hình. Game tự viết tên sân bay và thành phố.

- Nền vũ trụ bg_5, bg_6, bg_7: phần **dải đất/ánh sáng ở đáy** khoảng 60–80 px để bệ phóng, trạm vũ trụ, cổng sao, hố giun "đứng" lên trên.
- Muốn đổi icon ứng dụng iOS: thay `docs/AppIcon-1024.png` (1024×1024, không trong suốt, không bo góc).
