import SwiftUI
import EventKit
import EventKitUI

struct TodayView: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var cal: CalendarService
    var goInsights: () -> Void
    var goAnniv: () -> Void
    @State private var addEvent = false
    @State private var editProfile = false
    @State private var now = Date()
    @State private var filter: EventFilter = .all

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 14) {
                    LunarInfoCard(date: now)
                    eventsCard
                    weekCard
                    upcomingCard
                    insightsCard
                }
                .padding(.horizontal)
                .padding(.bottom, 24)
            }
            .background(Color.hBg.ignoresSafeArea())
            .navigationTitle("Hôm nay")
            .sheet(isPresented: $addEvent) { EventEditor(store: cal.store, start: nil).ignoresSafeArea() }
            .sheet(isPresented: $editProfile) { ProfileForm() }
            .onAppear { now = Date() }
        }
    }

    var eventsCard: some View {
        Card {
            HStack {
                Label("Lịch hôm nay", systemImage: "calendar").font(.headline)
                Spacer()
                if cal.granted && !cal.demo {
                    Button { addEvent = true } label: { Image(systemName: "plus.circle.fill").font(.title3) }
                }
            }
            if !cal.granted {
                Text("Cho phép đọc lịch để xem chung lịch làm việc (Outlook) và lịch cá nhân (Google, iCloud) đã thêm trên iPhone. Lịch chỉ được đọc trên máy.")
                    .font(.subheadline).foregroundStyle(Color.hSoft)
                Button("Cho phép truy cập lịch") { Task { await cal.request() } }.buttonStyle(HButtonStyle())
            } else {
                let _ = cal.version
                let all = cal.events(on: now, hidden: store.data.settings.hiddenCalendars)
                Picker("Lọc", selection: $filter) {
                    ForEach(EventFilter.allCases) { Text($0.label).tag($0) }
                }
                .pickerStyle(.segmented)
                let work = all.filter { $0.isWork }
                let sum = WorkSummary.make(events: work.isEmpty ? all : work, day: now, st: store.data.settings)
                if sum.isWorkday && filter != .personal {
                    HStack(spacing: 6) {
                        HPill(text: "\(work.count) lịch làm việc", tone: .grn)
                        HPill(text: "Bận \(sum.busyText)", tone: sum.busyMinutes >= 300 ? .amb : .gray)
                        Spacer(minLength: 0)
                    }
                    if !sum.free.isEmpty {
                        Text("Giờ trống trong giờ làm: \(sum.freeText)").font(.caption).foregroundStyle(Color.hSoft)
                    }
                }
                if let next = all.first(where: { !$0.allDay && $0.start > Date() && filter.keep($0) }) {
                    let mins = Int(next.start.timeIntervalSince(Date()) / 60)
                    Label("Tiếp theo: \(next.title) lúc \(Fmt.time(next.start))\(mins < 180 ? " (còn \(mins) phút)" : "")", systemImage: "clock")
                        .font(.subheadline.weight(.medium)).foregroundStyle(Color.hEmeraldDeep)
                }
                let evs = all.filter { filter.keep($0) }
                if evs.isEmpty {
                    Text(filter == .all ? "Hôm nay chưa có sự kiện nào." : "Không có lịch \(filter.label.lowercased()) hôm nay.")
                        .font(.subheadline).foregroundStyle(Color.hSoft)
                } else {
                    ForEach(evs) { EventRow(e: $0) }
                }
            }
        }
    }

    var weekCard: some View {
        let c = Lunar.vnCalendar
        let start = c.date(byAdding: .day, value: 1, to: c.startOfDay(for: now))!
        let end = c.date(byAdding: .day, value: 7, to: start)!
        let _ = cal.version
        let evs = cal.granted ? cal.events(from: start, to: end, hidden: store.data.settings.hiddenCalendars).filter { filter.keep($0) } : []
        let days = (0..<7).map { c.date(byAdding: .day, value: $0, to: start)! }
        return Card {
            Label("7 ngày tới", systemImage: "calendar.day.timeline.left").font(.headline)
            if !cal.granted {
                Text("Cho phép truy cập lịch để xem lịch tuần.").font(.subheadline).foregroundStyle(Color.hSoft)
            } else {
                ForEach(days, id: \.self) { d in
                    let list = evs.filter { c.isDate($0.start, inSameDayAs: d) || ($0.allDay && $0.start <= d && $0.end > d) }
                    let anns = store.anniversaries(on: d)
                    let hol = Lunar.holidays(d)
                    if !list.isEmpty || !anns.isEmpty || !hol.isEmpty {
                        VStack(alignment: .leading, spacing: 4) {
                            HStack {
                                Text(Fmt.full(d)).font(.subheadline.weight(.semibold))
                                Spacer()
                                let l = Lunar.lunar(d)
                                Text("\(l.day)/\(l.month) âm").font(.caption).foregroundStyle(Color.hSoft)
                            }
                            ForEach(anns) { a in Label(a.title, systemImage: a.kind.icon).font(.caption.weight(.medium)).foregroundStyle(Theme.gold) }
                            ForEach(hol, id: \.self) { h in Label(h, systemImage: "flag.fill").font(.caption.weight(.medium)).foregroundStyle(Theme.gold) }
                            ForEach(list.prefix(4)) { e in
                                HStack(spacing: 6) {
                                    Circle().fill(e.color).frame(width: 7, height: 7)
                                    Text(e.allDay ? "Cả ngày" : Fmt.time(e.start)).font(.caption.monospacedDigit()).foregroundStyle(Color.hSoft).frame(width: 52, alignment: .leading)
                                    Text(e.title).font(.caption).lineLimit(1)
                                    Spacer(minLength: 0)
                                    if e.isWork { HPill(text: "Công việc", tone: .gray) }
                                }
                            }
                            if list.count > 4 { Text("và \(list.count - 4) lịch khác").font(.caption2).foregroundStyle(Color.hFaint) }
                        }
                        .padding(.vertical, 2)
                    }
                }
                if evs.isEmpty { Text("Tuần tới chưa có lịch.").font(.subheadline).foregroundStyle(Color.hSoft) }
            }
        }
    }

    var upcomingCard: some View {
        let st = store.data.settings
        var items: [(Date, String, String, String)] = store.upcoming(within: 60).map { ($0.date, $0.ann.title, $0.ann.lunarText, $0.ann.kind.icon) }
        for (d, h) in HolidayCatalog.occurrences(from: now, days: 60) where h.type != 2 || st.holidayOn(h) {
            items.append((d, h.name, h.dateText, h.type == 2 ? "leaf" : "flag"))
        }
        items.sort { $0.0 < $1.0 }
        let up = Array(items.prefix(4))
        return Card {
            HStack {
                Label("Ngày nhớ và lễ sắp tới", systemImage: "heart.text.square").font(.headline)
                Spacer()
                Button("Xem", action: goAnniv).font(.subheadline)
            }
            if up.isEmpty {
                Text("Không có ngày nào trong 60 ngày tới.").font(.subheadline).foregroundStyle(Color.hSoft)
            }
            ForEach(Array(up.enumerated()), id: \.offset) { _, it in
                HStack {
                    Image(systemName: it.3).foregroundStyle(Theme.gold).frame(width: 22)
                    VStack(alignment: .leading, spacing: 1) {
                        Text(it.1).font(.subheadline.weight(.medium))
                        Text("\(it.2) · \(Fmt.full(it.0))").font(.caption).foregroundStyle(Color.hSoft)
                    }
                    Spacer()
                    Text(Fmt.countdown(it.0)).font(.caption.weight(.semibold)).foregroundStyle(Fmt.daysUntil(it.0) <= 7 ? Theme.gold : Color.hSoft)
                }
            }
            if store.data.anniversaries.isEmpty {
                Button("Thêm ngày giỗ, lễ riêng của gia đình", action: goAnniv).buttonStyle(HButtonStyle(kind: .ghost))
            }
        }
    }

    var insightsCard: some View {
        Card {
            HStack {
                Label("Lưu ý hôm nay", systemImage: "sparkles").font(.headline)
                Spacer()
                if store.profile != nil { Button("Chi tiết", action: goInsights).font(.subheadline) }
            }
            if let p = store.profile {
                let secs = Insights.build(profile: p, date: now, scope: .day, systems: store.data.settings.systems)
                ScoreBadge(score: Insights.score(secs))
                ForEach(secs) { s in
                    HStack(alignment: .top, spacing: 10) {
                        Image(systemName: s.system.icon).foregroundStyle(Theme.gold).frame(width: 22)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(s.system.title).font(.caption).foregroundStyle(.secondary)
                            Text(s.summary).font(.subheadline)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                    }
                }
                Text("Mang tính tham khảo.").font(.caption2).foregroundStyle(.tertiary)
            } else {
                Text("Nhập ngày sinh để xem lưu ý theo tử vi, bát tự, cung hoàng đạo, thần số học và chiêm tinh. Thông tin chỉ lưu trên máy.")
                    .font(.subheadline).foregroundStyle(.secondary)
                Button("Nhập hồ sơ") { editProfile = true }.buttonStyle(.bordered)
            }
        }
    }
}

/// Màn thêm sự kiện của hệ thống (chọn lịch Google/Outlook/iCloud ngay trong đó).
struct EventEditor: UIViewControllerRepresentable {
    let store: EKEventStore
    let start: Date?
    @Environment(\.dismiss) var dismiss

    func makeUIViewController(context: Context) -> EKEventEditViewController {
        let vc = EKEventEditViewController()
        vc.eventStore = store
        let e = EKEvent(eventStore: store)
        let base = start ?? Date()
        let cal = Lunar.vnCalendar
        let hour = cal.component(.hour, from: Date()) + 1
        e.startDate = cal.date(bySettingHour: min(hour, 22), minute: 0, second: 0, of: base) ?? base
        e.endDate = e.startDate.addingTimeInterval(3600)
        e.calendar = store.defaultCalendarForNewEvents
        vc.event = e
        vc.editViewDelegate = context.coordinator
        return vc
    }
    func updateUIViewController(_ vc: EKEventEditViewController, context: Context) {}
    func makeCoordinator() -> Coordinator { Coordinator(self) }
    final class Coordinator: NSObject, EKEventEditViewDelegate {
        let parent: EventEditor
        init(_ p: EventEditor) { parent = p }
        func eventEditViewController(_ controller: EKEventEditViewController, didCompleteWith action: EKEventEditViewAction) {
            parent.dismiss()
        }
    }
}
