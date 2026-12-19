import Foundation

/// Một nến 1 phút.
struct Candle: Equatable, Sendable {
    let time: Date
    let open: Double
    let high: Double
    let low: Double
    let close: Double
    let volume: Double
}

enum Market {
    static let symbol = "VN30F1M"
    static let timeZone = TimeZone(identifier: "Asia/Ho_Chi_Minh")!

    static var calendar: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = timeZone
        return c
    }()

    /// Phút trong ngày theo giờ Việt Nam.
    static func minuteOfDay(_ d: Date) -> Int {
        let c = calendar.dateComponents([.hour, .minute], from: d)
        return (c.hour ?? 0) * 60 + (c.minute ?? 0)
    }

    /// Giờ giao dịch phái sinh: sáng 9:00–11:30, chiều 13:00–14:45 (T2–T6).
    static func inSession(_ d: Date = Date()) -> Bool {
        let wd = calendar.component(.weekday, from: d) // 1 = CN, 7 = T7
        if wd == 1 || wd == 7 { return false }
        let m = minuteOfDay(d)
        return (540...690).contains(m) || (780...885).contains(m)
    }

    static func sessionLabel(_ d: Date) -> String {
        let t = minuteOfDay(d)
        if t >= 540 && t <= 690 { return "Sáng" }
        if t >= 780 && t <= 885 { return "Chiều" }
        return "Ngoài phiên"
    }

    static let timeFormatter: DateFormatter = {
        let f = DateFormatter()
        f.locale = Locale(identifier: "vi_VN")
        f.timeZone = timeZone
        f.dateFormat = "HH:mm dd/MM"
        return f
    }()

    static let clockFormatter: DateFormatter = {
        let f = DateFormatter()
        f.locale = Locale(identifier: "vi_VN")
        f.dateFormat = "HH:mm:ss"
        return f
    }()

    static func price(_ v: Double, digits: Int = 1) -> String {
        let f = NumberFormatter()
        f.locale = Locale(identifier: "vi_VN")
        f.numberStyle = .decimal
        f.minimumFractionDigits = digits
        f.maximumFractionDigits = digits
        return f.string(from: NSNumber(value: v)) ?? String(format: "%.\(digits)f", v)
    }
}
