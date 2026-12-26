import Foundation
import EventKit
import SwiftUI
import UserNotifications

struct CalEvent: Identifiable, Hashable {
    let id: String
    let title: String
    let start: Date
    let end: Date
    let allDay: Bool
    let calendar: String
    let color: Color
    let location: String?
    var isWork: Bool = false
}

@MainActor
final class CalendarService: ObservableObject {
    let store = EKEventStore()
    @Published var status: EKAuthorizationStatus = EKEventStore.authorizationStatus(for: .event)
    @Published var calendars: [EKCalendar] = []
    @Published var version = 0
    var workIds: Set<String> = []
    var personalIds: Set<String> = []

    func applyRules(_ st: Settings) {
        workIds = Set(st.workCalendars); personalIds = Set(st.personalCalendars)
        version += 1
    }

    func isWork(_ c: EKCalendar) -> Bool {
        if workIds.contains(c.calendarIdentifier) { return true }
        if personalIds.contains(c.calendarIdentifier) { return false }
        return c.source.sourceType == .exchange
    }
    let demo = ProcessInfo.processInfo.environment["LICH_DEMO"] == "1"

    init() {
        NotificationCenter.default.addObserver(forName: .EKEventStoreChanged, object: store, queue: .main) { [weak self] _ in
            Task { @MainActor in self?.reload() }
        }
        reload()
    }

    var granted: Bool { demo || status == .fullAccess || status == .authorized }

    func request() async {
        _ = try? await store.requestFullAccessToEvents()
        status = EKEventStore.authorizationStatus(for: .event)
        reload()
    }

    func reload() {
        status = EKEventStore.authorizationStatus(for: .event)
        if granted && !demo {
            store.refreshSourcesIfNecessary()
            calendars = store.calendars(for: .event).sorted { ($0.source.title, $0.title) < ($1.source.title, $1.title) }
        }
        version += 1
    }

    /// Nhóm lịch theo tài khoản (Google, Exchange, iCloud...)
    var groups: [(String, [EKCalendar])] {
        Dictionary(grouping: calendars) { $0.source.title }.map { ($0.key, $0.value) }.sorted { $0.0 < $1.0 }
    }

    func events(from start: Date, to end: Date, hidden: [String]) -> [CalEvent] {
        if demo { return DemoEvents.events(from: start, to: end) }
        guard granted else { return [] }
        let cals = calendars.filter { !hidden.contains($0.calendarIdentifier) }
        guard !cals.isEmpty else { return [] }
        let pred = store.predicateForEvents(withStart: start, end: end, calendars: cals)
        return store.events(matching: pred).map {
            CalEvent(id: ($0.eventIdentifier ?? UUID().uuidString) + "\($0.startDate.timeIntervalSince1970)",
                     title: $0.title ?? "(Không tên)", start: $0.startDate, end: $0.endDate, allDay: $0.isAllDay,
                     calendar: $0.calendar.title, color: Color(cgColor: $0.calendar.cgColor), location: $0.location,
                     isWork: isWork($0.calendar))
        }.sorted { ($0.allDay ? 0 : 1, $0.start) < ($1.allDay ? 0 : 1, $1.start) }
    }

    func events(on day: Date, hidden: [String]) -> [CalEvent] {
        let s = Lunar.vnCalendar.startOfDay(for: day)
        return events(from: s, to: Lunar.vnCalendar.date(byAdding: .day, value: 1, to: s)!, hidden: hidden)
    }

    /// Ghi các lần tới của một ngày âm vào lịch mặc định (bỏ qua ngày đã có sự kiện trùng tên).
    func addToCalendar(_ a: Anniversary, years: Int = 5) -> Int {
        guard granted, !demo, let calendar = store.defaultCalendarForNewEvents else { return 0 }
        let c = Lunar.vnCalendar
        var from = Date()
        var added = 0
        for _ in 0..<years {
            guard let day = a.next(from: from) else { break }
            from = c.date(byAdding: .day, value: 1, to: day)!
            let pred = store.predicateForEvents(withStart: day, end: from, calendars: [calendar])
            if store.events(matching: pred).contains(where: { $0.title == a.title }) { continue }
            let e = EKEvent(eventStore: store)
            e.title = a.title
            e.isAllDay = true
            e.startDate = day
            e.endDate = day
            e.notes = "\(a.lunarText)\(a.note.isEmpty ? "" : "\n" + a.note)\nTạo từ Lịch Gọn"
            e.calendar = calendar
            e.addAlarm(EKAlarm(relativeOffset: -16 * 3600))
            if (try? store.save(e, span: .thisEvent, commit: false)) != nil { added += 1 }
        }
        try? store.commit()
        return added
    }

    var defaultCalendarName: String { store.defaultCalendarForNewEvents?.title ?? "lịch mặc định" }

    /// Các ngày (startOfDay) có sự kiện trong khoảng.
    func busyDays(from start: Date, to end: Date, hidden: [String]) -> Set<Date> {
        var set = Set<Date>()
        let cal = Lunar.vnCalendar
        for e in events(from: start, to: end, hidden: hidden) {
            var d = cal.startOfDay(for: max(e.start, start))
            let last = e.allDay ? e.end.addingTimeInterval(-1) : e.end
            while d <= last && d < end {
                set.insert(d)
                d = cal.date(byAdding: .day, value: 1, to: d)!
            }
        }
        return set
    }
}

enum DemoEvents {
    static func events(from start: Date, to end: Date) -> [CalEvent] {
        let cal = Lunar.vnCalendar
        var r: [CalEvent] = []
        var d = cal.startOfDay(for: start)
        // (thứ 0=T2…6=CN, giờ, phút kéo dài, tên, lịch, màu)
        let items: [(Int, Int, Int, String, String, Color)] = [
            (0, 9, 60, "Họp giao ban tuần", "Outlook cơ quan", .blue),
            (0, 14, 90, "Review dự án dữ liệu", "Outlook cơ quan", .blue),
            (1, 19, 120, "Ăn tối cùng gia đình", "Google", .green),
            (2, 8, 30, "Đưa con đi học", "Google", .green),
            (3, 10, 60, "Gặp đối tác", "Outlook cơ quan", .blue),
            (4, 15, 60, "Tổng kết tuần", "Outlook cơ quan", .blue),
            (5, 7, 60, "Chạy bộ hồ Tây", "Google", .orange),
            (5, 10, 120, "Đi chợ Tết cùng mẹ", "Google", .green),
            (5, 18, 120, "Sinh nhật bạn Lan", "iCloud", .purple),
            (6, 9, 90, "Về quê thăm ông bà", "Google", .green)
        ]
        while d < end {
            let wd = (cal.component(.weekday, from: d) + 5) % 7 // 0 = Thứ 2
            for it in items where it.0 == wd {
                let s = cal.date(bySettingHour: it.1, minute: 0, second: 0, of: d)!
                r.append(CalEvent(id: "\(it.3)\(s)", title: it.3, start: s, end: s.addingTimeInterval(Double(it.2) * 60),
                                  allDay: false, calendar: it.4, color: it.5, location: nil, isWork: it.4.contains("Outlook")))
            }
            d = cal.date(byAdding: .day, value: 1, to: d)!
        }
        return r
    }
}

enum Reminders {
    static func requestPermission() async -> Bool {
        (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge])) ?? false
    }

    /// Xếp lại toàn bộ thông báo cục bộ (tối đa 60 cái gần nhất).
    static func reschedule(_ data: AppData, events: ((Date) -> [CalEvent])? = nil) {
        let center = UNUserNotificationCenter.current()
        center.removeAllPendingNotificationRequests()
        let cal = Lunar.vnCalendar
        let now = Date()
        var items: [(Date, String, String)] = []
        let st = data.settings
        for a in data.anniversaries where a.enabled {
            var from = now
            for _ in 0..<2 {
                guard let day = a.next(from: from) else { break }
                for off in st.remindOffsets {
                    guard let d0 = cal.date(byAdding: .day, value: -off, to: day),
                          let fire = cal.date(bySettingHour: st.remindHour, minute: 0, second: 0, of: d0), fire > now else { continue }
                    let when = off == 0 ? "Hôm nay" : off == 1 ? "Ngày mai" : "Còn \(off) ngày nữa là"
                    var body = "\(a.title) (\(a.lunarText), \(Insights.dm(day)))"
                    if let t = a.countText(at: day) { body += ", " + t.lowercasedFirst }
                    items.append((fire, off == 0 ? a.title : "\(when) \(a.title.lowercasedFirst)", body + "."))
                }
                from = cal.date(byAdding: .day, value: 1, to: day)!
            }
        }
        // mùng 1, rằm và ngày lễ âm lịch: nhắc tối hôm trước; tiết khí: sáng hôm đó
        do {
            let start = cal.startOfDay(for: now)
            for i in 0..<120 {
                let day = cal.date(byAdding: .day, value: i + 1, to: start)!
                let dn = Lunar.jd(day)
                let l = Lunar.lunar(dayNumber: dn)
                guard let eve = cal.date(bySettingHour: 19, minute: 0, second: 0, of: cal.date(byAdding: .day, value: -1, to: day)!) else { continue }
                var names: [String] = []
                for h in HolidayCatalog.lunar where st.holidayOn(h) && h.matches(l, dn: dn) { names.append(h.name) }
                if !l.leap && l.day == 1 && st.remindMung1 && !names.contains(where: { $0.contains("Nguyên Đán") }) {
                    names.append("mùng 1 \(l.monthName.lowercased())")
                }
                if !l.leap && l.day == 15 && st.remindRam && names.isEmpty { names.append("rằm \(l.monthName.lowercased())") }
                if !names.isEmpty && eve > now {
                    items.append((eve, "Ngày mai: \(names.joined(separator: ", "))",
                                  "\(Fmt.weekday(day)), \(Insights.dm(day)) dương lịch, \(l.day)/\(l.month) âm lịch."))
                }
                for h in HolidayCatalog.terms where st.holidayOn(h) && h.matches(l, dn: dn) {
                    if let fire = cal.date(bySettingHour: st.remindHour, minute: 0, second: 0, of: day), fire > now {
                        items.append((fire, "Hôm nay vào \(h.name.lowercasedFirst)", h.note.isEmpty ? "\(Insights.dm(day)), \(l.day)/\(l.month) âm lịch." : h.note + "."))
                    }
                }
            }
        }
        if st.morningSummary, let events {
            var d = cal.startOfDay(for: now)
            for _ in 0..<7 {
                if let fire = cal.date(bySettingHour: 7, minute: 0, second: 0, of: d), fire > now {
                    let evs = events(d).filter { !$0.allDay }
                    let anns = data.anniversaries.filter { a in a.enabled && a.next(from: d).map { cal.isDate($0, inSameDayAs: d) } == true }
                    let l = Lunar.lunar(d)
                    var parts: [String] = []
                    if !evs.isEmpty {
                        let first = evs[0]
                        parts.append("\(evs.count) lịch, đầu tiên \(Fmt.time(first.start)) \(first.title)")
                    } else { parts.append("Không có lịch hẹn") }
                    for a in anns { parts.append(a.title) }
                    items.append((fire, "\(Fmt.weekday(d)), \(Insights.dm(d)) · âm \(l.day)/\(l.month)", parts.joined(separator: " · ") + "."))
                }
                d = cal.date(byAdding: .day, value: 1, to: d)!
            }
        }
        items.sort { $0.0 < $1.0 }
        for (i, it) in items.prefix(60).enumerated() {
            let c = UNMutableNotificationContent()
            c.title = it.1
            c.body = it.2
            c.sound = .default
            let comps = cal.dateComponents([.year, .month, .day, .hour, .minute], from: it.0)
            let req = UNNotificationRequest(identifier: "lich-\(i)", content: c,
                                            trigger: UNCalendarNotificationTrigger(dateMatching: comps, repeats: false))
            center.add(req)
        }
    }
}

