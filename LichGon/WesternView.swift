import SwiftUI

/// Phần phương Tây: horoscope theo cung, hợp cung, tính cách cung, thần số học.
struct WesternView: View {
    let profile: Profile
    let date: Date
    let scope: Scope
    let systems: [InsightSystem]
    var editProfile: () -> Void
    @State private var other: Int? = nil

    var body: some View {
        let h = Western.horoscope(profile, date: date, scope: scope)
        VStack(spacing: 14) {
            if systems.contains(.hoangDao) || systems.contains(.chiemTinh) {
                hero(h)
                areasCard(h)
                compatCard(h).id("compat")
                profileCard(h.sign)
            }
            if systems.contains(.thanSo) { numerologyCard.id("numero") }
        }
    }

    func hero(_ h: Horoscope) -> some View {
        let s = h.sign
        return Card {
            HStack(spacing: 14) {
                Text(Astro.signSymbols[s]).font(.system(size: 46)).foregroundStyle(Theme.gold)
                    .frame(width: 70, height: 70)
                    .background(Theme.gold.opacity(0.12), in: Circle())
                VStack(alignment: .leading, spacing: 2) {
                    Text(Astro.signs[s]).font(.title2.bold())
                    Text("\(Astro.signDates[s]) · \(Astro.elements[Astro.element(s)]) · \(Astro.rulers[s])")
                        .font(.caption).foregroundStyle(.secondary)
                    HStack(spacing: 2) {
                        let avg = Int(h.average.rounded())
                        ForEach(0..<5, id: \.self) { i in Image(systemName: i < avg ? "star.fill" : "star").font(.caption) }
                    }.foregroundStyle(Theme.gold)
                }
                Spacer(minLength: 0)
            }
            Text(h.title).font(.subheadline.weight(.semibold))
            Text(h.overview).font(.subheadline).fixedSize(horizontal: false, vertical: true)
            if scope == .day {
                let noon = Lunar.vnCalendar.date(bySettingHour: 12, minute: 0, second: 0, of: date) ?? date
                let ph = Astro.phaseName(Astro.phaseAngle(noon))
                Label(ph.name, systemImage: ph.icon).font(.caption).foregroundStyle(.secondary)
            }
            HStack(spacing: 8) {
                chip("Số may mắn", "\(h.luckyNumber)")
                chip("Màu hợp", h.luckyColor)
                chip("Hợp cung", Astro.signs[h.match])
            }
            Text("Tâm trạng: \(h.mood.lowercased()).").font(.caption).foregroundStyle(.secondary)
        }
    }

    func chip(_ label: String, _ value: String) -> some View {
        VStack(spacing: 2) {
            Text(label).font(.caption2).foregroundStyle(.secondary)
            Text(value).font(.caption.weight(.semibold)).multilineTextAlignment(.center).lineLimit(2).minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity, minHeight: 46)
        .padding(.horizontal, 4)
        .background(Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
    }

    func areasCard(_ h: Horoscope) -> some View {
        Card {
            Text(scope == .day ? "Hôm nay theo từng mặt" : scope == .month ? "Tháng này theo từng mặt" : "Năm nay theo từng mặt")
                .font(.headline)
            ForEach(h.areas) { a in
                VStack(alignment: .leading, spacing: 3) {
                    HStack {
                        Label(a.area.label, systemImage: a.area.icon).font(.subheadline.weight(.semibold))
                            .foregroundStyle(Theme.accent)
                        Spacer()
                        HStack(spacing: 1) {
                            ForEach(0..<5, id: \.self) { i in Image(systemName: i < a.stars ? "star.fill" : "star").font(.caption2) }
                        }.foregroundStyle(Theme.gold)
                    }
                    Text(a.text).font(.subheadline).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
                }
                if a.area != .health { Divider() }
            }
        }
    }

    func compatCard(_ h: Horoscope) -> some View {
        let b = other ?? h.match
        let c = Western.compatibility(h.sign, b)
        return Card {
            HStack {
                Text("Hợp cung").font(.headline)
                Spacer()
                Menu {
                    ForEach(0..<12, id: \.self) { i in Button("\(Astro.signSymbols[i]) \(Astro.signs[i])") { other = i } }
                } label: {
                    Label("\(Astro.signs[b])", systemImage: "chevron.up.chevron.down").font(.subheadline)
                }
            }
            HStack(spacing: 10) {
                Text("\(Astro.signs[h.sign]) + \(Astro.signs[b])").font(.subheadline.weight(.medium))
                Spacer()
                Text("\(c.score)%").font(.title3.bold()).foregroundStyle(c.score >= 75 ? Theme.good : c.score >= 55 ? Theme.gold : Theme.careful)
            }
            ProgressView(value: Double(c.score), total: 100).tint(c.score >= 75 ? Theme.good : c.score >= 55 ? Theme.gold : Theme.careful)
            Text("\(c.name): \(c.text)").font(.subheadline).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
        }
    }

    func profileCard(_ s: Int) -> some View {
        let p = Texts.signProfile[s]
        return Card {
            Text("Tính cách \(Astro.signs[s])").font(.headline)
            row("hand.thumbsup", "Điểm mạnh", p.0)
            row("exclamationmark.circle", "Cần chú ý", p.1)
            row("heart", "Tình yêu", p.2)
            row("briefcase", "Nghề hợp", p.3)
        }
    }

    func row(_ icon: String, _ label: String, _ text: String) -> some View {
        HStack(alignment: .top, spacing: 10) {
            Image(systemName: icon).foregroundStyle(Theme.gold).frame(width: 20)
            VStack(alignment: .leading, spacing: 1) {
                Text(label).font(.caption).foregroundStyle(.secondary)
                Text(text).font(.subheadline).fixedSize(horizontal: false, vertical: true)
            }
        }
    }

    var numerologyCard: some View {
        let cards = Numerology.cards(profile, date: date)
        let c = Lunar.vnCalendar.dateComponents([.year, .month, .day], from: date)
        let py = Numerology.personalYear(profile, year: c.year!)
        let pm = Numerology.personalMonth(profile, year: c.year!, month: c.month!)
        let pd = Numerology.personalDay(profile, year: c.year!, month: c.month!, day: c.day!)
        return Card {
            HStack {
                Label("Thần số học", systemImage: "number").font(.headline)
                Spacer()
            }
            HStack(spacing: 8) {
                chip("Ngày cá nhân", "\(pd)")
                chip("Tháng cá nhân", "\(pm)")
                chip("Năm cá nhân", "\(py)")
            }
            Text(scope == .day ? (Texts.personalDay[pd] ?? "") : scope == .month ? (Texts.personalMonth[pm] ?? "") : (Texts.personalYear[py] ?? ""))
                .font(.subheadline).fixedSize(horizontal: false, vertical: true)
            VStack(alignment: .leading, spacing: 4) {
                Text("Chu kỳ 9 năm").font(.caption).foregroundStyle(.secondary)
                HStack(spacing: 4) {
                    ForEach(1...9, id: \.self) { n in
                        Text("\(n)").font(.caption.weight(n == py ? .bold : .regular))
                            .frame(maxWidth: .infinity, minHeight: 26)
                            .background(n == py ? Theme.accent : Color(.tertiarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 6))
                            .foregroundStyle(n == py ? .white : .secondary)
                    }
                }
            }
            Divider()
            ForEach(cards.filter { $0.id != "py" }) { n in
                HStack(alignment: .top, spacing: 12) {
                    Text("\(n.value)").font(.title3.bold()).foregroundStyle(Theme.accent).frame(width: 36)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(n.title).font(.caption.weight(.semibold)).foregroundStyle(.secondary)
                        Text(n.text).font(.subheadline).fixedSize(horizontal: false, vertical: true)
                    }
                }
            }
            if profile.fullName.trimmingCharacters(in: .whitespaces).isEmpty {
                Button { editProfile() } label: {
                    Label("Nhập họ tên đầy đủ để xem số sứ mệnh, linh hồn, nhân cách", systemImage: "person.text.rectangle")
                        .font(.subheadline)
                }
            }
        }
    }
}
