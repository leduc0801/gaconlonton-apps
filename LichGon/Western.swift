import Foundation

enum Area: Int, CaseIterable, Identifiable {
    case love, career, money, health
    var id: Int { rawValue }
    var label: String { ["Tình cảm", "Công việc", "Tài chính", "Sức khỏe"][rawValue] }
    var icon: String { ["heart.fill", "briefcase.fill", "banknote.fill", "leaf.fill"][rawValue] }
}

struct AreaReading: Identifiable {
    let area: Area
    let stars: Int
    let text: String
    var id: Int { area.rawValue }
}

struct Horoscope {
    let sign: Int
    let transitSign: Int
    let house: Int
    let title: String
    let overview: String
    let mood: String
    let areas: [AreaReading]
    let luckyNumber: Int
    let luckyColor: String
    let match: Int
    var average: Double { Double(areas.map(\.stars).reduce(0, +)) / Double(areas.count) }
}

enum Western {
    static func distance(_ a: Int, _ b: Int) -> Int { let d = abs(a - b) % 12; return min(d, 12 - d) }

    /// Thành phần chính của lá số Mặt Trời theo phạm vi.
    static func horoscope(_ p: Profile, date: Date, scope: Scope) -> Horoscope {
        let cal = Lunar.vnCalendar
        let s = Astro.sunSign(p.birthMoment)
        let comps = cal.dateComponents([.year, .month, .day], from: date)
        let transit: Int, house: Int, lucky: Int, title: String, overview: String
        switch scope {
        case .day:
            let noon = cal.date(bySettingHour: 12, minute: 0, second: 0, of: date) ?? date
            transit = Astro.sign(ofLongitude: Astro.moonLongitude(noon))
            house = (transit - s + 12) % 12 + 1
            lucky = Numerology.personalDay(p, year: comps.year!, month: comps.month!, day: comps.day!)
            title = "Mặt Trăng ở \(Astro.signs[transit]), nhà \(house) của bạn"
            overview = Texts.dayOverview[house - 1]
        case .month:
            transit = Astro.sign(ofLongitude: Astro.sunLongitude(Insights.mid(date)))
            house = (transit - s + 12) % 12 + 1
            lucky = Numerology.personalMonth(p, year: comps.year!, month: comps.month!)
            title = "Mặt Trời ở \(Astro.signs[transit]), nhà \(house) của bạn"
            overview = Texts.monthOverview[house - 1]
        case .year:
            let age = max(0, comps.year! - p.year)
            house = age % 12 + 1
            transit = (s + age) % 12
            lucky = Numerology.personalYear(p, year: comps.year!)
            title = "Năm thứ \(house) của chu kỳ 12 năm · hành tinh dẫn dắt: \(Astro.rulers[transit])"
            overview = Texts.yearOverview[house - 1]
        }
        let d = distance(transit, s)
        let aspect: [Int: Int] = [0: 1, 2: 0, 3: -1, 4: 1, 6: -1]
        let m = aspect[d] ?? 0
        let boostHouses: [Area: Set<Int>] = [.love: [5, 7, 11], .career: [6, 10, 1], .money: [2, 8, 11], .health: [1, 6, 5]]
        let lowHouses: [Area: Set<Int>] = [.love: [12], .career: [12, 4], .money: [12], .health: [12, 8]]
        let numBoost: [Int: Area] = [1: .career, 2: .love, 3: .love, 4: .career, 5: .health, 6: .love, 7: .health, 8: .money, 9: .money,
                                     11: .love, 22: .career, 33: .love]
        let seed = Lunar.jd(date) + (scope == .day ? 0 : scope == .month ? comps.month! : comps.year!)
        var areas: [AreaReading] = []
        for a in Area.allCases {
            var x = 2.75 + 0.5 * Double(m)
            if boostHouses[a]!.contains(house) { x += 1 }
            if lowHouses[a]!.contains(house) { x -= 1 }
            if numBoost[lucky] == a { x += 0.5 }
            if a == .love && d == 6 { x += 0.5 } // đối cung: chuyện đôi lứa nổi bật
            // dao động nhỏ theo ngày để các mặt không giống hệt nhau
            x += Double((seed * 7 + a.rawValue * 3) % 3 - 1) * 0.5
            let v = max(1, min(5, Int(x.rounded(.toNearestOrAwayFromZero))))
            let tier = v >= 4 ? 0 : v == 3 ? 1 : 2
            let pool = Texts.areaTexts[a.rawValue][tier]
            areas.append(AreaReading(area: a, stars: v, text: pool[(seed + a.rawValue) % pool.count]))
        }
        let el = Astro.element(transit)
        let match = [(transit + 4) % 12, (transit + 8) % 12].first { $0 != s && Texts.elementHarmony(Astro.element($0), Astro.element(s)) > 0 } ?? (s + 4) % 12
        return Horoscope(sign: s, transitSign: transit, house: house, title: title, overview: overview,
                         mood: Texts.moodByElement[el], areas: areas, luckyNumber: lucky,
                         luckyColor: Texts.colorByElement[el], match: match)
    }

    static func compatibility(_ a: Int, _ b: Int) -> (score: Int, name: String, text: String) {
        let d = distance(a, b)
        let table: [Int: (Int, String, String)] = [
            0: (80, "Cùng cung", "Hiểu nhau rất nhanh vì giống nhau; cần tránh cùng lúc nóng hoặc cùng lúc ngại thay đổi."),
            1: (55, "Liền kề", "Khác nhịp sống nên dễ bổ sung cho nhau, cần kiên nhẫn để hiểu cách nghĩ của đối phương."),
            2: (85, "Lục hợp", "Trò chuyện hợp, dễ làm bạn và làm việc chung; tình cảm lớn dần từ sự thân thiết."),
            3: (45, "Vuông góc", "Thu hút nhưng hay va chạm; hợp khi cả hai biết nhường và nói rõ mong muốn."),
            4: (95, "Tam hợp", "Cùng nguyên tố, tự nhiên ăn ý, ủng hộ mục tiêu của nhau; một trong những cặp hợp nhất."),
            5: (50, "Lệch nhịp", "Hai thế giới khác nhau, cần điều chỉnh nhiều; bù lại học được nhiều điều từ nhau."),
            6: (70, "Đối cung", "Trái dấu hút nhau, mỗi người có cái người kia thiếu; cân bằng được thì rất bền.")
        ]
        let t = table[d]!
        return (t.0, t.1, t.2)
    }
}

extension Numerology {
    static let letterValue: [Character: Int] = {
        var m: [Character: Int] = [:]
        for (i, c) in "ABCDEFGHIJKLMNOPQRSTUVWXYZ".enumerated() { m[c] = i % 9 + 1 }
        return m
    }()
    static func letters(_ name: String) -> [Character] {
        let folded = name.replacingOccurrences(of: "Đ", with: "D").replacingOccurrences(of: "đ", with: "d")
            .folding(options: [.diacriticInsensitive, .caseInsensitive], locale: Locale(identifier: "vi_VN")).uppercased()
        return folded.filter { letterValue[$0] != nil }
    }
    static func nameNumber(_ name: String, filter: (Character) -> Bool) -> Int? {
        let ls = letters(name).filter(filter)
        guard !ls.isEmpty else { return nil }
        return reduce(ls.map { letterValue[$0]! }.reduce(0, +), master: true)
    }
    static let vowels: Set<Character> = ["A", "E", "I", "O", "U", "Y"]
    static func expression(_ name: String) -> Int? { nameNumber(name) { _ in true } }
    static func soulUrge(_ name: String) -> Int? { nameNumber(name) { vowels.contains($0) } }
    static func personality(_ name: String) -> Int? { nameNumber(name) { !vowels.contains($0) } }
    static func birthday(_ p: Profile) -> Int { reduce(p.day, master: true) }
    static func attitude(_ p: Profile) -> Int { reduce(p.day + p.month) }
    static func maturity(_ p: Profile, expression e: Int) -> Int { reduce(lifePath(p) + e, master: true) }
}

struct NumberCard: Identifiable {
    let id: String
    let title: String
    let value: Int
    let text: String
}

extension Numerology {
    static func cards(_ p: Profile, date: Date) -> [NumberCard] {
        let c = Lunar.vnCalendar.dateComponents([.year, .month, .day], from: date)
        let lp = lifePath(p)
        var r: [NumberCard] = [
            NumberCard(id: "lp", title: "Số chủ đạo (đường đời)", value: lp, text: Texts.lifePath[lp] ?? ""),
            NumberCard(id: "bd", title: "Số ngày sinh (năng khiếu)", value: birthday(p), text: "Năng khiếu nổi bật: " + Texts.numberTrait(birthday(p)) + "."),
            NumberCard(id: "at", title: "Số thái độ (ấn tượng đầu)", value: attitude(p), text: "Người mới gặp thấy bạn: " + Texts.numberTrait(attitude(p)) + ".")
        ]
        let name = p.fullName.trimmingCharacters(in: .whitespaces)
        if let e = expression(name) {
            r.append(NumberCard(id: "ex", title: "Số sứ mệnh (từ họ tên)", value: e, text: "Tài năng bạn mang theo: " + Texts.numberTrait(e) + "."))
            if let s = soulUrge(name) { r.append(NumberCard(id: "su", title: "Số linh hồn (nguyên âm)", value: s, text: "Điều bạn thật sự khao khát: " + Texts.numberTrait(s) + ".")) }
            if let q = personality(name) { r.append(NumberCard(id: "pe", title: "Số nhân cách (phụ âm)", value: q, text: "Cách người khác nhìn bạn: " + Texts.numberTrait(q) + ".")) }
            let mt = maturity(p, expression: e)
            r.append(NumberCard(id: "ma", title: "Số trưởng thành (sau tuổi 35)", value: mt, text: "Hướng phát triển về sau: " + Texts.numberTrait(mt) + "."))
        }
        let py = personalYear(p, year: c.year!)
        r.append(NumberCard(id: "py", title: "Năm cá nhân \(c.year!)", value: py, text: Texts.personalYear[py] ?? ""))
        return r
    }
}
