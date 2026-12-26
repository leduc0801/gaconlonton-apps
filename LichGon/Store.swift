import Foundation
import SwiftUI

struct Profile: Codable, Equatable {
    var name: String = ""
    /// Họ tên đầy đủ, dùng cho thần số học
    var fullName: String = ""
    var year: Int = 1990
    var month: Int = 1
    var day: Int = 1
    var hasTime: Bool = false
    var hour: Int = 12
    var minute: Int = 0
    /// 0 không nói, 1 nam, 2 nữ
    var gender: Int = 0
    var place: String = ""
    /// Múi giờ nơi sinh (giờ), mặc định +7
    var tz: Double = 7

    init(name: String = "", fullName: String = "", year: Int = 1990, month: Int = 1, day: Int = 1, hasTime: Bool = false,
         hour: Int = 12, minute: Int = 0, gender: Int = 0, place: String = "", tz: Double = 7) {
        self.name = name; self.fullName = fullName; self.year = year; self.month = month; self.day = day
        self.hasTime = hasTime; self.hour = hour; self.minute = minute; self.gender = gender; self.place = place; self.tz = tz
    }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        name = try c.decodeIfPresent(String.self, forKey: .name) ?? ""
        fullName = try c.decodeIfPresent(String.self, forKey: .fullName) ?? ""
        year = try c.decodeIfPresent(Int.self, forKey: .year) ?? 1990
        month = try c.decodeIfPresent(Int.self, forKey: .month) ?? 1
        day = try c.decodeIfPresent(Int.self, forKey: .day) ?? 1
        hasTime = try c.decodeIfPresent(Bool.self, forKey: .hasTime) ?? false
        hour = try c.decodeIfPresent(Int.self, forKey: .hour) ?? 12
        minute = try c.decodeIfPresent(Int.self, forKey: .minute) ?? 0
        gender = try c.decodeIfPresent(Int.self, forKey: .gender) ?? 0
        place = try c.decodeIfPresent(String.self, forKey: .place) ?? ""
        tz = try c.decodeIfPresent(Double.self, forKey: .tz) ?? 7
    }

    var birthMoment: Date {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = TimeZone(secondsFromGMT: Int(tz * 3600)) ?? .current
        return c.date(from: DateComponents(year: year, month: month, day: day,
                                           hour: hasTime ? hour : 12, minute: hasTime ? minute : 0)) ?? Date()
    }
    var birthDayNumber: Int { Lunar.jd(day, month, year) }
    var lunarBirth: LunarDate { Lunar.lunar(dayNumber: birthDayNumber) }
    /// Chi năm sinh theo âm lịch (dùng cho tử vi theo tuổi)
    var yearCanChi: (can: Int, chi: Int) { Lunar.yearCanChi(lunarBirth.year) }
    var displayName: String { name.trimmingCharacters(in: .whitespaces).isEmpty ? "bạn" : name }
    var solarText: String { String(format: "%02d/%02d/%04d", day, month, year) + (hasTime ? String(format: " lúc %02d:%02d", hour, minute) : "") }
}

struct Upcoming: Identifiable {
    let ann: Anniversary
    let date: Date
    var id: UUID { ann.id }
}

enum AnnKind: Int, Codable, CaseIterable, Identifiable {
    case gio = 0, leCung = 3, sinhNhat = 1, kyNiem = 4, khac = 2
    var id: Int { rawValue }
    var label: String {
        switch self {
        case .gio: return "Giỗ"
        case .leCung: return "Lễ cúng, lễ riêng"
        case .sinhNhat: return "Sinh nhật"
        case .kyNiem: return "Kỷ niệm"
        case .khac: return "Ngày khác"
        }
    }
    var icon: String {
        switch self {
        case .gio: return "flame"
        case .leCung: return "sparkles"
        case .sinhNhat: return "gift"
        case .kyNiem: return "heart"
        case .khac: return "star"
        }
    }
    var placeholder: String {
        switch self {
        case .gio: return "Người (ví dụ: ông nội)"
        case .leCung: return "Tên lễ (ví dụ: cúng đất đầu năm)"
        case .sinhNhat: return "Người (ví dụ: mẹ)"
        case .kyNiem: return "Tên ngày (ví dụ: ngày cưới)"
        case .khac: return "Tên ngày"
        }
    }
    var personBased: Bool { self == .gio || self == .sinhNhat }
}

struct Anniversary: Codable, Identifiable, Equatable {
    var id = UUID()
    var name: String
    var relation: String = ""
    var kind: AnnKind = .gio
    var lunarDay: Int
    var lunarMonth: Int
    /// năm âm lịch mất / sinh (tuỳ chọn) để đếm lần giỗ
    var year: Int? = nil
    var note: String = ""
    var enabled: Bool = true
    /// true: ngày/tháng là dương lịch (lunarDay/lunarMonth giữ tên cũ để đọc dữ liệu bản trước)
    var solar: Bool = false

    init(name: String, relation: String = "", kind: AnnKind = .gio, lunarDay: Int, lunarMonth: Int, year: Int? = nil,
         note: String = "", enabled: Bool = true, solar: Bool = false) {
        self.name = name; self.relation = relation; self.kind = kind; self.lunarDay = lunarDay; self.lunarMonth = lunarMonth
        self.year = year; self.note = note; self.enabled = enabled; self.solar = solar
    }

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        id = try c.decodeIfPresent(UUID.self, forKey: .id) ?? UUID()
        name = try c.decodeIfPresent(String.self, forKey: .name) ?? ""
        relation = try c.decodeIfPresent(String.self, forKey: .relation) ?? ""
        kind = (try? c.decodeIfPresent(AnnKind.self, forKey: .kind)) ?? .khac
        lunarDay = try c.decodeIfPresent(Int.self, forKey: .lunarDay) ?? 1
        lunarMonth = try c.decodeIfPresent(Int.self, forKey: .lunarMonth) ?? 1
        year = try c.decodeIfPresent(Int.self, forKey: .year)
        note = try c.decodeIfPresent(String.self, forKey: .note) ?? ""
        enabled = try c.decodeIfPresent(Bool.self, forKey: .enabled) ?? true
        solar = try c.decodeIfPresent(Bool.self, forKey: .solar) ?? false
    }

    var title: String {
        switch kind {
        case .gio: return "Giỗ \(name)"
        case .sinhNhat: return "Sinh nhật \(name)"
        default: return name
        }
    }
    var lunarText: String { solar ? "\(lunarDay)/\(lunarMonth) dương lịch" : "\(lunarDay)/\(lunarMonth) âm lịch" }
    func next(from d: Date = Date()) -> Date? {
        solar ? Anniversary.nextSolar(day: lunarDay, month: lunarMonth, from: d)
              : Lunar.nextOccurrence(day: lunarDay, month: lunarMonth, from: d)
    }
    static func nextSolar(day: Int, month: Int, from date: Date) -> Date? {
        let cal = Lunar.vnCalendar
        let today = cal.startOfDay(for: date)
        let y = cal.component(.year, from: today)
        for yy in y...(y + 1) {
            guard let first = cal.date(from: DateComponents(year: yy, month: month, day: 1)),
                  let n = cal.range(of: .day, in: .month, for: first)?.count,
                  let x = cal.date(from: DateComponents(year: yy, month: month, day: min(day, n))) else { continue }
            if x >= today { return x }
        }
        return nil
    }
    /// Lần thứ mấy (năm của lần tới − năm gốc)
    func count(at date: Date) -> Int? {
        guard let y = year else { return nil }
        let cur = solar ? Lunar.vnCalendar.component(.year, from: date) : Lunar.lunar(date).year
        let n = cur - y
        return n > 0 ? n : nil
    }
    var countLabel: String {
        switch kind {
        case .gio: return "Giỗ lần thứ"
        case .sinhNhat: return "Tròn"
        case .kyNiem: return "Kỷ niệm năm thứ"
        default: return "Lần thứ"
        }
    }
    func countText(at date: Date) -> String? {
        guard let n = count(at: date) else { return nil }
        return kind == .sinhNhat ? "Tròn \(n) tuổi" : "\(countLabel) \(n)"
    }
}

enum InsightSystem: String, Codable, CaseIterable, Identifiable {
    case tuVi, batTu, hoangDao, thanSo, chiemTinh
    var id: String { rawValue }
    var title: String {
        switch self {
        case .tuVi: return "Tử vi theo tuổi"
        case .batTu: return "Bát tự"
        case .hoangDao: return "Cung hoàng đạo"
        case .thanSo: return "Thần số học"
        case .chiemTinh: return "Chiêm tinh"
        }
    }
    var icon: String {
        switch self {
        case .tuVi: return "yinyang"
        case .batTu: return "square.grid.2x2"
        case .hoangDao: return "sparkles"
        case .thanSo: return "number"
        case .chiemTinh: return "moon.stars"
        }
    }
}

struct Settings: Codable, Equatable {
    var onboarded = false
    var remindOffsets: [Int] = [7, 1, 0]
    var remindHour = 8
    var remindMung1 = true
    var remindRam = true
    /// nil = hiện mọi lịch
    var hiddenCalendars: [String] = []
    var systems: [InsightSystem] = InsightSystem.allCases
    var showLunarHolidays = true
    /// Lịch được đánh dấu công việc / cá nhân (ghi đè mặc định: Exchange là công việc)
    var workCalendars: [String] = []
    var personalCalendars: [String] = []
    var workStart = 8
    var workEnd = 17
    /// weekday theo Calendar (1 = CN, 2 = T2 … 7 = T7)
    var workDays: [Int] = [2, 3, 4, 5, 6]
    var morningSummary = false
    /// Bật/tắt nhắc từng ngày lễ (id → bật), mặc định theo danh mục
    var holidayOverrides: [String: Bool] = [:]

    func holidayOn(_ h: Holiday) -> Bool { holidayOverrides[h.id] ?? h.defaultOn }

    init() {}

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        let d = Settings()
        onboarded = try c.decodeIfPresent(Bool.self, forKey: .onboarded) ?? d.onboarded
        remindOffsets = try c.decodeIfPresent([Int].self, forKey: .remindOffsets) ?? d.remindOffsets
        remindHour = try c.decodeIfPresent(Int.self, forKey: .remindHour) ?? d.remindHour
        remindMung1 = try c.decodeIfPresent(Bool.self, forKey: .remindMung1) ?? d.remindMung1
        remindRam = try c.decodeIfPresent(Bool.self, forKey: .remindRam) ?? d.remindRam
        hiddenCalendars = try c.decodeIfPresent([String].self, forKey: .hiddenCalendars) ?? d.hiddenCalendars
        systems = try c.decodeIfPresent([InsightSystem].self, forKey: .systems) ?? d.systems
        showLunarHolidays = try c.decodeIfPresent(Bool.self, forKey: .showLunarHolidays) ?? d.showLunarHolidays
        workCalendars = try c.decodeIfPresent([String].self, forKey: .workCalendars) ?? d.workCalendars
        personalCalendars = try c.decodeIfPresent([String].self, forKey: .personalCalendars) ?? d.personalCalendars
        workStart = try c.decodeIfPresent(Int.self, forKey: .workStart) ?? d.workStart
        workEnd = try c.decodeIfPresent(Int.self, forKey: .workEnd) ?? d.workEnd
        workDays = try c.decodeIfPresent([Int].self, forKey: .workDays) ?? d.workDays
        morningSummary = try c.decodeIfPresent(Bool.self, forKey: .morningSummary) ?? d.morningSummary
        holidayOverrides = try c.decodeIfPresent([String: Bool].self, forKey: .holidayOverrides) ?? d.holidayOverrides
    }
}

struct AppData: Codable {
    var profile: Profile? = nil
    var anniversaries: [Anniversary] = []
    var settings = Settings()
}

@MainActor
final class Store: ObservableObject {
    @Published var data: AppData { didSet { if !demo { save() } } }
    let demo: Bool

    private static var url: URL {
        FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("lichgon.json")
    }

    init() {
        demo = ProcessInfo.processInfo.environment["LICH_DEMO"] == "1"
        if demo {
            data = Store.demoData()
        } else if let d = try? Data(contentsOf: Store.url), let v = try? JSONDecoder().decode(AppData.self, from: d) {
            data = v
        } else {
            data = AppData()
        }
    }

    private func save() {
        guard let d = try? JSONEncoder().encode(data) else { return }
        try? d.write(to: Store.url, options: [.atomic, .completeFileProtection])
    }

    var profile: Profile? { data.profile }

    func upsert(_ a: Anniversary) {
        if let i = data.anniversaries.firstIndex(where: { $0.id == a.id }) { data.anniversaries[i] = a }
        else { data.anniversaries.append(a) }
    }
    func delete(_ a: Anniversary) { data.anniversaries.removeAll { $0.id == a.id } }

    /// Các ngày âm lặp lại sắp tới, sắp theo ngày dương.
    func upcoming(within days: Int = 400, from d: Date = Date()) -> [Upcoming] {
        let limit = Lunar.vnCalendar.date(byAdding: .day, value: days, to: d) ?? d
        return data.anniversaries.compactMap { a -> Upcoming? in
            guard let n = a.next(from: d), n <= limit else { return nil }
            return Upcoming(ann: a, date: n)
        }.sorted { $0.date < $1.date }
    }

    func anniversaries(on date: Date) -> [Anniversary] {
        let l = Lunar.lunar(date)
        let sc = Lunar.vnCalendar.dateComponents([.day, .month], from: date)
        let solar = data.anniversaries.filter { a in
            guard a.solar else { return false }
            if let n = a.next(from: date) { return Lunar.vnCalendar.isDate(n, inSameDayAs: date) }
            return a.lunarDay == sc.day && a.lunarMonth == sc.month
        }
        guard !l.leap else { return solar }
        return solar + data.anniversaries.filter { a in
            guard !a.solar else { return false }
            guard a.lunarMonth == l.month else { return false }
            if a.lunarDay == l.day { return true }
            // tháng thiếu: ngày 30 dời về 29
            if a.lunarDay == 30 && l.day == 29 {
                let next = Lunar.lunar(dayNumber: Lunar.jd(date) + 1)
                return next.month != l.month
            }
            return false
        }
    }

    nonisolated static func demoData() -> AppData {
        var d = AppData()
        d.profile = Profile(name: "Minh", fullName: "Nguyễn Văn Minh", year: 1990, month: 8, day: 15, hasTime: true, hour: 7, minute: 30,
                            gender: 1, place: "Hà Nội", tz: 7)
        d.anniversaries = [
            Anniversary(name: "ông nội", relation: "Ông nội", kind: .gio, lunarDay: 12, lunarMonth: 11, year: 2009),
            Anniversary(name: "bà ngoại", relation: "Bà ngoại", kind: .gio, lunarDay: 3, lunarMonth: 12, year: 2016),
            Anniversary(name: "cụ ông", relation: "Cụ nội", kind: .gio, lunarDay: 20, lunarMonth: 1),
            Anniversary(name: "mẹ", relation: "Mẹ", kind: .sinhNhat, lunarDay: 8, lunarMonth: 3, year: 1965),
            Anniversary(name: "Lễ chùa đầu năm", kind: .leCung, lunarDay: 15, lunarMonth: 1),
            Anniversary(name: "Ngày cưới", kind: .kyNiem, lunarDay: 18, lunarMonth: 1, year: 2018, solar: true)
        ]
        d.settings.onboarded = ProcessInfo.processInfo.environment["LICH_ONBOARD"] != "1"
        return d
    }
}
