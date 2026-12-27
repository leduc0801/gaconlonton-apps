import SwiftUI

enum Fmt {
    static let num: NumberFormatter = {
        let f = NumberFormatter()
        f.numberStyle = .decimal
        f.groupingSeparator = "."
        f.decimalSeparator = ","
        f.usesGroupingSeparator = true
        f.maximumFractionDigits = 0
        return f
    }()
    static func plain(_ v: Int64) -> String { num.string(from: NSNumber(value: v)) ?? "\(v)" }
    static func money(_ v: Int64) -> String { plain(v) + " đ" }
    static func signed(_ v: Int64, _ k: Kind) -> String { (k == .thu ? "+" : "-") + plain(v) }
    /// 14,3 tr · 850 k
    static func short(_ v: Int64) -> String {
        let a = Double(abs(v)); let sign = v < 0 ? "-" : ""
        if a >= 1_000_000_000 { return sign + String(format: Lang.vi ? "%.1f tỷ" : "%.1f B", a / 1_000_000_000).replacingOccurrences(of: ".", with: ",") }
        if a >= 1_000_000 { return sign + String(format: Lang.vi ? "%.1f tr" : "%.1f M", a / 1_000_000).replacingOccurrences(of: ".", with: ",") }
        if a >= 1_000 { return sign + String(format: "%.0f k", a / 1_000) }
        return sign + String(format: "%.0f", a)
    }
    static let vi = Locale(identifier: "vi_VN")
    /// Ngôn ngữ ngày tháng: theo ngôn ngữ giao diện.
    static let dl = Locale(identifier: Lang.vi ? "vi_VN" : "en_US")
    static let day: DateFormatter = { let f = DateFormatter(); f.locale = dl; f.dateFormat = "EEEE, dd/MM"; return f }()
    static let time: DateFormatter = { let f = DateFormatter(); f.locale = dl; f.dateFormat = "HH:mm"; return f }()
    static let date: DateFormatter = { let f = DateFormatter(); f.locale = dl; f.dateFormat = "dd/MM/yyyy"; return f }()
    static let monthShort: DateFormatter = { let f = DateFormatter(); f.locale = dl; f.dateFormat = "M/yy"; return f }()
    static func monthTitle(_ d: Date) -> String {
        let c = Calendar.current.dateComponents([.month, .year], from: d)
        return L("Tháng \(c.month ?? 1)/\(c.year ?? 2000)", "\(c.month ?? 1)/\(c.year ?? 2000)")
    }
    static func pct(_ a: Int64, _ b: Int64) -> String {
        guard b != 0 else { return "0%" }
        let v = (Double(a) * 100 / Double(b)).rounded()
        return v == 0 ? "0%" : String(format: "%.0f%%", v)
    }
}

extension Color {
    init(hex: String) {
        var s = hex.trimmingCharacters(in: .whitespaces)
        if s.hasPrefix("#") { s.removeFirst() }
        var v: UInt64 = 0
        Scanner(string: s).scanHexInt64(&v)
        self.init(red: Double((v >> 16) & 0xFF) / 255, green: Double((v >> 8) & 0xFF) / 255, blue: Double(v & 0xFF) / 255)
    }
    static let thuGreen = Color.hEmerald
    static let chiRed = Color.hBrick
}

extension Calendar {
    func monthStart(_ d: Date) -> Date { dateInterval(of: .month, for: d)?.start ?? d }
    func addMonths(_ n: Int, to d: Date) -> Date { date(byAdding: .month, value: n, to: monthStart(d)) ?? d }
}
