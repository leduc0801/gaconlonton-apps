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
}

struct AppData: Codable {
    var categories: [Category]
    var wallets: [Wallet]
    var txns: [Txn]
}

enum Defaults {
    static let palette = ["#FF9F43", "#3B6EF6", "#8E6CEF", "#F5B700", "#FF6B9A", "#20B2AA",
                          "#1FA971", "#E5484D", "#5B8DEF", "#C77DFF", "#2EC4B6", "#F77F00", "#9AA3AE"]

    static var categories: [Category] {
        [
            Category(name: "Ăn uống", kind: .chi, symbol: "fork.knife", color: "#FF9F43"),
            Category(name: "Đi lại", kind: .chi, symbol: "car.fill", color: "#3B6EF6"),
            Category(name: "Nhà cửa", kind: .chi, symbol: "house.fill", color: "#8E6CEF"),
            Category(name: "Điện nước", kind: .chi, symbol: "bolt.fill", color: "#F5B700"),
            Category(name: "Con cái", kind: .chi, symbol: "figure.2.and.child.holdinghands", color: "#FF6B9A"),
            Category(name: "Mua sắm", kind: .chi, symbol: "bag.fill", color: "#20B2AA"),
            Category(name: "Sức khoẻ", kind: .chi, symbol: "cross.case.fill", color: "#1FA971"),
            Category(name: "Hiếu hỉ", kind: .chi, symbol: "gift.fill", color: "#E5484D"),
            Category(name: "Giải trí", kind: .chi, symbol: "gamecontroller.fill", color: "#C77DFF"),
            Category(name: "Học tập", kind: .chi, symbol: "book.fill", color: "#5B8DEF"),
            Category(name: "Khác", kind: .chi, symbol: "ellipsis.circle.fill", color: "#9AA3AE"),
            Category(name: "Lương", kind: .thu, symbol: "banknote.fill", color: "#1FA971"),
            Category(name: "Thưởng", kind: .thu, symbol: "star.fill", color: "#F5B700"),
            Category(name: "Thu khác", kind: .thu, symbol: "plus.circle.fill", color: "#20B2AA"),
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
