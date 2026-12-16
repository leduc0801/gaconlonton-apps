# Kiến trúc kỹ thuật

## Nguyên tắc
- **Thuần HTML, CSS và JavaScript.** Không dùng framework và không có bước biên dịch phức tạp. Mở `src/index.html` là chạy được.
- **Một mã nguồn cho 3 đầu ra:**
  - HTML dùng hình rời trong `assets/`
  - HTML 1 file, nhúng sẵn hình
  - `www/` cho app iOS
- **Dữ liệu tách khỏi lõi game:** câu hỏi theo lớp, điểm đến, máy bay, độ khó và hình ảnh đều nằm riêng.

## Thứ tự nạp script
Thứ tự được khai báo trong `src/index.html`:

`core/state` → `core/util` → `questions/registry` → `questions/grade1` → `questions/grade4` → `game/destinations` → `game/sprites` → `game/engine` → `game/controls` → `game/quiz` → `ui/ui`

`tools/build.mjs` đọc danh sách thẻ script giữa hai dấu `<!--BUILD:SCRIPTS-->` và gộp tất cả vào 1 thẻ `<script>`. Khi thêm file `.js` mới, chỉ cần thêm 1 thẻ script vào danh sách này.

## Định dạng dữ liệu

### Câu hỏi
Mỗi lớp đăng ký một khối `GRADES[n]` trong `questions/gradeN.js`:
```js
GRADES[n] = { name:'Lớp n', ready:true,
  topics:{ key:{ n:'Tên chủ đề', hk:1 } },
  gen:{ key: () => question } }
```
Hàm `gen` trả về 1 trong 2 dạng câu hỏi:
```js
// trắc nghiệm
{ type:'mc', text, visual, opts:[html,...], ai:<chỉ số đáp án đúng>, explain }
// nhập số
{ type:'num', text, visual, ans:<số nguyên>, unit, explain }
```
- `visual` là HTML hoặc SVG minh họa, có thể để trống.
- `explain` là lời giải, hiện ra khi bé trả lời.
- Câu hỏi được sinh ngẫu nhiên, nên mỗi lần chơi bé gặp số liệu khác nhau.

**Thêm lớp mới:**
1. Tạo file `questions/gradeN.js` theo mẫu trên, đặt `ready:true`.
2. Thêm thẻ `<script>` cho file đó vào `src/index.html`.

Màn chọn lớp tự hiện lớp mới, không cần sửa gì thêm.

### Điểm đến (`game/destinations.js`)
```js
{ c:'asia', city:'Tokyo', country:'Nhật Bản', flag:'🇯🇵', code:'HND', bg:3, fact:'…' }
```
- Mỗi chặng bay từ `STOPS[i]` đến `STOPS[i+1]`.
- Bay hết danh sách thì sang vòng 2.
- Giai đoạn Vũ trụ: chuyển dữ liệu từ `SPACE_STOPS` sang `STOPS`, hoặc tách thành hành trình riêng.

### Máy bay và độ khó (`game/engine.js`)
- `PLANES`:
  - `sp`: tốc độ bay
  - `ag`: độ linh hoạt khi lên xuống
  - `tank`: quãng đường đi được với 1 bình xăng 100 ⭐
- `DIFF`:
  - `ob`: mật độ chướng ngại
  - `spd`: tốc độ chướng ngại
  - `hp`: số trái tim
  - `cp`: số đoạn chia chặng bay; số cờ hồi sinh bằng `cp − 1`

**Thêm máy bay mới:**
1. Thêm 1 dòng vào `PLANES`.
2. Thêm tên hình tương ứng vào `ASSETS` (trong `sprites.js`).
3. Thêm hàm vẽ mặc định, hoặc chỉ cần đặt file PNG vào `assets/`.

### Hình ảnh (`game/sprites.js`)
- `ASSETS` khai báo tên và kích thước chuẩn của từng hình.
- Khi chạy, game vẽ sẵn hình mặc định bằng code, sau đó tìm hình thay thế theo thứ tự ưu tiên:
  1. `window.EMBED_ASSETS[tên]` (bản 1 file, hình đã nhúng)
  2. `assets/tên.png`

  Tìm được hình nào thì dùng hình đó thay cho hình mặc định.
- Hình luôn được vẽ giữ đúng tỉ lệ, trong khung kích thước cố định.

## Lưu trữ
- Toàn bộ tiến độ nằm trong biến `S`, lưu vào `localStorage` với khóa `phicong_toanhoc_v1`.
- Các thông tin theo từng lớp:
  - `S.grade`: lớp đang chọn
  - `S.tp[lớp]`: các chủ đề phụ huynh bật cho lớp đó
  - `S.st[lớp][chủ đề]`: số câu đúng/tổng cho từng chủ đề
- Thời điểm lưu:
  - Ngay khi qua cờ, khi trả lời câu hỏi, khi đóng tab hoặc chuyển ứng dụng.
  - Khi nạp xăng hoặc nhặt sao: lưu trễ khoảng 0,8 giây.
- Dữ liệu từ bản game Lớp 4 cũ (khóa `toan_lop4_phicong_v2`) được tự chuyển sang trong lần mở đầu tiên.
- **Việc cần làm ở GĐ3 (app iOS):** trên iOS, `localStorage` của WKWebView có thể bị hệ điều hành xóa khi máy thiếu dung lượng. Cần ghi thêm một bản vào `@capacitor/preferences`; khi mở app, nếu `localStorage` trống thì nạp lại từ bản này.

## Vòng lặp game (`engine.js`)
- **Tốc độ khung hình:** cố định 60 bước mỗi giây, chạy theo bộ cộng dồn thời gian để tốc độ game như nhau trên mọi máy.
- **Màn chơi:** được sinh ngẫu nhiên nhưng có *seed* theo số chặng và độ khó. Vì vậy mở lại sẽ gặp đúng màn cũ, và cờ hồi sinh vẫn khớp vị trí.
- **Chướng ngại:** chỉ bắt đầu chuyển động khi đi vào màn hình. Va chạm kiểm tra bằng khung chữ nhật, được thu nhỏ hơn hình vẽ để bé né dễ hơn.
- **Nhiên liệu:** mỗi bước trừ một lượng bằng quãng đường vừa bay. Hết bình thì tự đổi 100 ⭐ lấy bình mới; nếu không đủ sao thì hiện câu hỏi.

## Kiểm thử đã làm (bản 0.3)
- Sinh hàng trăm câu cho mỗi chủ đề của Lớp 1 và Lớp 4: không lỗi, không ra NaN, câu trắc nghiệm luôn có đáp án đúng.
- Kiểm tra lưu và tải lại trang, hoàn thành chặng, đổi lớp, điều khiển chạm trên khung hình iPhone (giả lập trên Chrome).
