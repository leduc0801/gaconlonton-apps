import SwiftUI

@main
struct LichApp: App {
    @StateObject private var store = Store()
    @StateObject private var cal = CalendarService()
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            Group {
                if store.data.settings.onboarded {
                    ContentView()
                } else {
                    OnboardingView()
                }
            }
            .environmentObject(store)
            .environmentObject(cal)
            .tint(Theme.accent)
            .onChange(of: phase) { _, p in
                if p == .active { cal.reload(); if !store.demo { Reminders.reschedule(store.data) } }
            }
            .task { if !store.demo && store.data.settings.onboarded { Reminders.reschedule(store.data) } }
            .onChange(of: store.data.anniversaries) { _, _ in if !store.demo { Reminders.reschedule(store.data) } }
            .onChange(of: store.data.settings) { _, _ in if !store.demo { Reminders.reschedule(store.data) } }
        }
    }
}

enum Theme {
    static let accent = Color(red: 0.75, green: 0.18, blue: 0.16)
    static let gold = Color(red: 0.85, green: 0.60, blue: 0.10)
    static let good = Color(red: 0.13, green: 0.55, blue: 0.33)
    static let careful = Color(red: 0.85, green: 0.45, blue: 0.10)
    static func tone(_ t: Tone) -> Color { t == .good ? good : t == .careful ? careful : .secondary }
}

struct ContentView: View {
    @State private var tab: Int = Int(ProcessInfo.processInfo.environment["LICH_TAB"] ?? "0") ?? 0
    var body: some View {
        TabView(selection: $tab) {
            TodayView(goInsights: { tab = 2 }, goAnniv: { tab = 3 })
                .tabItem { Label("Hôm nay", systemImage: "sun.max") }.tag(0)
            MonthView()
                .tabItem { Label("Lịch", systemImage: "calendar") }.tag(1)
            InsightsView()
                .tabItem { Label("Lưu ý", systemImage: "sparkles") }.tag(2)
            AnniversaryListView()
                .tabItem { Label("Ngày giỗ", systemImage: "flame") }.tag(3)
            SettingsView()
                .tabItem { Label("Cài đặt", systemImage: "gearshape") }.tag(4)
        }
    }
}

// MARK: - Thành phần dùng chung

struct Card<Content: View>: View {
    @ViewBuilder var content: Content
    var body: some View {
        VStack(alignment: .leading, spacing: 10) { content }
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }
}

struct ToneDot: View {
    let tone: Tone
    var body: some View {
        Circle().fill(Theme.tone(tone)).frame(width: 8, height: 8).padding(.top, 6)
    }
}

enum Fmt {
    static func weekday(_ d: Date) -> String {
        let w = Lunar.vnCalendar.component(.weekday, from: d)
        return w == 1 ? "Chủ nhật" : "Thứ \(["", "", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy"][w])"
    }
    static func full(_ d: Date) -> String {
        let c = Lunar.vnCalendar.dateComponents([.day, .month, .year], from: d)
        return "\(weekday(d)), \(c.day!)/\(c.month!)/\(c.year!)"
    }
    static func time(_ d: Date) -> String {
        let c = Lunar.vnCalendar.dateComponents([.hour, .minute], from: d)
        return String(format: "%02d:%02d", c.hour!, c.minute!)
    }
    static func daysUntil(_ d: Date) -> Int {
        let cal = Lunar.vnCalendar
        return cal.dateComponents([.day], from: cal.startOfDay(for: Date()), to: cal.startOfDay(for: d)).day ?? 0
    }
    static func countdown(_ d: Date) -> String {
        let n = daysUntil(d)
        return n == 0 ? "Hôm nay" : n == 1 ? "Ngày mai" : "Còn \(n) ngày"
    }
}

/// Thông tin âm lịch của một ngày.
struct LunarInfoCard: View {
    let date: Date
    var compact = false
    var body: some View {
        let dn = Lunar.jd(date)
        let l = Lunar.lunar(dayNumber: dn)
        let cc = Lunar.dayCanChi(dn)
        let hd = Lunar.hoangDao(lunarMonth: l.month, dayChi: cc.chi)
        let mcc = Lunar.monthCanChi(month: l.month, year: l.year)
        let day = Lunar.vnCalendar.component(.day, from: date)
        let t = Lunar.trucIndex(dn)
        let trucParts = Texts.trucTot[t].split(separator: ":", maxSplits: 1).last.map { String($0).trimmingCharacters(in: .whitespaces) } ?? ""
        Card {
            if compact {
                VStack(alignment: .leading, spacing: 2) {
                    Text(Fmt.full(date)).font(.headline)
                    Text("Âm lịch: \(l.day) \(l.monthName.lowercased()) năm \(l.yearName)").font(.subheadline).foregroundStyle(.secondary)
                }
            } else {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(Fmt.weekday(date)).font(.headline).foregroundStyle(.secondary)
                    Text("\(day)").font(.system(size: 64, weight: .bold, design: .rounded)).foregroundStyle(Theme.accent)
                    Text(monthYear(date)).font(.subheadline).foregroundStyle(.secondary)
                }
                Spacer()
                VStack(alignment: .trailing, spacing: 2) {
                    Text("Âm lịch").font(.caption).foregroundStyle(.secondary)
                    Text("\(l.day)").font(.system(size: 44, weight: .semibold, design: .rounded))
                    Text(l.monthName).font(.subheadline.weight(.medium))
                    Text("Năm \(l.yearName)").font(.subheadline).foregroundStyle(.secondary)
                }
            }
            }
            Divider()
            Grid(alignment: .leading, horizontalSpacing: 12, verticalSpacing: 6) {
                GridRow {
                    Text("Ngày").foregroundStyle(.secondary)
                    Text("\(Lunar.name(cc)) · tháng \(Lunar.name(mcc))")
                }
                GridRow {
                    Text("Loại").foregroundStyle(.secondary)
                    HStack(spacing: 6) {
                        Text(hd.good ? "Hoàng đạo" : "Hắc đạo")
                            .padding(.horizontal, 8).padding(.vertical, 2)
                            .background((hd.good ? Theme.good : Color.gray).opacity(0.15), in: Capsule())
                            .foregroundStyle(hd.good ? Theme.good : .secondary)
                        Text("\(hd.name) · Trực \(Lunar.truc[t])").foregroundStyle(.secondary)
                    }
                }
                GridRow(alignment: .top) {
                    Text("Việc").foregroundStyle(.secondary)
                    Text(trucParts.prefix(1).uppercased() + trucParts.dropFirst()).fixedSize(horizontal: false, vertical: true)
                }
                GridRow {
                    Text("Tiết").foregroundStyle(.secondary)
                    Text(Lunar.tietKhi[Lunar.tietKhiIndex(dn)])
                }
                if !compact && Lunar.vnCalendar.isDateInToday(date) {
                    let h = Lunar.hourChi(Lunar.vnCalendar.component(.hour, from: Date()))
                    let goodNow = Lunar.gioHoangDao(dayChi: cc.chi).contains(h)
                    GridRow {
                        Text("Bây giờ").foregroundStyle(.secondary)
                        Text("Giờ \(Lunar.chi[h]) (\(Lunar.gioRange(h))) · \(goodNow ? "hoàng đạo" : "hắc đạo")")
                            .foregroundStyle(goodNow ? Theme.good : .primary)
                    }
                }
                GridRow(alignment: .top) {
                    Text("Giờ tốt").foregroundStyle(.secondary)
                    Text(Lunar.gioHoangDao(dayChi: cc.chi).map { "\(Lunar.chi[$0]) \(Lunar.gioRange($0))" }.joined(separator: ", "))
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
            .font(.subheadline)
            let hol = Lunar.holidays(date)
            if !hol.isEmpty {
                Label(hol.joined(separator: " · "), systemImage: "flag.fill").font(.subheadline.weight(.medium)).foregroundStyle(Theme.accent)
            }
        }
    }
    func monthYear(_ d: Date) -> String {
        let c = Lunar.vnCalendar.dateComponents([.month, .year], from: d)
        return "Tháng \(c.month!), \(c.year!)"
    }
}

struct ScoreBadge: View {
    let score: DayScore
    var noun = "Ngày"
    var body: some View {
        HStack(spacing: 8) {
            HStack(spacing: 2) {
                ForEach(0..<5, id: \.self) { i in
                    Image(systemName: i < score.stars ? "star.fill" : "star").font(.caption)
                }
            }
            .foregroundStyle(Theme.gold)
            Text(score.label(noun)).font(.subheadline.weight(.semibold)).foregroundStyle(Theme.tone(score.tone))
            Spacer(minLength: 0)
            Text("\(score.good) thuận · \(score.careful) lưu ý").font(.caption).foregroundStyle(.secondary)
        }
    }
}

struct EventRow: View {
    let e: CalEvent
    var body: some View {
        HStack(alignment: .top, spacing: 10) {
            RoundedRectangle(cornerRadius: 2).fill(e.color).frame(width: 4, height: 36)
            VStack(alignment: .leading, spacing: 2) {
                Text(e.title).font(.subheadline.weight(.medium)).lineLimit(2)
                Text(e.allDay ? "Cả ngày · \(e.calendar)" : "\(Fmt.time(e.start))–\(Fmt.time(e.end)) · \(e.calendar)")
                    .font(.caption).foregroundStyle(.secondary)
            }
            Spacer(minLength: 0)
        }
    }
}
