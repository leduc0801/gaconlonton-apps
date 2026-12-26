import SwiftUI

/// Mục "Ngày nhớ": giỗ, lễ cúng riêng, sinh nhật, kỷ niệm (âm hoặc dương lịch) và lễ Tết sắp tới.
struct AnniversaryListView: View {
    @EnvironmentObject var store: Store
    @State private var editing: Anniversary?
    @State private var adding = ProcessInfo.processInfo.environment["LICH_SHEET"] == "anniv"
    @State private var showHolidaySettings = ProcessInfo.processInfo.environment["LICH_SHEET"] == "holidays"

    var body: some View {
        NavigationStack {
            List {
                if store.data.anniversaries.isEmpty {
                    Section {
                        VStack(alignment: .leading, spacing: 8) {
                            Label("Chưa có ngày nhớ nào", systemImage: "heart.text.square").font(.headline)
                            Text("Thêm ngày giỗ, lễ cúng riêng của gia đình, sinh nhật hay ngày kỷ niệm, theo âm lịch hoặc dương lịch. App tự tính ngày mỗi năm và nhắc trước.")
                                .font(.subheadline).foregroundStyle(Color.hSoft)
                            Button("Thêm ngày nhớ") { adding = true }.buttonStyle(HButtonStyle())
                        }
                        .padding(.vertical, 6)
                    }
                } else {
                    Section {
                        ForEach(store.upcoming()) { u in
                            Button { editing = u.ann } label: { row(u.ann, u.date) }
                        }
                        .onDelete { idx in
                            let list = store.upcoming()
                            for i in idx { store.delete(list[i].ann) }
                        }
                    } header: { Text("Ngày nhớ của bạn") } footer: {
                        Text("Ngày âm lịch: tháng nhuận tính vào tháng chính, tháng thiếu không có ngày 30 thì tính ngày 29.")
                    }
                }
                Section {
                    let st = store.data.settings
                    let occ = HolidayCatalog.occurrences(from: Date(), days: 120).filter { st.holidayOn($0.1) || ($0.1.type != 2 && $0.1.defaultOn) }
                    ForEach(Array(occ.prefix(8).enumerated()), id: \.offset) { _, o in
                        let (d, h) = o
                        HStack(spacing: 12) {
                            Image(systemName: h.type == 2 ? "leaf" : "flag").foregroundStyle(Theme.gold).frame(width: 26)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(h.name).font(.body.weight(.medium)).foregroundStyle(Color.hInk)
                                Text("\(h.dateText) · \(Fmt.full(d))").font(.caption).foregroundStyle(Color.hSoft)
                            }
                            Spacer()
                            VStack(alignment: .trailing, spacing: 2) {
                                Text(Fmt.countdown(d)).font(.subheadline.weight(.semibold))
                                    .foregroundStyle(Fmt.daysUntil(d) <= 7 ? Theme.gold : Color.hSoft)
                                Button {
                                    store.data.settings.holidayOverrides[h.id] = !st.holidayOn(h)
                                } label: {
                                    Image(systemName: st.holidayOn(h) ? "bell.fill" : "bell.slash").font(.caption)
                                        .foregroundStyle(st.holidayOn(h) ? Color.hAccent : Color.hFaint)
                                }
                                .buttonStyle(.borderless)
                            }
                        }
                    }
                    Button("Chọn lễ Tết, tiết khí muốn nhắc") { showHolidaySettings = true }
                } header: { Text("Lễ Tết âm lịch sắp tới") } footer: {
                    Text("Bấm chuông để bật hoặc tắt nhắc. Lễ âm lịch nhắc lúc 19:00 tối hôm trước.")
                }
            }
            .hScreen()
            .navigationTitle("Ngày nhớ")
            .toolbar { Button { adding = true } label: { Image(systemName: "plus") } }
            .sheet(isPresented: $adding) { AnniversaryForm(item: Anniversary(name: "", lunarDay: 1, lunarMonth: 1), isNew: true) }
            .sheet(item: $editing) { AnniversaryForm(item: $0, isNew: false) }
            .sheet(isPresented: $showHolidaySettings) { NavigationStack { HolidaySettingsView() } }
        }
    }

    func row(_ a: Anniversary, _ d: Date) -> some View {
        HStack(spacing: 12) {
            Image(systemName: a.kind.icon).foregroundStyle(a.enabled ? Theme.gold : Color.hFaint).frame(width: 26)
            VStack(alignment: .leading, spacing: 2) {
                Text(a.title).font(.body.weight(.medium)).foregroundStyle(Color.hInk)
                Text("\(a.lunarText) · \(Fmt.full(d))").font(.caption).foregroundStyle(Color.hSoft)
                if let t = a.countText(at: d) {
                    Text(t).font(.caption).foregroundStyle(Color.hSoft)
                } else if !a.relation.isEmpty {
                    Text(a.relation).font(.caption).foregroundStyle(Color.hSoft)
                }
            }
            Spacer()
            VStack(alignment: .trailing, spacing: 4) {
                Text(Fmt.countdown(d)).font(.subheadline.weight(.semibold))
                    .foregroundStyle(Fmt.daysUntil(d) <= 7 ? Theme.gold : Color.hSoft)
                HPill(text: a.kind.label, tone: a.kind == .gio ? .amb : .gray)
                if !a.enabled { Text("Tắt nhắc").font(.caption2).foregroundStyle(Color.hFaint) }
            }
        }
    }
}

/// Bật/tắt nhắc từng lễ Tết âm lịch và tiết khí.
struct HolidaySettingsView: View {
    @EnvironmentObject var store: Store
    @Environment(\.dismiss) var dismiss

    func binding(_ h: Holiday) -> Binding<Bool> {
        Binding(get: { store.data.settings.holidayOn(h) }, set: { store.data.settings.holidayOverrides[h.id] = $0 })
    }

    var body: some View {
        Form {
            Section {
                Toggle("Mùng 1 hằng tháng", isOn: $store.data.settings.remindMung1)
                Toggle("Rằm hằng tháng", isOn: $store.data.settings.remindRam)
            } header: { Text("Hằng tháng") } footer: { Text("Nhắc lúc 19:00 tối hôm trước để kịp chuẩn bị.") }
            ForEach(0..<HolidayCatalog.groupNames.count, id: \.self) { g in
                Section {
                    ForEach(HolidayCatalog.lunar.filter { $0.group == g }) { h in
                        Toggle(isOn: binding(h)) {
                            VStack(alignment: .leading, spacing: 1) {
                                Text(h.name)
                                Text("\(h.dateText) · \(h.note)").font(.caption).foregroundStyle(Color.hSoft)
                            }
                        }
                    }
                } header: { Text(HolidayCatalog.groupNames[g]) } footer: {
                    if g == HolidayCatalog.groupNames.count - 1 {
                        Text("Lễ hội tính theo ngày chính hội. Ngày nhớ riêng của gia đình, dòng họ, nhà thờ họ thêm ở mục Ngày nhớ.")
                    }
                }
            }
            Section {
                ForEach(HolidayCatalog.terms) { h in
                    Toggle(isOn: binding(h)) {
                        VStack(alignment: .leading, spacing: 1) {
                            Text(h.name)
                            Text(h.note.isEmpty ? h.dateText : "\(h.dateText) · \(h.note)").font(.caption).foregroundStyle(Color.hSoft)
                        }
                    }
                }
            } header: { Text("24 tiết khí") } footer: { Text("Tiết khí nhắc vào sáng ngày bắt đầu tiết, theo giờ nhắc trong Cài đặt.") }
        }
        .hScreen()
        .navigationTitle("Lễ Tết và tiết khí")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar { Button("Xong") { dismiss() } }
    }
}

struct AnniversaryForm: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var cal: CalendarService
    @Environment(\.dismiss) var dismiss
    @State var item: Anniversary
    let isNew: Bool
    @State private var addedMsg: String?
    @State private var hasYear = false
    @State private var yearValue = 2000
    @State private var fromSolar = false
    @State private var solarDate = Date()

    var yearLabel: String {
        switch item.kind {
        case .gio: return "Nhập năm mất"
        case .sinhNhat: return "Nhập năm sinh"
        case .kyNiem: return "Nhập năm bắt đầu"
        default: return "Nhập năm"
        }
    }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Picker("Loại", selection: $item.kind) {
                        ForEach(AnnKind.allCases) { Label($0.label, systemImage: $0.icon).tag($0) }
                    }
                    TextField(item.kind.placeholder, text: $item.name)
                    if item.kind.personBased {
                        TextField("Quan hệ, ghi chú ngắn (không bắt buộc)", text: $item.relation)
                    }
                }
                Section {
                    Picker("Theo lịch", selection: $item.solar) {
                        Text("Âm lịch").tag(false)
                        Text("Dương lịch").tag(true)
                    }
                    .pickerStyle(.segmented)
                    if item.solar {
                        DatePicker("Ngày", selection: $solarDate, displayedComponents: .date)
                            .environment(\.locale, Locale(identifier: "vi_VN"))
                            .onChange(of: solarDate) { _, d in
                                let c = Lunar.vnCalendar.dateComponents([.day, .month, .year], from: d)
                                item.lunarDay = c.day!; item.lunarMonth = c.month!; yearValue = c.year!
                            }
                        Toggle(yearLabel, isOn: $hasYear)
                    } else {
                        Toggle("Tôi chỉ biết ngày dương lịch", isOn: $fromSolar)
                        if fromSolar {
                            DatePicker("Ngày dương", selection: $solarDate, displayedComponents: .date)
                                .environment(\.locale, Locale(identifier: "vi_VN"))
                                .onChange(of: solarDate) { _, d in applySolar(d) }
                        }
                        Picker("Ngày âm", selection: $item.lunarDay) {
                            ForEach(1...30, id: \.self) { Text("Ngày \($0)").tag($0) }
                        }
                        Picker("Tháng âm", selection: $item.lunarMonth) {
                            ForEach(1...12, id: \.self) { Text($0 == 1 ? "Tháng Giêng" : $0 == 12 ? "Tháng Chạp" : "Tháng \($0)").tag($0) }
                        }
                        Toggle(yearLabel + " (âm lịch)", isOn: $hasYear)
                        if hasYear {
                            Stepper("Năm \(String(yearValue)) (\(Lunar.name(Lunar.yearCanChi(yearValue))))", value: $yearValue, in: 1900...2100)
                        }
                    }
                } header: { Text("Ngày") } footer: {
                    if let n = item.next() {
                        Text("Lần tới: \(Fmt.full(n)) (\(Fmt.countdown(n).lowercased())).")
                    }
                }
                Section {
                    Toggle("Nhắc nhở", isOn: $item.enabled)
                    TextField("Ghi chú (mâm cỗ, ai lo việc, khách mời...)", text: $item.note, axis: .vertical)
                } footer: { Text("Nhắc theo mốc chung trong Cài đặt: trước 7 ngày, 1 ngày và đúng ngày.") }
                if cal.granted && !cal.demo && !item.name.trimmingCharacters(in: .whitespaces).isEmpty {
                    Section {
                        Button("Ghi 5 năm tới vào lịch iPhone") {
                            let n = cal.addToCalendar(item)
                            addedMsg = n > 0 ? "Đã thêm \(n) ngày vào lịch \(cal.defaultCalendarName)." : "Các ngày này đã có trong lịch \(cal.defaultCalendarName)."
                        }
                        if let m = addedMsg { Text(m).font(.footnote).foregroundStyle(Color.hSoft) }
                    } footer: {
                        Text("Ghi vào lịch mặc định trên iPhone (có thể là Google hoặc iCloud) để cả nhà cùng xem nếu lịch được chia sẻ.")
                    }
                }
                if !isNew {
                    Section {
                        Button("Xoá", role: .destructive) { store.delete(item); dismiss() }
                    }
                }
            }
            .hScreen()
            .navigationTitle(isNew ? "Thêm ngày nhớ" : "Sửa ngày nhớ")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Huỷ") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Lưu") {
                        item.name = item.name.trimmingCharacters(in: .whitespaces)
                        item.year = hasYear ? yearValue : nil
                        store.upsert(item)
                        dismiss()
                    }
                    .disabled(item.name.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
            .onAppear {
                if let y = item.year { hasYear = true; yearValue = y }
                else { yearValue = Lunar.lunar(Date()).year - 1 }
                if item.solar, let d = Lunar.vnCalendar.date(from: DateComponents(year: item.year ?? Lunar.vnCalendar.component(.year, from: Date()), month: item.lunarMonth, day: item.lunarDay)) {
                    solarDate = d
                }
            }
        }
    }

    func applySolar(_ d: Date) {
        let l = Lunar.lunar(d)
        item.lunarDay = l.day
        item.lunarMonth = l.month
        hasYear = true
        yearValue = l.year
    }
}
