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
    var isTransfer: Bool { ImportParser.norm(name) == "chuyen tien" }
}

struct Wallet: Codable, Identifiable, Hashable {
    var id: UUID = UUID()
    var name: String
    var opening: Int64 = 0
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
            Category(name: "Ăn uống", kind: .chi, symbol: "fork.knife", color: "#FF9F43", subs: ["Đi chợ/siêu thị", "Ăn tiệm", "Cà phê"]),
            Category(name: "Đi lại", kind: .chi, symbol: "car.fill", color: "#3B6EF6", subs: ["Xăng xe", "Gửi xe", "Taxi/thuê xe", "Sửa chữa xe"]),
            Category(name: "Nhà cửa", kind: .chi, symbol: "house.fill", color: "#8E6CEF", subs: ["Tiền nhà", "Sửa chữa nhà cửa", "Mua sắm đồ đạc"]),
            Category(name: "Dịch vụ sinh hoạt", kind: .chi, symbol: "bolt.fill", color: "#F5B700", subs: ["Điện", "Nước", "Internet", "Điện thoại di động"]),
            Category(name: "Con cái", kind: .chi, symbol: "figure.2.and.child.holdinghands", color: "#FF6B9A", subs: ["Học phí", "Sách vở", "Sữa", "Đồ chơi"]),
            Category(name: "Mua sắm", kind: .chi, symbol: "bag.fill", color: "#20B2AA", subs: ["Quần áo", "Đồ dùng"]),
            Category(name: "Sức khoẻ", kind: .chi, symbol: "cross.case.fill", color: "#1FA971", subs: ["Khám chữa bệnh", "Thuốc men", "Bảo hiểm"]),
            Category(name: "Hiếu hỉ", kind: .chi, symbol: "gift.fill", color: "#E5484D", subs: ["Cưới hỏi", "Ma chay", "Quà tặng"]),
            Category(name: "Hưởng thụ", kind: .chi, symbol: "gamecontroller.fill", color: "#C77DFF", subs: ["Vui chơi giải trí", "Du lịch", "Làm đẹp"]),
            Category(name: "Học tập", kind: .chi, symbol: "book.fill", color: "#5B8DEF"),
            Category(name: "Khác", kind: .chi, symbol: "ellipsis.circle.fill", color: "#9AA3AE"),
            Category(name: "Cho vay", kind: .chi, symbol: "hand.raised.fill", color: "#F77F00", excluded: true),
            Category(name: "Trả nợ", kind: .chi, symbol: "arrow.uturn.left.circle.fill", color: "#9AA3AE", excluded: true),
            Category(name: "Lương", kind: .thu, symbol: "banknote.fill", color: "#1FA971"),
            Category(name: "Thưởng", kind: .thu, symbol: "star.fill", color: "#F5B700"),
            Category(name: "Được cho/tặng", kind: .thu, symbol: "gift.fill", color: "#FF6B9A"),
            Category(name: "Lãi tiết kiệm", kind: .thu, symbol: "chart.line.uptrend.xyaxis", color: "#2EC4B6"),
            Category(name: "Thu khác", kind: .thu, symbol: "plus.circle.fill", color: "#20B2AA"),
            Category(name: "Đi vay", kind: .thu, symbol: "hand.raised.fill", color: "#F77F00", excluded: true),
            Category(name: "Thu nợ", kind: .thu, symbol: "arrow.uturn.left.circle.fill", color: "#9AA3AE", excluded: true),
        ]
    }

    static var wallets: [Wallet] {
        [Wallet(name: "Tiền mặt"), Wallet(name: "Tài khoản ngân hàng")]
    }

    /// Đoán biểu tượng theo tên danh mục (dùng khi nạp danh mục từ file).
    static func symbol(for name: String) -> String {
        let s = ImportParser.norm(name)
        let rules: [([String], String)] = [
            (["an", "uong", "com", "cafe", "ca phe", "an sang", "di cho", "thuc pham"], "fork.knife"),
            (["xang", "xe", "taxi", "grab", "di lai", "gui xe", "ve"], "car.fill"),
            (["dien", "nuoc", "internet", "wifi", "dien thoai", "gas"], "bolt.fill"),
            (["nha", "thue", "sua chua"], "house.fill"),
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
