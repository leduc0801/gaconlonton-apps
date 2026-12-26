import Foundation

var fails = 0
func check(_ ok: Bool, _ msg: String) { if !ok { fails += 1; print("FAIL:", msg) } else { print("ok:", msg) } }

func l(_ d: Int, _ m: Int, _ y: Int) -> LunarDate { Lunar.lunar(dayNumber: Lunar.jd(d, m, y)) }
check(l(17, 2, 2026) == LunarDate(day: 1, month: 1, year: 2026, leap: false), "Tết 2026 = 17/2")
check(l(6, 2, 2027) == LunarDate(day: 1, month: 1, year: 2027, leap: false), "Tết 2027 = 6/2")
check(l(10, 2, 2024) == LunarDate(day: 1, month: 1, year: 2024, leap: false), "Tết 2024 = 10/2")
check(l(22, 1, 2023) == LunarDate(day: 1, month: 1, year: 2023, leap: false), "Tết 2023 = 22/1")
check(l(25, 7, 2025) == LunarDate(day: 1, month: 6, year: 2025, leap: true), "1/6 nhuận 2025 = 25/7")
check(Lunar.name(Lunar.dayCanChi(Lunar.jd(1, 1, 2000))) == "Mậu Ngọ", "1/1/2000 Mậu Ngọ")
check(Lunar.name(Lunar.yearCanChi(2026)) == "Bính Ngọ", "2026 Bính Ngọ")
check(Lunar.tietKhi[Lunar.tietKhiIndex(Lunar.jd(4, 2, 2026))] == "Lập xuân", "4/2/2026 Lập xuân")
check(Lunar.tietKhi[Lunar.tietKhiIndex(Lunar.jd(3, 2, 2026))] == "Đại hàn", "3/2/2026 Đại hàn")
check(Lunar.solarMonthChi(Lunar.jd(4, 2, 2026)) == 2, "tháng Dần từ Lập xuân")

// khứ hồi 1950–2050
var bad = 0
for dn in Lunar.jd(1, 1, 1950)...Lunar.jd(31, 12, 2050) {
    let x = Lunar.lunar(dayNumber: dn)
    if Lunar.solarDayNumber(x) != dn { bad += 1; if bad < 5 { print("roundtrip lỗi", dn, x) } }
}
check(bad == 0, "khứ hồi âm↔dương 1950–2050 (\(bad) lỗi)")

// ngày 30 tháng thiếu
var p = Profile(name: "Minh", fullName: "Nguyễn Văn Minh", year: 1990, month: 8, day: 15, hasTime: true, hour: 7, minute: 30, gender: 1, place: "", tz: 7)
let c = BaZi.chart(p)
print("Tứ trụ:", c.text, "ngũ hành", c.counts)
check(Lunar.name(c.year) == "Canh Ngọ" && Lunar.name(c.month) == "Giáp Thân" && Lunar.name(c.day) == "Nhâm Tý" && Lunar.name(c.hour!) == "Giáp Thìn", "Bát tự 15/8/1990 7:30")
check(Numerology.lifePath(p) == 6, "số chủ đạo 15/8/1990 = 6 (6+8+19→1 → 15 → 6)")
check(Astro.sunSign(p.birthMoment) == 4, "15/8 là Sư Tử")
p.month = 1; p.day = 20
check(Lunar.name(BaZi.chart(p).year) == "Kỷ Tỵ", "20/1/1990 trước Lập xuân là năm Kỷ Tỵ")

// lặp lại hằng năm
for y in 2026...2030 {
    if let d = Lunar.recurring(day: 30, month: 12, lunarYear: y) {
        print("30 tháng Chạp năm âm \(y) -> \(Lunar.vnCalendar.dateComponents([.day, .month, .year], from: d))")
    } else { check(false, "recurring 30/12 \(y)") }
}
check(Lunar.nextOccurrence(day: 12, month: 11) != nil, "nextOccurrence")

// chạy thử toàn bộ nội dung lưu ý 2 năm
p = Store.demoData().profile!
var d = Lunar.vnCalendar.date(from: DateComponents(year: 2026, month: 1, day: 1))!
var n = 0
for _ in 0..<730 {
    for s in Scope.allCases {
        let secs = Insights.build(profile: p, date: d, scope: s, systems: InsightSystem.allCases)
        n += secs.count
        if Lunar.vnCalendar.component(.day, from: d) == 26 && Lunar.vnCalendar.component(.month, from: d) == 12 && s == .day {
            for x in secs { print("[\(x.system.title)] \(x.headline)"); for l in x.lines { print("   - \(l.text)") } }
        }
    }
    d = Lunar.vnCalendar.date(byAdding: .day, value: 1, to: d)!
}
for s in [Scope.month, .year] {
    for x in Insights.build(profile: p, date: Lunar.vnCalendar.date(from: DateComponents(year: 2026, month: 12, day: 26))!, scope: s, systems: InsightSystem.allCases) {
        print("[\(s.label)][\(x.system.title)] \(x.headline)"); for l in x.lines { print("   - \(l.text)") }
    }
}
check(n == 730 * 3 * 5, "dựng \(n) mục lưu ý")
// thần số theo tên: NGUYEN VAN MINH
check(Numerology.expression("Nguyễn Văn Minh") == 5, "số sứ mệnh Nguyễn Văn Minh = 68 → 14 → 5")
check(Numerology.letters("Đặng Thị Ánh") == Array("DANGTHIANH"), "bỏ dấu tên")
// tương thích dữ liệu cũ (không có fullName)
let old = #"{"name":"A","year":1990,"month":8,"day":15,"hasTime":false,"hour":12,"minute":0,"gender":1,"place":"","tz":7}"#
check((try? JSONDecoder().decode(Profile.self, from: Data(old.utf8)))?.day == 15, "đọc hồ sơ bản cũ")
for s in Scope.allCases {
    let h = Western.horoscope(p, date: Lunar.vnCalendar.date(from: DateComponents(year: 2026, month: 12, day: 26))!, scope: s)
    print("[\(s.label)] \(h.title) | \(h.overview) | tâm trạng \(h.mood) | số \(h.luckyNumber) | màu \(h.luckyColor) | hợp \(Astro.signs[h.match])")
    for a in h.areas { print("   \(a.area.label) \(a.stars)★ \(a.text)") }
}
var dist = [Int](repeating: 0, count: 6)
var dd = Lunar.vnCalendar.date(from: DateComponents(year: 2026, month: 1, day: 1))!
for _ in 0..<365 { for a in Western.horoscope(p, date: dd, scope: .day).areas { dist[a.stars] += 1 }; dd = Lunar.vnCalendar.date(byAdding: .day, value: 1, to: dd)! }
print("phân bố sao ngày trong năm:", dist)
for c in Numerology.cards(p, date: Date()) { print("\(c.title): \(c.value) – \(c.text)") }
// lễ Tết và tiết khí năm 2026
let occ = HolidayCatalog.occurrences(from: Lunar.vnCalendar.date(from: DateComponents(year: 2026, month: 1, day: 1))!, days: 365)
for (d, h) in occ where h.type != 2 || [1, 18, 21].contains(h.month) {
    let c = Lunar.vnCalendar.dateComponents([.day, .month], from: d); print("  \(c.day!)/\(c.month!): \(h.name)")
}
check(occ.filter { $0.1.type == 2 }.count == 24, "24 tiết khí trong năm 2026")
check(occ.contains { $0.1.id == "l-5-5" && Lunar.vnCalendar.component(.month, from: $0.0) == 6 }, "Đoan ngọ 2026 rơi vào tháng 6")
check(occ.contains { $0.1.id == "t-1" && Lunar.vnCalendar.component(.month, from: $0.0) == 4 && Lunar.vnCalendar.component(.day, from: $0.0) <= 6 }, "Thanh minh đầu tháng 4")
check(occ.filter { $0.1.id == "l-giaothua" }.count == 1, "giao thừa 1 lần")
check(Set(HolidayCatalog.all.map(\.id)).count == HolidayCatalog.all.count, "id ngày lễ không trùng")
check(HolidayCatalog.lunar.count >= 30, "đủ ngày lễ âm lịch (\(HolidayCatalog.lunar.count))")
check(HolidayCatalog.lunar.filter { $0.type == 0 }.allSatisfy { h in occ.contains(where: { o in o.1.id == h.id }) }, "mọi ngày lễ âm đều xuất hiện trong năm 2026")
print("Lễ âm lịch:", HolidayCatalog.lunar.count, "bật sẵn:", HolidayCatalog.lunar.filter(\.defaultOn).count)
// ngày nhớ dương lịch, đọc dữ liệu cũ
let oldA = #"{"id":"7C6B8F42-1F3C-4E5A-9C1D-2B3A4C5D6E7F","name":"ông","relation":"","kind":0,"lunarDay":12,"lunarMonth":11,"note":"","enabled":true}"#
check((try? JSONDecoder().decode(Anniversary.self, from: Data(oldA.utf8)))?.solar == false, "đọc ngày giỗ bản cũ")
let wed = Anniversary(name: "Ngày cưới", kind: .kyNiem, lunarDay: 29, lunarMonth: 2, year: 2020, solar: true)
let nx = wed.next(from: Lunar.vnCalendar.date(from: DateComponents(year: 2026, month: 12, day: 26))!)!
check(Lunar.vnCalendar.dateComponents([.day, .month, .year], from: nx) == DateComponents(year: 2027, month: 2, day: 28), "29/2 dương năm không nhuận tính 28/2")
print(fails == 0 ? "TẤT CẢ ĐẠT" : "CÓ \(fails) LỖI")
exit(fails == 0 ? 0 : 1)
