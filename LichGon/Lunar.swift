import Foundation

/// Âm lịch Việt Nam (thuật toán của Hồ Ngọc Đức), múi giờ +7.
struct LunarDate: Equatable, Hashable, Codable {
    var day: Int
    var month: Int
    var year: Int
    var leap: Bool
}

enum Lunar {
    static let tz: Double = 7

    static let can = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"]
    static let chi = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"]
    static let conGiap = ["Chuột", "Trâu", "Hổ", "Mèo", "Rồng", "Rắn", "Ngựa", "Dê", "Khỉ", "Gà", "Chó", "Lợn"]
    static let tietKhi = ["Xuân phân", "Thanh minh", "Cốc vũ", "Lập hạ", "Tiểu mãn", "Mang chủng",
                          "Hạ chí", "Tiểu thử", "Đại thử", "Lập thu", "Xử thử", "Bạch lộ",
                          "Thu phân", "Hàn lộ", "Sương giáng", "Lập đông", "Tiểu tuyết", "Đại tuyết",
                          "Đông chí", "Tiểu hàn", "Đại hàn", "Lập xuân", "Vũ thủy", "Kinh trập"]

    // MARK: Julian day
    static func jd(_ dd: Int, _ mm: Int, _ yy: Int) -> Int {
        let a = (14 - mm) / 12
        let y = yy + 4800 - a
        let m = mm + 12 * a - 3
        var j = dd + (153 * m + 2) / 5 + 365 * y + y / 4 - y / 100 + y / 400 - 32045
        if j < 2299161 { j = dd + (153 * m + 2) / 5 + 365 * y + y / 4 - 32083 }
        return j
    }

    static func fromJD(_ j: Int) -> (d: Int, m: Int, y: Int) {
        var b = 0, c = 0
        if j > 2299160 {
            let a = j + 32044
            b = (4 * a + 3) / 146097
            c = a - (b * 146097) / 4
        } else {
            c = j + 32082
        }
        let d = (4 * c + 3) / 1461
        let e = c - (1461 * d) / 4
        let m = (5 * e + 2) / 153
        return (e - (153 * m + 2) / 5 + 1, m + 3 - 12 * (m / 10), b * 100 + d - 4800 + m / 10)
    }

    static func jd(_ date: Date) -> Int {
        let c = vnCalendar.dateComponents([.year, .month, .day], from: date)
        return jd(c.day!, c.month!, c.year!)
    }

    static func date(fromJD j: Int, hour: Int = 0, minute: Int = 0) -> Date {
        let t = fromJD(j)
        return vnCalendar.date(from: DateComponents(year: t.y, month: t.m, day: t.d, hour: hour, minute: minute))!
    }

    /// Lịch Gregorian theo giờ máy (người dùng ở VN thì là +7).
    static var vnCalendar: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = .current
        c.locale = Locale(identifier: "vi_VN")
        c.firstWeekday = 2
        return c
    }()

    // MARK: Thiên văn
    static func newMoon(_ k: Int) -> Double {
        let kk = Double(k)
        let T = kk / 1236.85, T2 = T * T, T3 = T2 * T, dr = Double.pi / 180
        var jd1 = 2415020.75933 + 29.53058868 * kk + 0.0001178 * T2 - 0.000000155 * T3
        jd1 += 0.00033 * sin((166.56 + 132.87 * T - 0.009173 * T2) * dr)
        let M = 359.2242 + 29.10535608 * kk - 0.0000333 * T2 - 0.00000347 * T3
        let Mpr = 306.0253 + 385.81691806 * kk + 0.0107306 * T2 + 0.00001236 * T3
        let F = 21.2964 + 390.67050646 * kk - 0.0016528 * T2 - 0.00000239 * T3
        var c1 = (0.1734 - 0.000393 * T) * sin(M * dr) + 0.0021 * sin(2 * dr * M)
        c1 = c1 - 0.4068 * sin(Mpr * dr) + 0.0161 * sin(dr * 2 * Mpr)
        c1 = c1 - 0.0004 * sin(dr * 3 * Mpr)
        c1 = c1 + 0.0104 * sin(dr * 2 * F) - 0.0051 * sin(dr * (M + Mpr))
        c1 = c1 - 0.0074 * sin(dr * (M - Mpr)) + 0.0004 * sin(dr * (2 * F + M))
        c1 = c1 - 0.0004 * sin(dr * (2 * F - M)) - 0.0006 * sin(dr * (2 * F + Mpr))
        c1 = c1 + 0.0010 * sin(dr * (2 * F - Mpr)) + 0.0005 * sin(dr * (2 * Mpr + M))
        let dt: Double
        if T < -11 {
            dt = 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
        } else {
            dt = -0.000278 + 0.000265 * T + 0.000262 * T2
        }
        return jd1 + c1 - dt
    }

    /// Kinh độ Mặt Trời (radian, 0..2π) tại ngày Julius thực.
    static func sunLongitudeRad(_ jdn: Double) -> Double {
        let T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = Double.pi / 180
        let M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2
        let L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2
        var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * sin(dr * M)
        DL += (0.019993 - 0.000101 * T) * sin(dr * 2 * M) + 0.000290 * sin(dr * 3 * M)
        var L = (L0 + DL) * dr
        L -= Double.pi * 2 * Double(Int(L / (Double.pi * 2)))
        if L < 0 { L += 2 * Double.pi }
        return L
    }

    static func newMoonDay(_ k: Int) -> Int { Int(newMoon(k) + 0.5 + tz / 24) }
    static func sunSegment(_ dayNumber: Int) -> Int {
        Int(sunLongitudeRad(Double(dayNumber) - 0.5 - tz / 24) / Double.pi * 6)
    }

    static func lunarMonth11(_ yy: Int) -> Int {
        let off = Double(jd(31, 12, yy) - 2415021)
        let k = Int(off / 29.530588853)
        var nm = newMoonDay(k)
        if sunSegment(nm) >= 9 { nm = newMoonDay(k - 1) }
        return nm
    }

    static func leapMonthOffset(_ a11: Int) -> Int {
        let k = Int((Double(a11) - 2415021.076998695) / 29.530588853 + 0.5)
        var i = 1
        var arc = sunSegment(newMoonDay(k + i))
        var last = 0
        repeat {
            last = arc
            i += 1
            arc = sunSegment(newMoonDay(k + i))
        } while arc != last && i < 14
        return i - 1
    }

    // MARK: Đổi lịch
    static func lunar(dayNumber dn: Int) -> LunarDate {
        let k = Int((Double(dn) - 2415021.076998695) / 29.530588853)
        var monthStart = newMoonDay(k + 1)
        if monthStart > dn { monthStart = newMoonDay(k) }
        let t = fromJD(dn)
        let yy = t.y
        var a11 = lunarMonth11(yy)
        var b11 = a11
        var ly: Int
        if a11 >= monthStart {
            ly = yy
            a11 = lunarMonth11(yy - 1)
        } else {
            ly = yy + 1
            b11 = lunarMonth11(yy + 1)
        }
        let ld = dn - monthStart + 1
        let diff = Int(Double(monthStart - a11) / 29)
        var leap = false
        var lm = diff + 11
        if b11 - a11 > 365 {
            let lmd = leapMonthOffset(a11)
            if diff >= lmd {
                lm = diff + 10
                if diff == lmd { leap = true }
            }
        }
        if lm > 12 { lm -= 12 }
        if lm >= 11 && diff < 4 { ly -= 1 }
        return LunarDate(day: ld, month: lm, year: ly, leap: leap)
    }

    static func lunar(_ date: Date) -> LunarDate { lunar(dayNumber: jd(date)) }

    /// Trả về số ngày Julius của ngày âm; nil nếu không có (ví dụ tháng nhuận không tồn tại).
    static func solarDayNumber(_ l: LunarDate) -> Int? {
        var a11: Int, b11: Int
        if l.month < 11 {
            a11 = lunarMonth11(l.year - 1)
            b11 = lunarMonth11(l.year)
        } else {
            a11 = lunarMonth11(l.year)
            b11 = lunarMonth11(l.year + 1)
        }
        let k = Int(0.5 + (Double(a11) - 2415021.076998695) / 29.530588853)
        var off = l.month - 11
        if off < 0 { off += 12 }
        if b11 - a11 > 365 {
            let leapOff = leapMonthOffset(a11)
            var leapMonth = leapOff - 2
            if leapMonth < 0 { leapMonth += 12 }
            if l.leap && l.month != leapMonth { return nil }
            if l.leap || off >= leapOff { off += 1 }
        } else if l.leap {
            return nil
        }
        let monthStart = newMoonDay(k + off)
        let dn = monthStart + l.day - 1
        // kiểm tra ngày có thật (ví dụ tháng thiếu không có ngày 30)
        let back = lunar(dayNumber: dn)
        if back.month != l.month || back.leap != l.leap || back.day != l.day { return nil }
        return dn
    }

    static func solarDate(_ l: LunarDate) -> Date? {
        guard let dn = solarDayNumber(l) else { return nil }
        return date(fromJD: dn)
    }

    /// Ngày dương của một ngày âm "lặp lại" trong năm âm `year`: tháng nhuận tính vào tháng chính,
    /// tháng thiếu không có ngày 30 thì lấy ngày 29.
    static func recurring(day: Int, month: Int, lunarYear: Int) -> Date? {
        var d = min(max(day, 1), 30)
        while d >= 1 {
            if let s = solarDate(LunarDate(day: d, month: month, year: lunarYear, leap: false)) { return s }
            d -= 1
            if d < 28 { break }
        }
        return nil
    }

    /// Lần tới (tính cả hôm nay) của ngày âm lặp lại.
    static func nextOccurrence(day: Int, month: Int, from date: Date = Date()) -> Date? {
        let today = vnCalendar.startOfDay(for: date)
        let ly = lunar(today).year
        for y in (ly - 1)...(ly + 2) {
            if let s = recurring(day: day, month: month, lunarYear: y), s >= today { return s }
        }
        return nil
    }

    // MARK: Can chi
    static func dayCanChi(_ dn: Int) -> (can: Int, chi: Int) { ((dn + 9) % 10, (dn + 1) % 12) }
    static func yearCanChi(_ y: Int) -> (can: Int, chi: Int) { (((y + 6) % 10 + 10) % 10, ((y + 8) % 12 + 12) % 12) }
    static func monthCanChi(month: Int, year: Int) -> (can: Int, chi: Int) { ((year * 12 + month + 3) % 10, (month + 1) % 12) }
    static func name(_ cc: (can: Int, chi: Int)) -> String { "\(can[cc.can]) \(chi[cc.chi])" }

    /// Chi giờ theo giờ đồng hồ (Tý 23–1h).
    static func hourChi(_ hour: Int) -> Int { ((hour + 1) / 2) % 12 }
    static func hourCan(dayCan: Int, hourChi: Int) -> Int { ((dayCan % 5) * 2 + hourChi) % 10 }

    /// Tiết khí của ngày (0 = Xuân phân).
    static func tietKhiIndex(_ dn: Int) -> Int {
        Int(sunLongitudeRad(Double(dn) + 0.5 - tz / 24) / Double.pi * 12) % 24
    }

    /// Chi của tháng theo tiết khí (Lập xuân bắt đầu tháng Dần).
    static func solarMonthChi(_ dn: Int) -> Int {
        let deg = sunLongitudeRad(Double(dn) - tz / 24) * 180 / Double.pi
        let seg = Int(((deg - 315) + 720).truncatingRemainder(dividingBy: 360) / 30)
        return (2 + seg) % 12
    }

    /// Giờ hoàng đạo theo chi ngày (6 chi giờ).
    static func gioHoangDao(dayChi: Int) -> [Int] {
        let table: [[Int]] = [
            [0, 1, 3, 6, 8, 9],     // Tý, Ngọ
            [2, 3, 5, 8, 10, 11],   // Sửu, Mùi
            [0, 1, 4, 5, 7, 10],    // Dần, Thân
            [0, 2, 3, 6, 7, 9],     // Mão, Dậu
            [2, 4, 5, 8, 9, 11],    // Thìn, Tuất
            [1, 4, 6, 7, 10, 11]    // Tỵ, Hợi
        ]
        return table[dayChi % 6]
    }

    static func gioRange(_ c: Int) -> String {
        let start = (c * 2 + 23) % 24
        return "\(start)–\((start + 2) % 24)h"
    }

    static let thanNgay = ["Thanh Long", "Minh Đường", "Thiên Hình", "Chu Tước", "Kim Quỹ", "Kim Đường",
                           "Bạch Hổ", "Ngọc Đường", "Thiên Lao", "Huyền Vũ", "Tư Mệnh", "Câu Trần"]
    static let thanHoangDao: Set<Int> = [0, 1, 4, 5, 7, 10]

    /// Thần trực ngày theo tháng âm; trả về (tên, có phải hoàng đạo).
    static func hoangDao(lunarMonth: Int, dayChi: Int) -> (name: String, good: Bool) {
        let starts = [0, 2, 4, 6, 8, 10] // tháng 1/7: Tý, 2/8: Dần, ...
        let s = starts[(lunarMonth - 1) % 6]
        let i = (dayChi - s + 12) % 12
        return (thanNgay[i], thanHoangDao.contains(i))
    }

    static let truc = ["Kiến", "Trừ", "Mãn", "Bình", "Định", "Chấp", "Phá", "Nguy", "Thành", "Thu", "Khai", "Bế"]
    static func trucIndex(_ dn: Int) -> Int { (dayCanChi(dn).chi - solarMonthChi(dn) + 12) % 12 }

    // MARK: Ngũ hành
    static let hanh = ["Kim", "Mộc", "Thủy", "Hỏa", "Thổ"]
    static func hanhOfCan(_ c: Int) -> Int { [1, 1, 3, 3, 4, 4, 0, 0, 2, 2][c] }
    static func hanhOfChi(_ c: Int) -> Int { [2, 4, 1, 1, 4, 3, 3, 4, 0, 0, 4, 2][c] }
    /// a sinh b?
    static func sinh(_ a: Int, _ b: Int) -> Bool { [0: 2, 2: 1, 1: 3, 3: 4, 4: 0][a] == b }
    /// a khắc b?
    static func khac(_ a: Int, _ b: Int) -> Bool { [0: 1, 1: 4, 4: 2, 2: 3, 3: 0][a] == b }

    static let napAm = ["Hải Trung Kim", "Lư Trung Hỏa", "Đại Lâm Mộc", "Lộ Bàng Thổ", "Kiếm Phong Kim",
                        "Sơn Đầu Hỏa", "Giản Hạ Thủy", "Thành Đầu Thổ", "Bạch Lạp Kim", "Dương Liễu Mộc",
                        "Tuyền Trung Thủy", "Ốc Thượng Thổ", "Tích Lịch Hỏa", "Tùng Bách Mộc", "Trường Lưu Thủy",
                        "Sa Trung Kim", "Sơn Hạ Hỏa", "Bình Địa Mộc", "Bích Thượng Thổ", "Kim Bạch Kim",
                        "Phú Đăng Hỏa", "Thiên Hà Thủy", "Đại Trạch Thổ", "Thoa Xuyến Kim", "Tang Đố Mộc",
                        "Đại Khê Thủy", "Sa Trung Thổ", "Thiên Thượng Hỏa", "Thạch Lựu Mộc", "Đại Hải Thủy"]
    /// Vị trí trong vòng 60 Giáp Tý.
    static func sexagenary(can c: Int, chi z: Int) -> Int {
        for i in 0..<60 where i % 10 == c && i % 12 == z { return i }
        return 0
    }
    static func napAm(can c: Int, chi z: Int) -> String { napAm[sexagenary(can: c, chi: z) / 2] }

    static let leDuong: [String: String] = [
        "1/1": "Tết Dương lịch", "14/2": "Lễ tình nhân", "8/3": "Quốc tế Phụ nữ", "30/4": "Giải phóng miền Nam",
        "1/5": "Quốc tế Lao động", "1/6": "Quốc tế Thiếu nhi", "2/9": "Quốc khánh", "20/10": "Phụ nữ Việt Nam",
        "20/11": "Nhà giáo Việt Nam", "24/12": "Giáng sinh"
    ]
    /// Tiết khí hiện trên lịch (ngày bắt đầu tiết)
    static let tietHienThi: Set<Int> = [0, 1, 6, 9, 12, 15, 18, 21]

    static func isTermStart(_ dn: Int) -> Bool { tietKhiIndex(dn) != tietKhiIndex(dn - 1) }

    static func holidays(_ date: Date) -> [String] {
        let dn = jd(date)
        let c = vnCalendar.dateComponents([.day, .month], from: date)
        let l = lunar(dayNumber: dn)
        var r: [String] = []
        if let s = leDuong["\(c.day!)/\(c.month!)"] { r.append(s) }
        for h in HolidayCatalog.lunar where h.defaultOn && h.matches(l, dn: dn) { r.append(h.name) }
        if isTermStart(dn) && tietHienThi.contains(tietKhiIndex(dn)) { r.append("Tiết \(tietKhi[tietKhiIndex(dn)])") }
        return r
    }
}

/// Ngày lễ truyền thống theo âm lịch và tiết khí, người dùng bật tắt nhắc từng ngày.
struct Holiday: Identifiable, Hashable {
    let id: String
    let name: String
    let day: Int
    let month: Int
    let defaultOn: Bool
    let note: String
    /// 0 = theo ngày âm, 1 = giao thừa, 2 = tiết khí (month = chỉ số tiết)
    var type: Int = 0
    /// Nhóm hiển thị trong Cài đặt (xem HolidayCatalog.groupNames)
    var group: Int = 0

    func matches(_ l: LunarDate, dn: Int) -> Bool {
        switch type {
        case 1:
            guard l.month == 12 && !l.leap else { return false }
            let next = Lunar.lunar(dayNumber: dn + 1)
            return next.month == 1 && next.day == 1
        case 2:
            return Lunar.isTermStart(dn) && Lunar.tietKhiIndex(dn) == month
        default:
            return !l.leap && l.day == day && l.month == month
        }
    }
    var dateText: String {
        type == 1 ? "30 hoặc 29 tháng Chạp" : type == 2 ? "Tiết khí, khoảng \(Holiday.termDates[month])" : "\(day)/\(month) âm lịch"
    }
    static let termDates = ["20/3", "4/4", "20/4", "5/5", "21/5", "5/6", "21/6", "7/7", "23/7", "7/8", "23/8", "7/9",
                            "23/9", "8/10", "23/10", "7/11", "22/11", "7/12", "21/12", "5/1", "20/1", "4/2", "19/2", "5/3"]
}

enum HolidayCatalog {
    static let groupNames = ["Tết và tết dân gian", "Phật giáo và tín ngưỡng", "Giỗ Tổ và lễ hội"]
    static let lunar: [Holiday] = [
        // Tết và tết dân gian
        Holiday(id: "l-1-1", name: "Tết Nguyên Đán", day: 1, month: 1, defaultOn: true, note: "Mùng 1 Tết, mùng 1 Tết cha"),
        Holiday(id: "l-2-1", name: "Mùng 2 Tết", day: 2, month: 1, defaultOn: false, note: "Mùng 2 Tết mẹ"),
        Holiday(id: "l-3-1", name: "Mùng 3 Tết", day: 3, month: 1, defaultOn: false, note: "Mùng 3 Tết thầy, nhiều nhà hoá vàng"),
        Holiday(id: "l-7-1", name: "Lễ khai hạ", day: 7, month: 1, defaultOn: false, note: "Mùng 7 Tết, hạ cây nêu"),
        Holiday(id: "l-10-1", name: "Vía Thần Tài", day: 10, month: 1, defaultOn: true, note: "Mùng 10 tháng Giêng"),
        Holiday(id: "l-15-1", name: "Rằm tháng Giêng", day: 15, month: 1, defaultOn: true, note: "Tết Nguyên tiêu, Tết Thượng nguyên"),
        Holiday(id: "l-3-3", name: "Tết Hàn thực", day: 3, month: 3, defaultOn: true, note: "Bánh trôi, bánh chay"),
        Holiday(id: "l-5-5", name: "Tết Đoan ngọ", day: 5, month: 5, defaultOn: true, note: "Tết diệt sâu bọ"),
        Holiday(id: "l-1-7", name: "Đầu tháng cô hồn", day: 1, month: 7, defaultOn: false, note: "Tháng Bảy âm lịch, nhiều nhà cúng chúng sinh"),
        Holiday(id: "l-7-7", name: "Lễ Thất tịch", day: 7, month: 7, defaultOn: false, note: "Ngưu Lang Chức Nữ"),
        Holiday(id: "l-15-7", name: "Lễ Vu lan", day: 15, month: 7, defaultOn: true, note: "Rằm tháng Bảy, Tết Trung nguyên, xá tội vong nhân"),
        Holiday(id: "l-15-8", name: "Tết Trung thu", day: 15, month: 8, defaultOn: true, note: "Rằm tháng Tám"),
        Holiday(id: "l-9-9", name: "Tết Trùng cửu", day: 9, month: 9, defaultOn: true, note: "Mùng 9 tháng Chín"),
        Holiday(id: "l-10-10", name: "Tết Thường tân", day: 10, month: 10, defaultOn: false, note: "Tết cơm mới, Tết Trùng thập"),
        Holiday(id: "l-15-10", name: "Tết Hạ nguyên", day: 15, month: 10, defaultOn: false, note: "Rằm tháng Mười"),
        Holiday(id: "l-23-12", name: "Ông Công ông Táo", day: 23, month: 12, defaultOn: true, note: "Tiễn Táo quân về trời"),
        Holiday(id: "l-giaothua", name: "Giao thừa", day: 30, month: 12, defaultOn: true, note: "Đêm cuối năm", type: 1),
        // Phật giáo và tín ngưỡng
        Holiday(id: "l-9-1", name: "Vía Ngọc Hoàng", day: 9, month: 1, defaultOn: false, note: "Mùng 9 tháng Giêng", group: 1),
        Holiday(id: "l-8-2", name: "Phật Thích Ca xuất gia", day: 8, month: 2, defaultOn: false, note: "Mùng 8 tháng Hai", group: 1),
        Holiday(id: "l-15-2", name: "Phật nhập Niết bàn", day: 15, month: 2, defaultOn: false, note: "Rằm tháng Hai", group: 1),
        Holiday(id: "l-19-2", name: "Vía Quan Âm", day: 19, month: 2, defaultOn: false, note: "Quan Thế Âm đản sanh", group: 1),
        Holiday(id: "l-3-3-mau", name: "Giỗ Mẫu Liễu Hạnh", day: 3, month: 3, defaultOn: false, note: "Tháng Ba giỗ Mẹ", group: 1),
        Holiday(id: "l-15-4", name: "Lễ Phật đản", day: 15, month: 4, defaultOn: true, note: "Rằm tháng Tư", group: 1),
        Holiday(id: "l-19-6", name: "Quan Âm thành đạo", day: 19, month: 6, defaultOn: false, note: "19 tháng Sáu", group: 1),
        Holiday(id: "l-20-8", name: "Giỗ Đức Thánh Trần", day: 20, month: 8, defaultOn: false, note: "Tháng Tám giỗ Cha", group: 1),
        Holiday(id: "l-19-9", name: "Quan Âm xuất gia", day: 19, month: 9, defaultOn: false, note: "19 tháng Chín", group: 1),
        Holiday(id: "l-17-11", name: "Vía Phật A Di Đà", day: 17, month: 11, defaultOn: false, note: "17 tháng Mười một", group: 1),
        Holiday(id: "l-8-12", name: "Phật Thích Ca thành đạo", day: 8, month: 12, defaultOn: false, note: "Mùng 8 tháng Chạp", group: 1),
        // Giỗ Tổ và lễ hội
        Holiday(id: "l-5-1", name: "Giỗ trận Đống Đa", day: 5, month: 1, defaultOn: false, note: "Lễ hội gò Đống Đa, Hà Nội", group: 2),
        Holiday(id: "l-6-1", name: "Khai hội chùa Hương", day: 6, month: 1, defaultOn: false, note: "Mùng 6 tháng Giêng", group: 2),
        Holiday(id: "l-13-1", name: "Hội Lim", day: 13, month: 1, defaultOn: false, note: "Quan họ Bắc Ninh", group: 2),
        Holiday(id: "l-10-3", name: "Giỗ Tổ Hùng Vương", day: 10, month: 3, defaultOn: true, note: "Ngày nghỉ lễ", group: 2),
        Holiday(id: "l-9-4", name: "Hội Gióng", day: 9, month: 4, defaultOn: false, note: "Đền Phù Đổng, Hà Nội", group: 2),
        Holiday(id: "l-23-4", name: "Vía Bà Chúa Xứ", day: 23, month: 4, defaultOn: false, note: "Lễ hội núi Sam, An Giang", group: 2)
    ]
    static let terms: [Holiday] = (0..<24).map { i in
        Holiday(id: "t-\(i)", name: "Tiết \(Lunar.tietKhi[i])", day: 0, month: i,
                defaultOn: [1, 21, 18].contains(i), note: i == 1 ? "Tảo mộ, sửa sang mồ mả" : "", type: 2)
    }
    static let all = lunar + terms

    /// Các ngày lễ / tiết khí trong khoảng, theo ngày dương.
    static func occurrences(from start: Date, days: Int, onlyOn: ((Holiday) -> Bool)? = nil) -> [(Date, Holiday)] {
        var r: [(Date, Holiday)] = []
        let s = Lunar.vnCalendar.startOfDay(for: start)
        let dn0 = Lunar.jd(s)
        for i in 0..<days {
            let dn = dn0 + i
            let l = Lunar.lunar(dayNumber: dn)
            for h in all where (onlyOn?(h) ?? true) && h.matches(l, dn: dn) {
                r.append((Lunar.date(fromJD: dn), h))
            }
        }
        return r
    }
}

extension LunarDate {
    var short: String { "\(day)/\(month)\(leap ? "N" : "")" }
    var yearName: String { Lunar.name(Lunar.yearCanChi(year)) }
    var monthName: String { "Tháng \(month == 1 ? "Giêng" : month == 12 ? "Chạp" : String(month))\(leap ? " nhuận" : "")" }
}
