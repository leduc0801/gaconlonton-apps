// HissaTheme.swift — theme chung kiểu Hissa cho app gaconlonton (Thu Chi Gọn, Lịch Gọn, ...)
// Nguồn: theme.ts + lib/ui.tsx của Hissa. Chỉ màu/kiểu dáng, không đụng tính năng.
import SwiftUI

extension Color {
    init(hissaHex h: UInt32) {
        self.init(.sRGB, red: Double((h >> 16) & 0xFF) / 255, green: Double((h >> 8) & 0xFF) / 255,
                  blue: Double(h & 0xFF) / 255, opacity: 1)
    }
    // Nền & chữ
    static let hBg        = Color(hissaHex: 0xF3F4F1)  // nền màn hình
    static let hPaper     = Color(hissaHex: 0xFFFFFF)  // thẻ
    static let hInk       = Color(hissaHex: 0x15211B)  // chữ chính
    static let hSoft      = Color(hissaHex: 0x5A655E)  // chữ phụ
    static let hFaint     = Color(hissaHex: 0x8A938C)  // gợi ý, icon tắt
    static let hLine      = Color(hissaHex: 0xE3E6DF)  // viền thẻ
    static let hLine2     = Color(hissaHex: 0xEEF1EC)  // vạch chia, nền pill xám
    // Màu chức năng
    static let hEmerald   = Color(hissaHex: 0x0E7C5A)  // khoản THU, câu đúng, xong (màu nghĩa, dùng chung)
    static let hEmeraldDeep = Color(hissaHex: 0x0A5C43)
    static let hEmeraldTint = Color(hissaHex: 0xE4F2EC)
    static let hAmber     = Color(hissaHex: 0xC0770A)  // nhắc, sắp tới, cảnh báo nhẹ
    static let hAmberDeep = Color(hissaHex: 0x8A5405)
    static let hAmberTint = Color(hissaHex: 0xFBEFD7)
    static let hBrick     = Color(hissaHex: 0xC0432A)  // khoản CHI, xoá, vượt ngân sách
    static let hBrickTint = Color(hissaHex: 0xF8E3DD)
}


// MARK: - Màu nhấn riêng từng app (theo màu nền icon, anh Đức dặn 26/12)
// Bố cục, nền, chữ, thẻ dùng chung; chỉ màu nhấn (nút chính, tab đang chọn, thanh tiến độ, ngày được chọn) đổi theo app.
// THU/đúng = hEmerald, CHI/xoá/sai = hBrick, nhắc = hAmber, sao/điểm vàng = hGold vẫn dùng chung.
struct HAccent { let main: Color; let deep: Color; let tint: Color }
extension HAccent {
    static let soGon   = HAccent(main: Color(hissaHex: 0x0E7C5A), deep: Color(hissaHex: 0x0A5C43), tint: Color(hissaHex: 0xE4F2EC)) // xanh ngọc
    static let lichGon = HAccent(main: Color(hissaHex: 0x8E3B5C), deep: Color(hissaHex: 0x6B2445), tint: Color(hissaHex: 0xF8E6EC)) // mận
    static let daoTao  = HAccent(main: Color(hissaHex: 0x2F5BB7), deep: Color(hissaHex: 0x1E3F8A), tint: Color(hissaHex: 0xE6EEFB)) // xanh dương
}
enum HTheme {
    /// Đặt một lần khi app khởi động, ví dụ trong init() của App: HTheme.accent = .lichGon
    static var accent: HAccent = .soGon
}
extension Color {
    static var hAccent: Color { HTheme.accent.main }
    static var hAccentDeep: Color { HTheme.accent.deep }
    static var hAccentTint: Color { HTheme.accent.tint }
    static let hGold = Color(hissaHex: 0xF6C24E)
}

/// Thẻ trắng viền mảnh bo 16 (Card của Hissa)
struct HCard: ViewModifier {
    func body(content: Content) -> some View {
        content.padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color.hPaper, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).stroke(Color.hLine, lineWidth: 1))
    }
}
extension View {
    func hCard() -> some View { modifier(HCard()) }
    /// Nền màn hình kiểu Hissa cho List/Form/ScrollView
    func hScreen() -> some View {
        self.scrollContentBackground(.hidden).background(Color.hBg.ignoresSafeArea())
    }
}

/// Nút chính / phụ (Btn của Hissa): cao ~50, bo 13, chữ 15 đậm
struct HButtonStyle: ButtonStyle {
    enum Kind { case primary, ghost, danger }
    var kind: Kind = .primary
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: 15, weight: .bold))
            .frame(maxWidth: .infinity).padding(.vertical, 15)
            .foregroundStyle(kind == .primary ? Color.white : (kind == .danger ? Color.hBrick : Color.hAccentDeep))
            .background(kind == .primary ? Color.hAccent : Color.clear, in: RoundedRectangle(cornerRadius: 13, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 13, style: .continuous)
                .stroke(kind == .primary ? .clear : (kind == .danger ? Color(hissaHex: 0xE7C4BB) : Color.hAccent), lineWidth: 1))
            .opacity(configuration.isPressed ? 0.8 : 1)
    }
}

/// Nhãn nhỏ bo tròn (Pill của Hissa)
struct HPill: View {
    enum Tone { case acc, grn, amb, red, gray }
    let text: String; var tone: Tone = .gray
    var body: some View {
        let c: (Color, Color) = switch tone {
            case .acc: (.hAccentTint, .hAccentDeep); case .grn: (.hEmeraldTint, .hEmeraldDeep); case .amb: (.hAmberTint, .hAmberDeep)
            case .red: (.hBrickTint, .hBrick);         case .gray: (.hLine2, .hSoft) }
        Text(text).font(.system(size: 11, weight: .bold))
            .padding(.horizontal, 9).padding(.vertical, 4)
            .foregroundStyle(c.1).background(c.0, in: Capsule())
    }
}
