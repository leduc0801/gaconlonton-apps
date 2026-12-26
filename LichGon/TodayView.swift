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

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 14) {
                    LunarInfoCard(date: now)
                    eventsCard
                    upcomingCard
                    insightsCard
                }
                .padding(.horizontal)
                .padding(.bottom, 24)
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Hôm nay")
            .toolbar {
                if cal.granted && !cal.demo {
                    Button { addEvent = true } label: { Image(systemName: "plus") }
                }
            }
            .sheet(isPresented: $addEvent) { EventEditor(store: cal.store, start: nil).ignoresSafeArea() }
            .sheet(isPresented: $editProfile) { ProfileForm() }
            .onAppear { now = Date() }
        }
    }

    var eventsCard: some View {
        Card {
            Label("Lịch hôm nay", systemImage: "calendar").font(.headline)
            if !cal.granted {
                Text("Cho phép đọc lịch để xem chung lịch Google, Outlook, iCloud đã thêm trên iPhone.")
                    .font(.subheadline).foregroundStyle(.secondary)
                Button("Cho phép truy cập lịch") { Task { await cal.request() } }.buttonStyle(.borderedProminent)
            } else {
                let evs = cal.events(on: now, hidden: store.data.settings.hiddenCalendars)
                let _ = cal.version
                if evs.isEmpty {
                    Text("Hôm nay chưa có sự kiện nào.").font(.subheadline).foregroundStyle(.secondary)
                } else {
                    ForEach(evs) { EventRow(e: $0) }
                }
            }
        }
    }

    var upcomingCard: some View {
        let up = Array(store.upcoming(within: 60).prefix(3))
        return Card {
            HStack {
                Label("Ngày giỗ, ngày âm sắp tới", systemImage: "flame").font(.headline)
                Spacer()
                Button("Xem", action: goAnniv).font(.subheadline)
            }
            if store.data.anniversaries.isEmpty {
                Text("Thêm ngày giỗ theo âm lịch, app tự đổi sang dương lịch mỗi năm và nhắc trước.")
                    .font(.subheadline).foregroundStyle(.secondary)
                Button("Thêm ngày giỗ", action: goAnniv).buttonStyle(.bordered)
            } else if up.isEmpty {
                Text("Không có ngày nào trong 60 ngày tới.").font(.subheadline).foregroundStyle(.secondary)
            } else {
                ForEach(up) { u in
                    let a = u.ann
                    let d = u.date
                    HStack {
                        Image(systemName: a.kind.icon).foregroundStyle(Theme.accent).frame(width: 22)
                        VStack(alignment: .leading, spacing: 1) {
                            Text(a.title).font(.subheadline.weight(.medium))
                            Text("\(a.lunarText) · \(Fmt.full(d))").font(.caption).foregroundStyle(.secondary)
                        }
                        Spacer()
                        Text(Fmt.countdown(d)).font(.caption.weight(.semibold)).foregroundStyle(Fmt.daysUntil(d) <= 7 ? Theme.accent : .secondary)
                    }
                }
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
