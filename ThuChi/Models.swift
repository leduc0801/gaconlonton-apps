import Foundation

enum Kind: String, Codable, CaseIterable, Hashable {
    case chi, thu
    var title: String { self == .chi ? "Chi" : "Thu" }
}

struct Category: Codable, Identifiable, Hashable {
    var id: UUID = UUID()
    var name: String
    var kind: Kind
    var symbol: String
    var color: String
    var subs: [String]? = nil        // hạng mục con
    var excluded: Bool? = nil        // không tính vào báo cáo
    var fixed: Bool? = nil           // mặc định là khoản định kỳ (tiền nhà, hoá đơn, lương...)
    var isTransfer: Bool { ["chuyen tien", "dieu chinh so du"].contains(ImportParser.norm(name)) }
}

enum WalletType: String, Codable, CaseIterable, Identifiable {
    case spend, saving, invest, property, lent, debt
    var id: String { rawValue }
    /// Đọc lại loại ví từ cột "Loại" của sheet Tài sản (file app tự xuất).
    static func from(title raw: String) -> WalletType? {
        let s = raw.lowercased()
        if s.contains("vay") && !s.contains("cho vay") || s.contains("thẻ") || s.contains("nợ") { return .debt }
        if s.contains("cho vay") { return .lent }
        if s.contains("nhà đất") || s.contains("xe cộ") { return .property }
        if s.contains("tiết kiệm") || s.contains("tiền gửi") { return .saving }
        if s.contains("đầu tư") || s.contains("vàng") { return .invest }
        if s.contains("hằng ngày") { return .spend }
        return nil
    }
    var title: String {
        switch self {
        case .spend: return "Tiền dùng hằng ngày"
        case .saving: return "Tiền gửi tiết kiệm"
        case .invest: return "Đầu tư, vàng, ngoại tệ"
        case .property: return "Nhà đất, xe cộ"
        case .lent: return "Cho vay"
        case .debt: return "Khoản vay, thẻ tín dụng"
        }
    }
    var symbol: String {
        switch self {
        case .spend: return "wallet.pass.fill"
        case .saving: return "building.columns.fill"
        case .invest: return "chart.line.uptrend.xyaxis"
        case .property: return "house.fill"
        case .lent: return "person.2.fill"
        case .debt: return "creditcard.fill"
        }
    }
    var isLiability: Bool { self == .debt }
}

struct Wallet: Codable, Identifiable, Hashable {
    var id: UUID = UUID()
    var name: String
    var opening: Int64 = 0
    var type: WalletType? = nil
    var kindOf: WalletType { type ?? .spend }
}

struct Txn: Codable, Identifiable, Hashable {
    var id: UUID = UUID()
    var date: Date
    var amount: Int64
    var kind: Kind
    var categoryID: UUID
    var walletID: UUID
    var note: String = ""
    var importKey: String? = nil
    var sub: String? = nil           // hạng mục con
    var transfer: Bool? = nil        // chuyển tiền giữa các ví: không tính thu/chi
    var pair: UUID? = nil            // khoản đối ứng của lần chuyển ví
    var fixed: Bool? = nil           // định kỳ (true) / đột xuất (false); nil = theo danh mục
}

enum Freq: String, Codable, CaseIterable, Identifiable {
    case day, week, month
    var id: String { rawValue }
    var title: String { self == .day ? "Hằng ngày" : (self == .week ? "Hằng tuần" : "Hằng tháng") }
    func next(_ d: Date) -> Date {
        let cal = Calendar.current
        switch self {
        case .day: return cal.date(byAdding: .day, value: 1, to: d) ?? d.addingTimeInterval(86_400)
        case .week: return cal.date(byAdding: .day, value: 7, to: d) ?? d.addingTimeInterval(7 * 86_400)
        case .month: return cal.date(byAdding: .month, value: 1, to: d) ?? d.addingTimeInterval(30 * 86_400)
        }
    }
}

/// Khoản định kỳ: app tự ghi khi tới ngày.
struct Recurring: Codable, Identifiable, Hashable {
    var id: UUID = UUID()
    var kind: Kind
    var amount: Int64
    var categoryID: UUID
    var sub: String? = nil
    var walletID: UUID
    var note: String = ""
    var freq: Freq
    var next: Date
}

struct AppData: Codable {
    var categories: [Category]
    var wallets: [Wallet]
    var txns: [Txn]
    var recurring: [Recurring]? = nil
    var budget: Int64? = nil          // ngân sách chi mỗi tháng (tất cả các ví)
}

enum Defaults {
    static let palette = ["#FF9F43", "#3B6EF6", "#8E6CEF", "#F5B700", "#FF6B9A", "#20B2AA",
                          "#1FA971", "#E5484D", "#5B8DEF", "#C77DFF", "#2EC4B6", "#F77F00", "#9AA3AE"]

    static var categories: [Category] {
        [
            Category(name: "Ăn uống", kind: .chi, symbol: "fork.knife", color: "#FF9F43", subs: ["Đi chợ/siêu thị", "Ăn ngoài", "Cà phê"]),
            Category(name: "Nhà & hoá đơn", kind: .chi, symbol: "house.fill", color: "#8E6CEF",
                     subs: ["Tiền nhà", "Điện", "Nước", "Internet", "Điện thoại", "Sửa chữa"], fixed: true),
            Category(name: "Đi lại", kind: .chi, symbol: "car.fill", color: "#3B6EF6", subs: ["Xăng xe", "Gửi xe", "Taxi", "Sửa xe"]),
            Category(name: "Con cái", kind: .chi, symbol: "figure.2.and.child.holdinghands", color: "#FF6B9A", subs: ["Học phí", "Sữa, bỉm", "Đồ dùng"]),
            Category(name: "Mua sắm", kind: .chi, symbol: "bag.fill", color: "#20B2AA", subs: ["Quần áo", "Đồ gia dụng", "Làm đẹp"]),
            Category(name: "Sức khoẻ", kind: .chi, symbol: "cross.case.fill", color: "#1FA971", subs: ["Khám bệnh", "Thuốc", "Bảo hiểm"]),
            Category(name: "Giải trí & du lịch", kind: .chi, symbol: "airplane", color: "#C77DFF", subs: ["Vui chơi", "Du lịch", "Thể thao"]),
            Category(name: "Hiếu hỉ & khác", kind: .chi, symbol: "gift.fill", color: "#E5484D", subs: ["Cưới hỏi", "Ma chay", "Quà tặng", "Khác"]),
            Category(name: "Lương", kind: .thu, symbol: "banknote.fill", color: "#1FA971", fixed: true),
            Category(name: "Thưởng", kind: .thu, symbol: "star.fill", color: "#F5B700"),
            Category(name: "Lãi, đầu tư", kind: .thu, symbol: "chart.line.uptrend.xyaxis", color: "#2EC4B6"),
            Category(name: "Thu khác", kind: .thu, symbol: "plus.circle.fill", color: "#20B2AA"),
        ]
    }

    static var wallets: [Wallet] {
        [Wallet(name: "Tiền mặt", type: .spend), Wallet(name: "Tài khoản ngân hàng", type: .spend)]
    }

    /// Đoán biểu tượng theo tên danh mục (dùng khi nạp danh mục từ file).
    static func symbol(for name: String) -> String {
        let s = ImportParser.norm(name)
        let rules: [([String], String)] = [
            (["an", "uong", "com", "cafe", "ca phe", "an sang", "di cho", "thuc pham"], "fork.knife"),
            (["xang", "xe", "taxi", "grab", "di lai", "gui xe", "ve"], "car.fill"),
            (["dien", "nuoc", "internet", "wifi", "dien thoai", "gas"], "bolt.fill"),
            (["nha", "thue", "sua chua", "hoa don"], "house.fill"),
            (["con", "hoc", "sach"], "book.fill"),
            (["mua sam", "quan ao", "giay", "my pham"], "bag.fill"),
            (["suc khoe", "thuoc", "benh", "kham", "bao hiem"], "cross.case.fill"),
            (["hieu", "hi", "cuoi", "qua", "bieu", "tang"], "gift.fill"),
            (["giai tri", "du lich", "phim", "the thao"], "airplane"),
            (["luong"], "banknote.fill"),
            (["thuong"], "star.fill"),
            (["lai", "dau tu", "co tuc"], "chart.line.uptrend.xyaxis"),
        ]
        let words = Set(s.split(separator: " ").map(String.init))
        for (keys, sym) in rules {
            for k in keys {
                if k.contains(" ") ? s.contains(k) : words.contains(k) { return sym }
            }
        }
        return "circle.grid.2x2.fill"
    }
}
