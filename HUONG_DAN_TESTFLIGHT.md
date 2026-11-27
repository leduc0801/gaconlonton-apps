# Bird Up – Tự động build & đẩy TestFlight (GitHub Actions)

Mỗi lần push lên nhánh `main` (hoặc bấm **Run workflow**), GitHub dùng máy macOS để archive, ký số tự động và upload lên TestFlight. Build number = số lần chạy workflow, nên luôn tăng.

## Bước 1 – Apple (làm 1 lần)
1. Cần tài khoản **Apple Developer Program** (99 USD/năm). Lấy **Team ID** (10 ký tự) tại developer.apple.com > Account > Membership details.
2. Đăng ký Bundle ID: developer.apple.com > Identifiers > (+) > App IDs > App > Explicit: `com.hoang.birdup` (nếu bị trùng, dùng tên khác, vd `com.leduc.birdup`).
3. Tạo app: appstoreconnect.apple.com > Apps > (+) New App > iOS, tên "Bird Up" (nếu trùng tên thì đổi, vd "Bird Up!"), chọn Bundle ID ở bước 2, SKU bất kỳ (vd `birdup001`).
4. Tạo API key: App Store Connect > Users and Access > Integrations > App Store Connect API > Team Keys > (+). Role: **Admin** (bắt buộc để CI tự tạo chứng chỉ phân phối). Tải file `AuthKey_XXXX.p8` (chỉ tải được 1 lần), ghi lại **Key ID** và **Issuer ID**.

## Bước 2 – GitHub
1. Tạo repo **Private** trên github.com (vd `bird_up`), đẩy toàn bộ thư mục này lên nhánh `main` (GitHub Desktop: File > Add local repository > chọn thư mục > Publish; hoặc kéo-thả trên web).
   **Kích hoạt workflow:** file workflow đang nằm ở `ci/testflight.yml`. Trên repo GitHub: Add file > Create new file > đặt tên `.github/workflows/testflight.yml` > dán toàn bộ nội dung `ci/testflight.yml` > Commit. (Hoặc tự tạo thư mục `.github\workflows` trong máy và chép file vào trước khi push.)
2. Repo > Settings > Secrets and variables > Actions > **New repository secret**, tạo 4 secret:

| Tên | Giá trị |
|---|---|
| `APPLE_TEAM_ID` | Team ID |
| `ASC_KEY_ID` | Key ID |
| `ASC_ISSUER_ID` | Issuer ID |
| `ASC_KEY_P8_BASE64` | Nội dung file .p8 dạng base64 (lệnh bên dưới) |

Lấy base64 trên Windows (PowerShell):
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$HOME\Downloads\AuthKey_XXXX.p8")) | Set-Clipboard
```
→ dán vào secret `ASC_KEY_P8_BASE64`.

3. (Chỉ khi đổi Bundle ID) tab **Variables** > New variable: `BUNDLE_ID` = Bundle ID mới.

## Bước 3 – Chạy
Repo > Actions > **iOS -> TestFlight** > Run workflow (hoặc push code). ~5–10 phút build, Apple xử lý thêm 5–30 phút. Sau đó vào App Store Connect > TestFlight, thêm tester (Internal Testing) và cài bằng app TestFlight trên iPhone.

## Lỗi thường gặp
- `No profiles for 'com.hoang.birdup'` / `No Account` → API key không phải Admin, hoặc Bundle ID chưa đăng ký/khác với biến `BUNDLE_ID`.
- `No suitable application records were found` → chưa tạo app ở App Store Connect (bước 1.3) hoặc Bundle ID không khớp.
- `bundle version must be higher` → build trùng số; chạy lại workflow (số tự tăng).
- Log chi tiết: tải artifact **build-logs** ở trang lần chạy bị lỗi.
