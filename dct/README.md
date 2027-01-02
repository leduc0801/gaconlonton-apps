# Địa Chính Trị · Geopolitics (gaconlonton)

App iOS học địa chính trị mỗi ngày: trang web trong `DiaChinh/www` gói trong vỏ Swift (WKWebView), cùng nhánh Kiến thức với Đố Sao, Retail Data, Vũ Trụ Mỗi Ngày. Không mạng, không thu dữ liệu; tiến độ lưu trên máy; nhắc mỗi ngày bằng thông báo nội bộ.

- Nội dung: 40 bài song ngữ trong 5 hành trình (`bai_nen.js`, `bai_bien.js`, `bai_tai.js`, `bai_cong.js`, `bai_su.js`), sổ tay `sotay.js` (10 điểm nghẽn, 10 tổ chức, 25 mốc thời gian, 22 thuật ngữ, chuyện lạ). Trung lập, kiến thức phổ thông, không thời sự, không bản đồ.
- Khác Vũ Trụ Mỗi Ngày: la bàn 5 kim, tab Hành trình, Sổ tay và trò Xếp dòng thời gian.
- Icon: 5 phương án ở `ci/icon_src` (vẽ bằng `/mnt/project-files/dct/icon/tao_icon.py`). Icon chính đặt ở `www/cauhinh.js` (ICON_PRIMARY) rồi chạy `python3 ci/icons.py`.
- Kiểm thử: `node tests/clicks.cjs` (cần jsdom).
- CI: `.github/workflows/dct.yml`, chạy khi đổi `ci/dct/RUN`.
