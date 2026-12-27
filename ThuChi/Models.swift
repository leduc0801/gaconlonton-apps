import Foundation

enum Kind: String, Codable, CaseIterable, Hashable {
    case chi, thu
    var title: String { self == .chi ? L("Chi", "Expense") : L("Thu", "Income") }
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
    var isTransfer: Bool { ["chuyen tien", "dieu chinh so du", "transfer", "balance adjustment"].contains(ImportParser.norm(name)) }
}

enum WalletType: String, Codable, CaseIterable, Identifiable {
    case spend, saving, invest, property, lent, debt
    var id: String { rawValue }
    /// Đọc lại loại ví từ cột L("Loại", "Type") của sheet Tài sản (file app tự xuất).
    static func from(title raw: String) -> WalletType? {
        let s = raw.lowercased()
        if s.contains("vay") && !s.contains("cho vay") || s.contains("thẻ") || s.contains("nợ") { return .debt }
        if s.contains("cho vay") { return .lent }
        if s.contains("nhà đất") || s.contains("xe cộ") { return .property }
        if s.contains("tiết kiệm") || s.contains("tiền gửi") { return .saving }
        if s.contains("đầu tư") || s.contains("vàng") { return .invest }
        if s.contains("hằng ngày") { return .spend }
        if s.contains("loan") || s.contains("credit") { return .debt }
        if s.contains("lent") { return .lent }
        if s.contains("property") || s.contains("vehicle") { return .property }
        if s.contains("saving") { return .saving }
        if s.contains("invest") || s.contains("gold") { return .invest }
        if s.contains("everyday") { return .spend }
        return nil
    }
    var title: String {
        switch self {
        case .spend: return L("Tiền dùng hằng ngày", "Everyday money")
        case .saving: return L("Tiền gửi tiết kiệm", "Savings deposits")
        case .invest: return L("Đầu tư, vàng, ngoại tệ", "Investments, gold, foreign currency")
        case .property: return L("Nhà đất, xe cộ", "Property, vehicles")
        case .lent: return L("Cho vay", "Money lent")
        case .debt: return L("Khoản vay, thẻ tín dụng", "Loans, credit cards")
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
    var title: String { self == .day ? L("Hằng ngày", "Daily") : (self == .week ? L("Hằng tuần", "Weekly") : L("Hằng tháng", "Monthly")) }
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
            Category(name: L("Ăn uống", "Food & drink"), kind: .chi, symbol: "fork.knife", color: "#FF9F43", subs: [L("Đi chợ/siêu thị", "Groceries"), L("Ăn ngoài", "Eating out"), L("Cà phê", "Coffee")]),
            Category(name: L("Nhà & hoá đơn", "Home & bills"), kind: .chi, symbol: "house.fill", color: "#8E6CEF",
                     subs: [L("Tiền nhà", "Rent"), L("Điện", "Electricity"), L("Nước", "Water"), "Internet", L("Điện thoại", "Phone"), L("Sửa chữa", "Repairs")], fixed: true),
            Category(name: L("Đi lại", "Transport"), kind: .chi, symbol: "car.fill", color: "#3B6EF6", subs: [L("Xăng xe", "Fuel"), L("Gửi xe", "Parking"), "Taxi", L("Sửa xe", "Vehicle repairs")]),
            Category(name: L("Con cái", "Children"), kind: .chi, symbol: "figure.2.and.child.holdinghands", color: "#FF6B9A", subs: [L("Học phí", "School fees"), L("Sữa, bỉm", "Milk, diapers"), L("Đồ dùng", "Supplies")]),
            Category(name: L("Mua sắm", "Shopping"), kind: .chi, symbol: "bag.fill", color: "#20B2AA", subs: [L("Quần áo", "Clothes"), L("Đồ gia dụng", "Household items"), L("Làm đẹp", "Beauty")]),
            Category(name: L("Sức khoẻ", "Health"), kind: .chi, symbol: "cross.case.fill", color: "#1FA971", subs: [L("Khám bệnh", "Doctor visits"), L("Thuốc", "Medicine"), L("Bảo hiểm", "Insurance")]),
            Category(name: L("Giải trí & du lịch", "Fun & travel"), kind: .chi, symbol: "airplane", color: "#C77DFF", subs: [L("Vui chơi", "Entertainment"), L("Du lịch", "Travel"), L("Thể thao", "Sports")]),
            Category(name: L("Hiếu hỉ & khác", "Gifts & other"), kind: .chi, symbol: "gift.fill", color: "#E5484D", subs: [L("Cưới hỏi", "Weddings"), L("Ma chay", "Funerals"), L("Quà tặng", "Gifts"), L("Khác", "Other")]),
            Category(name: L("Lương", "Salary"), kind: .thu, symbol: "banknote.fill", color: "#1FA971", fixed: true),
            Category(name: L("Thưởng", "Bonus"), kind: .thu, symbol: "star.fill", color: "#F5B700"),
            Category(name: L("Lãi, đầu tư", "Interest, investments"), kind: .thu, symbol: "chart.line.uptrend.xyaxis", color: "#2EC4B6"),
            Category(name: L("Thu khác", "Other income"), kind: .thu, symbol: "plus.circle.fill", color: "#20B2AA"),
        ]
    }

    static var wallets: [Wallet] {
        [Wallet(name: L("Tiền mặt", "Cash"), type: .spend), Wallet(name: L("Tài khoản ngân hàng", "Bank account"), type: .spend)]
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
