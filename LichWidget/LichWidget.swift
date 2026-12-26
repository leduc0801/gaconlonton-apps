import WidgetKit
import SwiftUI

struct DayEntry: TimelineEntry {
    let date: Date
}

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> DayEntry { DayEntry(date: Date()) }
    func getSnapshot(in context: Context, completion: @escaping (DayEntry) -> Void) { completion(DayEntry(date: Date())) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<DayEntry>) -> Void) {
        let cal = Lunar.vnCalendar
        let start = cal.startOfDay(for: Date())
        var entries = [DayEntry(date: Date())]
        for i in 1...7 { entries.append(DayEntry(date: cal.date(byAdding: .day, value: i, to: start)!)) }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}

private let red = Color(red: 0.75, green: 0.18, blue: 0.16)
private let gold = Color(red: 0.85, green: 0.60, blue: 0.10)

struct LichWidgetView: View {
    @Environment(\.widgetFamily) var family
    let entry: DayEntry

    var body: some View {
        let d = entry.date
        let dn = Lunar.jd(d)
        let l = Lunar.lunar(dayNumber: dn)
        let cc = Lunar.dayCanChi(dn)
        let hd = Lunar.hoangDao(lunarMonth: l.month, dayChi: cc.chi)
        let day = Lunar.vnCalendar.component(.day, from: d)
        let m = Lunar.vnCalendar.component(.month, from: d)
        switch family {
        case .accessoryInline:
            Text("\(l.day)/\(l.month) âm · \(Lunar.name(cc))")
        case .accessoryCircular:
            VStack(spacing: 0) {
                Text("Âm").font(.system(size: 10))
                Text("\(l.day)").font(.system(size: 22, weight: .bold, design: .rounded))
                Text("th.\(l.month)").font(.system(size: 9))
            }
            .widgetAccentable()
            .containerBackground(for: .widget) { AccessoryWidgetBackground() }
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                Text("\(day)/\(m) · Âm \(l.day)/\(l.month)").font(.headline).widgetAccentable()
                Text("\(Lunar.name(cc)) · \(hd.good ? "Hoàng đạo" : "Hắc đạo")").font(.caption)
                Text("Giờ tốt: " + Lunar.gioHoangDao(dayChi: cc.chi).prefix(3).map { Lunar.chi[$0] }.joined(separator: ", ")).font(.caption2)
            }
            .containerBackground(for: .widget) { Color.clear }
        case .systemMedium:
            HStack(spacing: 14) {
                small(d, day, l, cc, hd.good)
                VStack(alignment: .leading, spacing: 4) {
                    Text("Ngày \(Lunar.name(cc))").font(.subheadline.weight(.semibold))
                    Text("\(hd.good ? "Hoàng đạo" : "Hắc đạo") · \(hd.name)").font(.caption).foregroundStyle(hd.good ? .green : .secondary)
                    Text("Trực \(Lunar.truc[Lunar.trucIndex(dn)]) · \(Lunar.tietKhi[Lunar.tietKhiIndex(dn)])").font(.caption).foregroundStyle(.secondary)
                    Text("Giờ tốt: " + Lunar.gioHoangDao(dayChi: cc.chi).map { Lunar.chi[$0] }.joined(separator: ", "))
                        .font(.caption).lineLimit(2)
                    if let h = Lunar.holidays(d).first {
                        Text(h).font(.caption.weight(.semibold)).foregroundStyle(red)
                    }
                }
                Spacer(minLength: 0)
            }
            .containerBackground(for: .widget) { Color(.systemBackground) }
        default:
            small(d, day, l, cc, hd.good)
                .containerBackground(for: .widget) { Color(.systemBackground) }
        }
    }

    func small(_ d: Date, _ day: Int, _ l: LunarDate, _ cc: (can: Int, chi: Int), _ good: Bool) -> some View {
        VStack(spacing: 2) {
            Text(weekday(d)).font(.caption.weight(.semibold)).foregroundStyle(red)
            Text("\(day)").font(.system(size: 46, weight: .bold, design: .rounded)).foregroundStyle(red)
                .minimumScaleFactor(0.6)
            Text("\(l.day)/\(l.month)\(l.leap ? "N" : "") âm").font(.subheadline.weight(.semibold))
            Text(Lunar.name(cc)).font(.caption2).foregroundStyle(good ? gold : .secondary)
        }
        .frame(maxWidth: .infinity)
    }

    func weekday(_ d: Date) -> String {
        let w = Lunar.vnCalendar.component(.weekday, from: d)
        return w == 1 ? "Chủ nhật" : "Thứ \(["", "", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy"][w])"
    }
}

@main
struct LichWidgetBundle: WidgetBundle {
    var body: some Widget { LichWidget() }
}

struct LichWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LichGonWidget", provider: Provider()) { LichWidgetView(entry: $0) }
            .configurationDisplayName("Lịch âm hôm nay")
            .description("Ngày âm lịch, can chi, giờ hoàng đạo.")
            .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}
