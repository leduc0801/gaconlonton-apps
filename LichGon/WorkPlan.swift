import Foundation

enum EventFilter: Int, CaseIterable, Identifiable {
    case all, work, personal
    var id: Int { rawValue }
    var label: String { ["Tất cả", "Công việc", "Cá nhân"][rawValue] }
    func keep(_ e: CalEvent) -> Bool { self == .all || (self == .work) == e.isWork }
}

/// Tóm tắt ngày làm việc: số lịch, giờ bận, khoảng trống trong giờ làm.
struct WorkSummary {
    let meetings: Int
    let busyMinutes: Int
    let free: [(Date, Date)]
    let isWorkday: Bool

    static func make(events: [CalEvent], day: Date, st: Settings) -> WorkSummary {
        let cal = Lunar.vnCalendar
        let wd = cal.component(.weekday, from: day)
        let isWorkday = st.workDays.contains(wd)
        guard let ws = cal.date(bySettingHour: st.workStart, minute: 0, second: 0, of: day),
              let we = cal.date(bySettingHour: max(st.workEnd, st.workStart + 1), minute: 0, second: 0, of: day) else {
            return WorkSummary(meetings: 0, busyMinutes: 0, free: [], isWorkday: isWorkday)
        }
        let timed = events.filter { !$0.allDay && $0.end > ws && $0.start < we }
            .map { (max($0.start, ws), min($0.end, we)) }.sorted { $0.0 < $1.0 }
        var merged: [(Date, Date)] = []
        for iv in timed {
            if let last = merged.last, iv.0 <= last.1 { merged[merged.count - 1].1 = max(last.1, iv.1) } else { merged.append(iv) }
        }
        let busy = merged.reduce(0) { $0 + Int($1.1.timeIntervalSince($1.0) / 60) }
        var free: [(Date, Date)] = []
        var cur = ws
        for iv in merged {
            if iv.0.timeIntervalSince(cur) >= 30 * 60 { free.append((cur, iv.0)) }
            cur = max(cur, iv.1)
        }
        if we.timeIntervalSince(cur) >= 30 * 60 { free.append((cur, we)) }
        return WorkSummary(meetings: timed.count, busyMinutes: busy, free: free, isWorkday: isWorkday)
    }

    var busyText: String {
        let h = busyMinutes / 60, m = busyMinutes % 60
        return h == 0 ? "\(m) phút" : m == 0 ? "\(h) giờ" : "\(h) giờ \(m) phút"
    }
    var freeText: String {
        free.prefix(3).map { "\(Fmt.time($0.0))–\(Fmt.time($0.1))" }.joined(separator: ", ")
    }
}
