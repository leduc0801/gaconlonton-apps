# VN30F

Bảng phân tích kỹ thuật hợp đồng tương lai VN30F1M (khung 1 phút).

- `server/` — bản gốc chạy trên Windows: FastAPI + vnstock (`app.py`) phục vụ `dashboard.html`.
- `VN30F/` — app iOS (SwiftUI, Swift Charts, iOS 17+). Lấy nến 1 phút trực tiếp từ máy chủ biểu đồ Vietcap,
  tính EMA 9/21/50, RSI 14, MACD, ATR, Bollinger, động lượng khối lượng, điểm tổng và thiên hướng 30 phút,
  kèm kiểm chứng nhanh luật EMA 9/21. Có dữ liệu mô phỏng và nạp CSV.
- Build trên GitHub Actions (`.github/workflows/ios.yml`): XcodeGen tạo project từ `project.yml`.
  TestFlight: chạy workflow với `upload=true` hoặc push nhánh `release/testflight`.
  Cần secrets APPLE_TEAM_ID, ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8.

Không phải khuyến nghị đầu tư.
