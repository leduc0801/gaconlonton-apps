import SwiftUI

struct MonthView: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var cal: CalendarService
    @State private var anchor = Lunar.vnCalendar.startOfDay(for: Date())
    @State private var selected = Lunar.vnCalendar.startOfDay(for: Date())
    @State private var showConvert = ProcessInfo.processInfo.environment["LICH_SHEET"] == "convert"
    @State private var showGoodDays = ProcessInfo.processInfo.environment["LICH_SHEET"] == "goodDays"
    @State private var addEvent = false

    private var c: Calendar { Lunar.vnCalendar }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 14) {
                    Card { grid }
                    HStack(spacing: 10) {
                        Button { showGoodDays = true } label: { Label("Chọn ngày tốt", systemImage: "checkmark.seal").frame(maxWidth: .infinity) }
                        Button { showConvert = true } label: { Label("Đổi ngày", systemImage: "arrow.left.arrow.right").frame(maxWidth: .infinity) }
                    }
                    .buttonStyle(HButtonStyle(kind: .ghost))
                    dayDetail
                }
                .padding(.horizontal)
                .padding(.bottom, 24)
            }
            .background(Color.hBg.ignoresSafeArea())
            .navigationTitle("Lịch")
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Hôm nay") { anchor = c.startOfDay(for: Date()); selected = anchor }
                }
            }
            .sheet(isPresented: $showConvert) { ConverterView() }
            .sheet(isPresented: $showGoodDays) { GoodDaysView() }
            .sheet(isPresented: $addEvent) { EventEditor(store: cal.store, start: selected).ignoresSafeArea() }
        }
    }

    var monthStart: Date { c.date(from: c.dateComponents([.year, .month], from: anchor))! }

    var days: [Date?] {
        let first = monthStart
        let count = c.range(of: .day, in: .month, for: first)!.count
        let lead = (c.component(.weekday, from: first) + 5) % 7
        var r: [Date?] = Array(repeating: nil, count: lead)
        for i in 0..<count { r.append(c.date(byAdding: .day, value: i, to: first)) }
        while r.count % 7 != 0 { r.append(nil) }
        return r
    }

    var header: String {
        let comps = c.dateComponents([.month, .year], from: monthStart)
        return "Tháng \(comps.month!), \(comps.year!)"
    }

    var lunarHeader: String {
        let end = c.date(byAdding: DateComponents(month: 1, day: -1), to: monthStart)!
        let a = Lunar.lunar(monthStart), b = Lunar.lunar(end)
        let ma = a.monthName.replacingOccurrences(of: "Tháng ", with: "")
        let mb = b.monthName.replacingOccurrences(of: "Tháng ", with: "")
        return a.year == b.year ? "Âm lịch: tháng \(ma) – \(mb), năm \(b.yearName)"
            : "Âm lịch: tháng \(ma) \(a.yearName) – tháng \(mb) \(b.yearName)"
    }

    var grid: some View {
        let end = c.date(byAdding: .month, value: 1, to: monthStart)!
        let busy = cal.busyDays(from: monthStart, to: end, hidden: store.data.settings.hiddenCalendars)
        let _ = cal.version
        return VStack(spacing: 8) {
            HStack {
                Button { shift(-1) } label: { Image(systemName: "chevron.left").padding(8) }
                Spacer()
                VStack(spacing: 2) {
                    Text(header).font(.title3.bold())
                    Text(lunarHeader).font(.caption).foregroundStyle(.secondary)
                }
                Spacer()
                Button { shift(1) } label: { Image(systemName: "chevron.right").padding(8) }
            }
            HStack(spacing: 0) {
                ForEach(["T2", "T3", "T4", "T5", "T6", "T7", "CN"], id: \.self) { w in
                    Text(w).font(.caption.weight(.semibold)).foregroundStyle(w == "CN" ? Theme.sunday : Color.hSoft)
                        .frame(maxWidth: .infinity)
                }
            }
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 0), count: 7), spacing: 4) {
                ForEach(Array(days.enumerated()), id: \.offset) { _, d in
                    if let d { cell(d, busy: busy.contains(d)) } else { Color.clear.frame(height: 52) }
                }
            }
            HStack(spacing: 14) {
                legend(Theme.gold, "Lễ, Tết")
                legend(.blue, "Có lịch")
                legend(Theme.gold, "Ngày giỗ")
                legend(Theme.good, "Hoàng đạo")
            }
            .font(.caption2).foregroundStyle(.secondary)
        }
        .gesture(DragGesture(minimumDistance: 30).onEnded { v in
            if v.translation.width < -40 { shift(1) } else if v.translation.width > 40 { shift(-1) }
        })
    }

    func legend(_ color: Color, _ t: String) -> some View {
        HStack(spacing: 4) { Circle().fill(color).frame(width: 6, height: 6); Text(t) }
    }

    func shift(_ n: Int) {
        withAnimation(.easeInOut(duration: 0.2)) {
            anchor = c.date(byAdding: .month, value: n, to: monthStart)!
            selected = c.isDate(anchor, equalTo: Date(), toGranularity: .month) ? c.startOfDay(for: Date()) : anchor
        }
    }

    func cell(_ d: Date, busy: Bool) -> some View {
        let dn = Lunar.jd(d)
        let l = Lunar.lunar(dayNumber: dn)
        let day = c.component(.day, from: d)
        let isToday = c.isDateInToday(d)
        let isSel = c.isDate(d, inSameDayAs: selected)
        let holiday = !Lunar.holidays(d).isEmpty
        let sunday = c.component(.weekday, from: d) == 1
        let good = Lunar.hoangDao(lunarMonth: l.month, dayChi: Lunar.dayCanChi(dn).chi).good
        let gio = !store.anniversaries(on: d).isEmpty
        let lunarText = l.day == 1 ? "\(l.day)/\(l.month)\(l.leap ? "N" : "")" : "\(l.day)"
        return VStack(spacing: 1) {
            Text("\(day)").font(.system(size: 17, weight: isToday ? .bold : .medium, design: .rounded))
                .foregroundStyle(isSel ? .white : holiday ? Theme.gold : sunday ? Theme.sunday : Color.hInk)
            Text(lunarText).font(.system(size: 10, weight: l.day == 1 || l.day == 15 ? .bold : .regular))
                .foregroundStyle(isSel ? .white.opacity(0.9) : (l.day == 1 || l.day == 15) ? Theme.gold : Color.hSoft)
            HStack(spacing: 2) {
                if busy { Circle().fill(isSel ? .white : .blue).frame(width: 4, height: 4) }
                if gio { Circle().fill(isSel ? .white : Theme.gold).frame(width: 4, height: 4) }
                if good && !busy && !gio { Circle().fill(Theme.good.opacity(isSel ? 0 : 0.5)).frame(width: 4, height: 4) }
            }
            .frame(height: 5)
        }
        .frame(maxWidth: .infinity, minHeight: 52)
        .background {
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .fill(isSel ? Theme.accent : isToday ? Theme.accent.opacity(0.12) : .clear)
        }
        .contentShape(Rectangle())
        .onTapGesture { selected = d }
    }

    var dayDetail: some View {
        let evs = cal.events(on: selected, hidden: store.data.settings.hiddenCalendars)
        let anns = store.anniversaries(on: selected)
        return VStack(spacing: 14) {
            LunarInfoCard(date: selected, compact: true)
            Card {
                HStack {
                    Label("Sự kiện", systemImage: "calendar").font(.headline)
                    Spacer()
                    if cal.granted && !cal.demo {
                        Button { addEvent = true } label: { Label("Thêm", systemImage: "plus") }.font(.subheadline)
                    }
                }
                ForEach(anns) { a in
                    Label(a.title + (a.count(at: selected).map { a.kind == .gio ? " (lần thứ \($0))" : "" } ?? ""), systemImage: a.kind.icon)
                        .font(.subheadline.weight(.medium)).foregroundStyle(Theme.gold)
                }
                if !cal.granted {
                    Text("Chưa cho phép đọc lịch.").font(.subheadline).foregroundStyle(.secondary)
                    Button("Cho phép truy cập lịch") { Task { await cal.request() } }.buttonStyle(.bordered)
                } else if evs.isEmpty && anns.isEmpty {
                    Text("Không có sự kiện.").font(.subheadline).foregroundStyle(.secondary)
                }
                ForEach(evs) { EventRow(e: $0) }
            }
        }
    }
}

/// Đổi ngày dương ↔ âm.
struct ConverterView: View {
    @Environment(\.dismiss) var dismiss
    @State private var solar = Date()
    @State private var lDay = Lunar.lunar(Date()).day
    @State private var lMonth = Lunar.lunar(Date()).month
    @State private var lYear = Lunar.lunar(Date()).year
    @State private var lLeap = Lunar.lunar(Date()).leap

    var body: some View {
        NavigationStack {
            Form {
                Section("Dương lịch → Âm lịch") {
                    DatePicker("Ngày dương", selection: $solar, displayedComponents: .date)
                        .environment(\.locale, Locale(identifier: "vi_VN"))
                    let l = Lunar.lunar(solar)
                    LabeledContent("Âm lịch", value: "\(l.day) \(l.monthName.lowercased()) năm \(l.yearName)")
                    LabeledContent("Ngày", value: Lunar.name(Lunar.dayCanChi(Lunar.jd(solar))))
                }
                Section("Âm lịch → Dương lịch") {
                    Stepper("Ngày \(lDay)", value: $lDay, in: 1...30)
                    Stepper("Tháng \(lMonth)", value: $lMonth, in: 1...12)
                    Stepper("Năm \(String(lYear)) (\(Lunar.name(Lunar.yearCanChi(lYear))))", value: $lYear, in: 1900...2100)
                    Toggle("Tháng nhuận", isOn: $lLeap)
                    if let d = Lunar.solarDate(LunarDate(day: lDay, month: lMonth, year: lYear, leap: lLeap)) {
                        LabeledContent("Dương lịch", value: Fmt.full(d))
                    } else {
                        Text(lLeap ? "Năm này không có tháng \(lMonth) nhuận." : "Tháng này không có ngày \(lDay).")
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .hScreen()
            .navigationTitle("Đổi ngày")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { Button("Xong") { dismiss() } }
        }
    }
}
