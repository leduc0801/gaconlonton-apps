import Foundation

struct InsightLine: Identifiable {
    let id = UUID()
    let text: String
    let tone: Tone
    /// dòng có tính vào điểm tổng quan
    var scored = false
}

struct InsightSection: Identifiable {
    var id: String { system.rawValue }
    let system: InsightSystem
    let headline: String
    let lines: [InsightLine]
    /// Dòng tóm tắt cho màn Hôm nay
    var summaryIndex: Int = 0
    var summary: String { lines.indices.contains(summaryIndex) ? lines[summaryIndex].text : headline }
}

enum Scope: Int, CaseIterable, Identifiable {
    case day, month, year
    var id: Int { rawValue }
    var label: String { ["Ngày", "Tháng", "Năm"][rawValue] }
}

enum BaZi {
    static func monthChi(sunDeg: Double) -> Int {
        let seg = Int(((sunDeg - 315) + 720).truncatingRemainder(dividingBy: 360) / 30)
        return (2 + seg) % 12
    }
    static func monthCan(yearCan: Int, monthChi: Int) -> Int {
        ((yearCan % 5) * 2 + 2 + (monthChi - 2 + 12) % 12) % 10
    }
    /// Năm theo Lập xuân
    static func year(solarYear y: Int, month m: Int, monthChi: Int) -> Int {
        (m <= 2 && (monthChi == 0 || monthChi == 1)) ? y - 1 : y
    }

    struct Chart {
        var year: (can: Int, chi: Int)
        var month: (can: Int, chi: Int)
        var day: (can: Int, chi: Int)
        var hour: (can: Int, chi: Int)?
        var dayMaster: Int { Lunar.hanhOfCan(day.can) }
        var counts: [Int] {
            var c = [0, 0, 0, 0, 0]
            for p in [year, month, day] + (hour.map { [$0] } ?? []) {
                c[Lunar.hanhOfCan(p.can)] += 1
                c[Lunar.hanhOfChi(p.chi)] += 1
            }
            return c
        }
        var text: String {
            var s = "Năm \(Lunar.name(year)) · Tháng \(Lunar.name(month)) · Ngày \(Lunar.name(day))"
            if let h = hour { s += " · Giờ \(Lunar.name(h))" }
            return s
        }
    }

    static func chart(_ p: Profile) -> Chart {
        let sun = Astro.sunLongitude(p.birthMoment)
        let mChi = monthChi(sunDeg: sun)
        let y = year(solarYear: p.year, month: p.month, monthChi: mChi)
        let ycc = Lunar.yearCanChi(y)
        var dn = p.birthDayNumber
        if p.hasTime && p.hour >= 23 { dn += 1 }
        let dcc = Lunar.dayCanChi(dn)
        var hour: (Int, Int)? = nil
        if p.hasTime {
            let hc = Lunar.hourChi(p.hour)
            hour = (Lunar.hourCan(dayCan: dcc.can, hourChi: hc), hc)
        }
        return Chart(year: ycc, month: (monthCan(yearCan: ycc.can, monthChi: mChi), mChi), day: dcc,
                     hour: hour.map { (can: $0.0, chi: $0.1) })
    }

    /// Trụ tháng / năm tại một ngày bất kỳ
    static func pillars(at date: Date) -> (year: (can: Int, chi: Int), month: (can: Int, chi: Int), day: (can: Int, chi: Int)) {
        let dn = Lunar.jd(date)
        let mChi = Lunar.solarMonthChi(dn)
        let c = Lunar.vnCalendar.dateComponents([.year, .month], from: date)
        let y = year(solarYear: c.year!, month: c.month!, monthChi: mChi)
        let ycc = Lunar.yearCanChi(y)
        return (ycc, (monthCan(yearCan: ycc.can, monthChi: mChi), mChi), Lunar.dayCanChi(dn))
    }
}

enum Numerology {
    static func digitSum(_ n: Int) -> Int { String(n).compactMap { $0.wholeNumberValue }.reduce(0, +) }
    static func reduce(_ n: Int, master: Bool = false) -> Int {
        var x = n
        while x > 9 && !(master && [11, 22, 33].contains(x)) { x = digitSum(x) }
        return x
    }
    static func lifePath(_ p: Profile) -> Int {
        reduce(reduce(p.day, master: true) + reduce(p.month, master: true) + reduce(digitSum(p.year), master: true), master: true)
    }
    static func personalYear(_ p: Profile, year: Int) -> Int {
        reduce(reduce(p.day) + reduce(p.month) + reduce(digitSum(year)))
    }
    static func personalMonth(_ p: Profile, year: Int, month: Int) -> Int { reduce(personalYear(p, year: year) + month) }
    static func personalDay(_ p: Profile, year: Int, month: Int, day: Int) -> Int {
        reduce(personalMonth(p, year: year, month: month) + day)
    }
}

struct DayScore {
    let good: Int
    let careful: Int
    func label(_ noun: String) -> String {
        switch good - careful {
        case 4...: return "\(noun) tốt cho bạn"
        case 2...3: return "\(noun) khá thuận"
        case 0...1: return "\(noun) bình thường"
        default: return "\(noun) nên thận trọng"
        }
    }
    var stars: Int {
        switch good - careful {
        case 4...: return 5
        case 2...3: return 4
        case 0...1: return 3
        case -2 ... -1: return 2
        default: return 1
        }
    }
    var tone: Tone { good > careful ? .good : good < careful ? .careful : .neutral }
}

enum Insights {
    static func score(_ secs: [InsightSection]) -> DayScore {
        let all = secs.flatMap { $0.lines }.filter { $0.scored }
        return DayScore(good: all.filter { $0.tone == .good }.count, careful: all.filter { $0.tone == .careful }.count)
    }

    static func napAmHanh(_ s: String) -> Int {
        let last = s.split(separator: " ").last.map(String.init) ?? ""
        return ["Kim": 0, "Mộc": 1, "Thủy": 2, "Hỏa": 3, "Thổ": 4][last] ?? 4
    }

    static func hanhRelText(period: String, of a: Int, menh b: Int) -> (String, Tone) {
        let h = Lunar.hanh
        if a == b { return ("Hành \(period) (\(h[a])) hòa với mệnh \(h[b]): thuận, dễ hợp người.", .good) }
        if Lunar.sinh(a, b) { return ("Hành \(period) (\(h[a])) sinh mệnh \(h[b]): được tiếp sức, thuận lợi.", .good) }
        if Lunar.sinh(b, a) { return ("Mệnh \(h[b]) sinh hành \(period) (\(h[a])): dễ hao sức, nên giữ nhịp vừa phải.", .neutral) }
        if Lunar.khac(a, b) { return ("Hành \(period) (\(h[a])) khắc mệnh \(h[b]): cần thận trọng, chuẩn bị kỹ.", .careful) }
        return ("Mệnh \(h[b]) khắc hành \(period) (\(h[a])): phải nỗ lực nhiều hơn, kết quả vẫn trong tầm tay.", .neutral)
    }

    static func monthRange(_ date: Date) -> (start: Date, end: Date) {
        let cal = Lunar.vnCalendar
        let s = cal.date(from: cal.dateComponents([.year, .month], from: date))!
        let e = cal.date(byAdding: DateComponents(month: 1, day: -1), to: s)!
        return (s, e)
    }

    /// Ngày 15 của tháng dương chứa `date`.
    static func mid(_ date: Date) -> Date {
        let cal = Lunar.vnCalendar
        var c = cal.dateComponents([.year, .month], from: date)
        c.day = 15; c.hour = 12
        return cal.date(from: c) ?? date
    }

    static func dm(_ d: Date) -> String {
        let c = Lunar.vnCalendar.dateComponents([.day, .month], from: d)
        return "\(c.day!)/\(c.month!)"
    }

    /// Ngày hoàng đạo, trực tốt, không xung tuổi trong một tháng dương.
    static func goodDays(in date: Date, tuoiChi: Int?) -> [Date] {
        let (s, e) = monthRange(date)
        var r: [Date] = []
        var d = s
        while d <= e {
            let dn = Lunar.jd(d)
            let cc = Lunar.dayCanChi(dn)
            let l = Lunar.lunar(dayNumber: dn)
            let hd = Lunar.hoangDao(lunarMonth: l.month, dayChi: cc.chi)
            let xung = tuoiChi.map { Texts.chiRel(cc.chi, $0) == .xung } ?? false
            if hd.good && Texts.trucGood.contains(Lunar.trucIndex(dn)) && !xung { r.append(d) }
            d = Lunar.vnCalendar.date(byAdding: .day, value: 1, to: d)!
        }
        return r
    }

    static func build(profile p: Profile, date: Date, scope: Scope, systems: [InsightSystem]) -> [InsightSection] {
        systems.map { sys in
            switch sys {
            case .tuVi: return tuVi(p, date, scope)
            case .batTu: return batTu(p, date, scope)
            case .hoangDao: return hoangDao(p, date, scope)
            case .thanSo: return thanSo(p, date, scope)
            case .chiemTinh: return chiemTinh(p, date, scope)
            }
        }
    }

    // MARK: Tử vi
    static func tuVi(_ p: Profile, _ date: Date, _ scope: Scope) -> InsightSection {
        let tuoi = p.yearCanChi
        let tuoiName = Lunar.name(tuoi)
        let menh = Lunar.napAm(can: tuoi.can, chi: tuoi.chi)
        let menhH = napAmHanh(menh)
        var lines: [InsightLine] = []
        let headline: String
        switch scope {
        case .day:
            let dn = Lunar.jd(date)
            let cc = Lunar.dayCanChi(dn)
            let l = Lunar.lunar(dayNumber: dn)
            let hd = Lunar.hoangDao(lunarMonth: l.month, dayChi: cc.chi)
            let t = Lunar.trucIndex(dn)
            headline = "Ngày \(Lunar.name(cc)) · \(hd.good ? "Hoàng đạo" : "Hắc đạo") (\(hd.name))"
            let rel = Texts.dayRelText(Texts.chiRel(cc.chi, tuoi.chi), tuoi: tuoiName)
            lines.append(.init(text: rel.0, tone: rel.1, scored: true))
            lines.append(.init(text: hd.good ? "Ngày hoàng đạo (\(hd.name)): thuận cho việc quan trọng." : "Ngày hắc đạo (\(hd.name)): việc lớn nên chọn giờ hoàng đạo.", tone: hd.good ? .good : .careful, scored: true))
            lines.append(.init(text: "Trực \(Texts.trucTot[t])", tone: Texts.trucGood.contains(t) ? .good : ([6, 7, 11].contains(t) ? .careful : .neutral), scored: true))
            let gio = Lunar.gioHoangDao(dayChi: cc.chi).map { "\(Lunar.chi[$0]) (\(Lunar.gioRange($0)))" }.joined(separator: ", ")
            lines.append(.init(text: "Giờ hoàng đạo: \(gio).", tone: .neutral))
            lines.append(.init(text: "Ngày này xung với tuổi \(Lunar.chi[(cc.chi + 6) % 12]).", tone: .neutral))
        case .month:
            let ref = Insights.mid(date)
            let l = Lunar.lunar(ref)
            let mcc = Lunar.monthCanChi(month: l.month, year: l.year)
            headline = "\(l.monthName) âm lịch (\(Lunar.name(mcc)))"
            let rel = Texts.monthRelText(Texts.chiRel(mcc.chi, tuoi.chi))
            lines.append(.init(text: rel.0, tone: rel.1, scored: true))
            let h = hanhRelText(period: "tháng", of: napAmHanh(Lunar.napAm(can: mcc.can, chi: mcc.chi)), menh: menhH)
            lines.append(.init(text: h.0, tone: h.1, scored: true))
            let gd = goodDays(in: date, tuoiChi: tuoi.chi)
            if !gd.isEmpty {
                lines.append(.init(text: "Ngày tốt trong tháng hợp tuổi bạn: \(gd.map(dm).joined(separator: ", ")).", tone: .good))
            }
        case .year:
            let y = Lunar.vnCalendar.component(.year, from: date)
            let ycc = Lunar.yearCanChi(y)
            let tuoiMu = y - p.lunarBirth.year + 1
            headline = "Năm \(Lunar.name(ycc)) · tuổi \(tuoiName), \(tuoiMu) tuổi mụ"
            let rel = Texts.yearRelText(Texts.chiRel(ycc.chi, tuoi.chi))
            lines.append(.init(text: rel.0, tone: rel.1, scored: true))
            lines.append(.init(text: "Mệnh \(menh) (\(Lunar.hanh[menhH])).", tone: .neutral))
            let h = hanhRelText(period: "năm", of: napAmHanh(Lunar.napAm(can: ycc.can, chi: ycc.chi)), menh: menhH)
            lines.append(.init(text: h.0, tone: h.1, scored: true))
            if p.gender > 0 && tuoiMu > 0 {
                let sao = (p.gender == 1 ? Texts.saoNam : Texts.saoNu)[tuoiMu % 9]
                if let t = Texts.saoText[sao] { lines.append(.init(text: "Sao chiếu mệnh \(sao): \(t.0)", tone: t.1, scored: true)) }
            }
        }
        return InsightSection(system: .tuVi, headline: headline, lines: lines)
    }

    // MARK: Bát tự
    static func batTu(_ p: Profile, _ date: Date, _ scope: Scope) -> InsightSection {
        let c = BaZi.chart(p)
        let dm = c.dayMaster
        let pil = BaZi.pillars(at: scope == .month ? (Insights.mid(date)) : date)
        var lines: [InsightLine] = [.init(text: "Tứ trụ: \(c.text)\(p.hasTime ? "" : " (chưa có giờ sinh)").", tone: .neutral)]
        let target: (can: Int, chi: Int)
        let label: String
        switch scope {
        case .day: target = pil.day; label = "ngày"
        case .month: target = pil.month; label = "tháng"
        case .year:
            let y = Lunar.vnCalendar.component(.year, from: date)
            target = Lunar.yearCanChi(y); label = "năm"
        }
        let tt = Texts.thapThan(dm: dm, other: Lunar.hanhOfCan(target.can))
        let headline = "Nhật chủ \(Lunar.can[c.day.can]) \(Lunar.hanh[dm]) gặp \(label) \(Lunar.name(target)): \(tt.name)"
        lines.append(.init(text: "\(label.capitalized) \(Lunar.name(target)) mang khí \(tt.name): \(tt.text)", tone: tt.tone, scored: true))
        let rel = Texts.chiRel(target.chi, c.day.chi)
        switch rel {
        case .xung: lines.append(.init(text: "Chi \(label) xung chi ngày sinh: dễ thay đổi kế hoạch, nên dự phòng thời gian.", tone: .careful, scored: true))
        case .tamHop, .lucHop: lines.append(.init(text: "Chi \(label) hợp chi ngày sinh: quan hệ thuận, dễ gặp người hợp ý.", tone: .good, scored: true))
        default: break
        }
        let counts = c.counts
        if scope == .year {
            let strong = counts.indices.filter { counts[$0] == counts.max()! }.map { Lunar.hanh[$0] }.joined(separator: ", ")
            let weakIdx = counts.indices.filter { counts[$0] == counts.min()! }
            let weak = weakIdx.map { Lunar.hanh[$0] }.joined(separator: ", ")
            let colors = weakIdx.map { Texts.mauHanh[$0] }.joined(separator: "; ")
            lines.append(.init(text: "Ngũ hành trong lá số: " + counts.indices.map { "\(Lunar.hanh[$0]) \(counts[$0])" }.joined(separator: ", ") + ".", tone: .neutral))
            lines.append(.init(text: "Mạnh: \(strong). Yếu: \(weak), có thể bồi bằng màu \(colors).", tone: .neutral))
            lines.append(.init(text: Texts.hanhTinhChat[dm], tone: .neutral))
        } else {
            let support = [0: 4, 1: 2, 2: 0, 3: 1, 4: 3][dm]! // hành sinh nhật chủ
            lines.append(.init(text: "Màu hỗ trợ bản mệnh: \(Texts.mauHanh[support]) (\(Lunar.hanh[support])) hoặc \(Texts.mauHanh[dm]).", tone: .neutral))
        }
        return InsightSection(system: .batTu, headline: headline, lines: lines, summaryIndex: 1)
    }

    // MARK: Cung hoàng đạo
    static func hoangDao(_ p: Profile, _ date: Date, _ scope: Scope) -> InsightSection {
        let s = Astro.sunSign(p.birthMoment)
        let el = Astro.element(s)
        var lines: [InsightLine] = []
        let headline: String
        func harmonyLine(_ other: Int, _ what: String) {
            switch Texts.elementHarmony(Astro.element(other), el) {
            case 2: lines.append(.init(text: "\(what) ở \(Astro.signs[other]), cùng nguyên tố \(Astro.elements[el]): bạn dễ thể hiện đúng con người mình.", tone: .good, scored: true))
            case 1: lines.append(.init(text: "\(what) ở \(Astro.signs[other]) (\(Astro.elements[Astro.element(other)])), hợp với \(Astro.elements[el]): thuận cho giao tiếp và hợp tác.", tone: .good, scored: true))
            default: lines.append(.init(text: "\(what) ở \(Astro.signs[other]) (\(Astro.elements[Astro.element(other)])), khác nhịp với \(Astro.elements[el]): nên mềm mỏng, đừng vội phản ứng.", tone: .neutral, scored: true))
            }
        }
        switch scope {
        case .day:
            let noon = Lunar.vnCalendar.date(bySettingHour: 12, minute: 0, second: 0, of: date) ?? date
            let m = Astro.sign(ofLongitude: Astro.moonLongitude(noon))
            headline = "\(Astro.signs[s]) \(Astro.signSymbols[s]) · Mặt Trăng ở \(Astro.signs[m])"
            harmonyLine(m, "Hôm nay Mặt Trăng")
            lines.append(.init(text: Texts.signTraits[s], tone: .neutral))
        case .month:
            let ref = Insights.mid(date)
            let t = Astro.sign(ofLongitude: Astro.sunLongitude(ref))
            headline = "\(Astro.signs[s]) \(Astro.signSymbols[s]) · mùa \(Astro.signs[t])"
            if t == s {
                lines.append(.init(text: "Tháng sinh nhật của bạn: hợp đặt mục tiêu cá nhân cho năm mới.", tone: .good))
            } else {
                harmonyLine(t, "Tháng này Mặt Trời")
            }
            let compat = (0..<12).filter { $0 != s && Texts.elementHarmony(Astro.element($0), el) > 0 }.map { Astro.signs[$0] }
            lines.append(.init(text: "Dễ hợp ý: \(compat.joined(separator: ", ")).", tone: .neutral))
        case .year:
            headline = "\(Astro.signs[s]) \(Astro.signSymbols[s]) · \(Astro.signDates[s])"
            lines.append(.init(text: "Nguyên tố \(Astro.elements[el]), hành tinh chủ quản \(Astro.rulers[s]).", tone: .neutral))
            lines.append(.init(text: Texts.signTraits[s], tone: .neutral))
            lines.append(.init(text: Texts.signYear[s], tone: .good))
        }
        return InsightSection(system: .hoangDao, headline: headline, lines: lines)
    }

    // MARK: Thần số học
    static func thanSo(_ p: Profile, _ date: Date, _ scope: Scope) -> InsightSection {
        let c = Lunar.vnCalendar.dateComponents([.year, .month, .day], from: date)
        let lp = Numerology.lifePath(p)
        let py = Numerology.personalYear(p, year: c.year!)
        let pm = Numerology.personalMonth(p, year: c.year!, month: c.month!)
        let pd = Numerology.personalDay(p, year: c.year!, month: c.month!, day: c.day!)
        var lines: [InsightLine] = []
        let headline: String
        switch scope {
        case .day:
            headline = "Ngày cá nhân số \(pd)"
            lines.append(.init(text: Texts.personalDay[pd] ?? "", tone: .good))
            lines.append(.init(text: "Nằm trong tháng cá nhân số \(pm): \((Texts.personalMonth[pm] ?? "").lowercasedFirst)", tone: .neutral))
        case .month:
            headline = "Tháng cá nhân số \(pm)"
            lines.append(.init(text: Texts.personalMonth[pm] ?? "", tone: .good))
            lines.append(.init(text: "Năm cá nhân số \(py): \((Texts.personalYear[py] ?? "").lowercasedFirst)", tone: .neutral))
        case .year:
            headline = "Năm cá nhân số \(py) · số chủ đạo \(lp)"
            lines.append(.init(text: Texts.personalYear[py] ?? "", tone: .good))
            lines.append(.init(text: "Số chủ đạo \(lp): \((Texts.lifePath[lp] ?? "").lowercasedFirst)", tone: .neutral))
        }
        return InsightSection(system: .thanSo, headline: headline, lines: lines)
    }

    // MARK: Chiêm tinh
    static func chiemTinh(_ p: Profile, _ date: Date, _ scope: Scope) -> InsightSection {
        let s = Astro.sunSign(p.birthMoment)
        var lines: [InsightLine] = []
        let headline: String
        let cal = Lunar.vnCalendar
        switch scope {
        case .day:
            let noon = cal.date(bySettingHour: 12, minute: 0, second: 0, of: date) ?? date
            let a = Astro.phaseAngle(noon)
            let m = Astro.sign(ofLongitude: Astro.moonLongitude(noon))
            let house = (m - s + 12) % 12 + 1
            headline = "\(Astro.phaseName(a).name) · Mặt Trăng ở nhà \(house)"
            lines.append(.init(text: Texts.phaseTip(a), tone: .neutral))
            lines.append(.init(text: "Mặt Trăng ở \(Astro.signs[m]), nhà \(house) tính từ cung \(Astro.signs[s]): để ý chuyện \(Texts.houses[house - 1]).", tone: .good))
        case .month:
            let ref = Insights.mid(date)
            let t = Astro.sign(ofLongitude: Astro.sunLongitude(ref))
            let house = (t - s + 12) % 12 + 1
            headline = "Mặt Trời ở nhà \(house) của bạn"
            lines.append(.init(text: "Tháng này nên dồn sức cho \(Texts.houses[house - 1]).", tone: .good))
            var full: [String] = [], new: [String] = []
            let (st, en) = monthRange(date)
            var d = st
            var prev = Astro.phaseAngle(cal.date(bySettingHour: 12, minute: 0, second: 0, of: cal.date(byAdding: .day, value: -1, to: d)!)!)
            while d <= en {
                let a = Astro.phaseAngle(cal.date(bySettingHour: 12, minute: 0, second: 0, of: d)!)
                if prev > 300 && a < 60 { new.append(dm(d)) }
                if prev < 180 && a >= 180 { full.append(dm(d)) }
                prev = a
                d = cal.date(byAdding: .day, value: 1, to: d)!
            }
            if !new.isEmpty { lines.append(.init(text: "Trăng non khoảng \(new.joined(separator: ", ")): hợp đặt mục tiêu.", tone: .neutral)) }
            if !full.isEmpty { lines.append(.init(text: "Trăng tròn khoảng \(full.joined(separator: ", ")): hợp tổng kết, hoàn tất.", tone: .neutral)) }
        case .year:
            let y = cal.component(.year, from: date)
            let age = max(0, y - p.year)
            let house = age % 12 + 1
            let ps = (s + age) % 12
            headline = "Năm \(age) tuổi: chủ đề nhà \(house)"
            lines.append(.init(text: "Theo chu kỳ 12 năm, năm nay xoay quanh \(Texts.houses[house - 1]).", tone: .good))
            lines.append(.init(text: "Hành tinh dẫn dắt năm: \(Astro.rulers[ps]) (cung \(Astro.signs[ps])).", tone: .neutral))
        }
        lines.append(.init(text: "Tính theo cung Mặt Trời \(Astro.signs[s]), không cần giờ sinh chính xác.", tone: .neutral))
        return InsightSection(system: .chiemTinh, headline: headline, lines: lines)
    }
}
