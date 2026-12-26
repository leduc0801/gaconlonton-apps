import SwiftUI

struct AnniversaryListView: View {
    @EnvironmentObject var store: Store
    @State private var editing: Anniversary?
    @State private var adding = false

    var body: some View {
        NavigationStack {
            List {
                if store.data.anniversaries.isEmpty {
                    Section {
                        VStack(alignment: .leading, spacing: 8) {
                            Label("Chưa có ngày nào", systemImage: "flame").font(.headline)
                            Text("Thêm ngày giỗ, sinh nhật âm lịch của người thân. App tự đổi sang dương lịch mỗi năm và nhắc trước 7 ngày, 1 ngày, đúng ngày.")
                                .font(.subheadline).foregroundStyle(.secondary)
                            Button("Thêm ngày giỗ") { adding = true }.buttonStyle(HButtonStyle())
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
                    } footer: {
                        Text("Tháng nhuận tính vào tháng chính. Tháng thiếu không có ngày 30 thì tính ngày 29.")
                    }
                }
            }
            .hScreen()
            .navigationTitle("Ngày giỗ")
            .toolbar { Button { adding = true } label: { Image(systemName: "plus") } }
            .sheet(isPresented: $adding) { AnniversaryForm(item: Anniversary(name: "", lunarDay: 1, lunarMonth: 1), isNew: true) }
            .sheet(item: $editing) { AnniversaryForm(item: $0, isNew: false) }
        }
    }

    func row(_ a: Anniversary, _ d: Date) -> some View {
        HStack(spacing: 12) {
            Image(systemName: a.kind.icon).foregroundStyle(a.enabled ? Theme.gold : .hFaint).frame(width: 26)
            VStack(alignment: .leading, spacing: 2) {
                Text(a.title).font(.body.weight(.medium)).foregroundStyle(.primary)
                Text("\(a.lunarText) · \(Fmt.full(d))").font(.caption).foregroundStyle(.secondary)
                if let n = a.count(at: d), a.kind == .gio {
                    Text("Giỗ lần thứ \(n)").font(.caption).foregroundStyle(.secondary)
                } else if !a.relation.isEmpty {
                    Text(a.relation).font(.caption).foregroundStyle(.secondary)
                }
            }
            Spacer()
            VStack(alignment: .trailing) {
                Text(Fmt.countdown(d)).font(.subheadline.weight(.semibold))
                    .foregroundStyle(Fmt.daysUntil(d) <= 7 ? Theme.gold : Color.hSoft)
                if !a.enabled { Text("Tắt nhắc").font(.caption2).foregroundStyle(.secondary) }
            }
        }
    }
}

struct AnniversaryForm: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var cal: CalendarService
    @State private var addedMsg: String?
    @Environment(\.dismiss) var dismiss
    @State var item: Anniversary
    let isNew: Bool
    @State private var hasYear = false
    @State private var yearValue = 2000
    @State private var fromSolar = false
    @State private var solarDate = Date()

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Picker("Loại", selection: $item.kind) {
                        ForEach(AnnKind.allCases) { Text($0.label).tag($0) }
                    }
                    TextField(item.kind == .khac ? "Tên ngày (ví dụ: Lễ chùa)" : "Người (ví dụ: ông nội)", text: $item.name)
                    if item.kind != .khac {
                        TextField("Quan hệ, ghi chú ngắn (không bắt buộc)", text: $item.relation)
                    }
                }
                Section {
                    Toggle("Tôi biết ngày dương lịch", isOn: $fromSolar)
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
                    Toggle(item.kind == .gio ? "Nhập năm mất (âm lịch)" : "Nhập năm (âm lịch)", isOn: $hasYear)
                    if hasYear {
                        Stepper("Năm \(String(yearValue)) (\(Lunar.name(Lunar.yearCanChi(yearValue))))", value: $yearValue, in: 1900...2100)
                    }
                } header: { Text("Ngày âm lịch") } footer: {
                    if let n = Lunar.nextOccurrence(day: item.lunarDay, month: item.lunarMonth) {
                        Text("Lần tới: \(Fmt.full(n)) (\(Fmt.countdown(n).lowercased())).")
                    }
                }
                Section {
                    Toggle("Nhắc nhở", isOn: $item.enabled)
                    TextField("Ghi chú (mâm cỗ, ai lo việc...)", text: $item.note, axis: .vertical)
                }
                if cal.granted && !cal.demo && !item.name.trimmingCharacters(in: .whitespaces).isEmpty {
                    Section {
                        Button("Ghi 5 năm tới vào lịch iPhone") {
                            let n = cal.addToCalendar(item)
                            addedMsg = n > 0 ? "Đã thêm \(n) ngày vào lịch \(cal.defaultCalendarName)." : "Các ngày này đã có trong lịch \(cal.defaultCalendarName)."
                        }
                        if let m = addedMsg { Text(m).font(.footnote).foregroundStyle(.secondary) }
                    } footer: {
                        Text("Ghi vào lịch mặc định (có thể là Google hoặc iCloud) để cả nhà cùng xem nếu lịch được chia sẻ.")
                    }
                }
                if !isNew {
                    Section {
                        Button("Xoá", role: .destructive) { store.delete(item); dismiss() }
                    }
                }
            }
            .hScreen()
            .navigationTitle(isNew ? "Thêm ngày" : "Sửa ngày")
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
