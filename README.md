# Sticker iMessage — gaconlonton

Hai app chỉ có gói sticker (Sticker Pack Extension, không có code):
- **Gà Con** (`com.leduc.gaconsticker`, phần mở rộng `.stickers`): 24 sticker, art/gacon
- **Dinoheart** (`com.leduc.dinoheart`, phần mở rộng `.stickers`): 16 sticker, art/dino

Đổi ảnh: thay PNG trong `art/<app>/` (618x618, nền trong suốt) rồi chạy `python3 tools/make_assets.py`
(tạo lại `*/Stickers.xcstickers`: sticker 408x408 lưới regular + bộ icon iMessage).

CI: `.github/workflows/stk-testflight.yml`. Nhánh `stk/check` = đăng ký Bundle ID + archive thử,
`stk/testflight` = archive không ký, ký lúc export, upload TestFlight. `ci/APPS` chọn app.

© 2026 gaconlonton
