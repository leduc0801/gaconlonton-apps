import SwiftUI
import UniformTypeIdentifiers
import UserNotifications

struct SettingsView: View {
    @EnvironmentObject var store: Store
    @AppStorage("lockEnabled") private var lockEnabled = false
    @State private var importing = false
    @State private var result: ImportResult?
    @State private var errorText: String?
    @State private var exportURL: URL?
    @State private var confirmWipe = false
    @State private var exporting = false
    @State private var showShare = false
    @AppStorage("remindOn") private var remind = false
    @AppStorage("remindMinutes") private var remindMinutes = 21 * 60

    private var budgetBinding: Binding<Int64?> {
        Binding(get: { store.data.budget }, set: { store.data.budget = ($0 ?? 0) > 0 ? $0 : nil; store.save() })
    }
    private var remindTime: Binding<Date> {
        Binding(get: {
            Calendar.current.date(bySettingHour: remindMinutes / 60, minute: remindMinutes % 60, second: 0, of: Date()) ?? Date()
        }, set: { d in
            let c = Calendar.current.dateComponents([.hour, .minute], from: d)
            remindMinutes = (c.hour ?? 21) * 60 + (c.minute ?? 0)
            Reminder.schedule(on: remind, minutes: remindMinutes)
        })
    }

    private var types: [UTType] {
        [UTType(filenameExtension: "xlsx"), UTType(filenameExtension: "xls"), .commaSeparatedText, .plainText, .spreadsheet]
            .compactMap { $0 }
    }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Button { importing = true } label: {
                        Label(L("Nạp từ file Excel hoặc CSV", "Import from an Excel or CSV file"), systemImage: "square.and.arrow.down")
                    }
                } header: { Text(L("Nạp dữ liệu", "Import data")) } footer: {
                    Text(L("Dùng file Excel xuất từ ứng dụng sổ thu chi khác (bảng kê thu chi). App tự nhận cột Ngày, Giờ, Số tiền thu/chi, Hạng mục cha/con, Diễn giải; mỗi sheet là một ví. Nạp lại cùng file không bị trùng.", "Use an Excel file exported from another money app (a list of income and spending). The app detects the Date, Time, Income/Expense amount, Category and Note columns; each sheet is a wallet. Importing the same file again does not create duplicates."))
                }
                Section(L("Danh mục và định kỳ", "Categories and recurring")) {
                    NavigationLink { CategoriesView() } label: { Label(L("Danh mục", "Category"), systemImage: "square.grid.2x2") }
                    NavigationLink { RecurringView() } label: {
                        Label(L("Khoản định kỳ (\(store.data.recurring?.count ?? 0))", "Recurring items (\(store.data.recurring?.count ?? 0))"), systemImage: "repeat")
                    }
                }
                Section {
                    HStack {
                        Label(L("Ngân sách chi mỗi tháng", "Monthly spending budget"), systemImage: "gauge.with.dots.needle.33percent")
                        Spacer()
                        TextField(L("Không đặt", "Not set"), value: budgetBinding, format: .number.locale(Fmt.vi))
                            .keyboardType(.numberPad).multilineTextAlignment(.trailing).frame(maxWidth: 140)
                    }
                    Toggle(isOn: $remind) { Label(L("Nhắc ghi chép mỗi ngày", "Daily reminder to record"), systemImage: "bell") }
                    if remind {
                        DatePicker(L("Giờ nhắc", "Reminder time"), selection: remindTime, displayedComponents: .hourAndMinute)
                            .environment(\.locale, Fmt.dl)
                    }
                } header: { Text(L("Thói quen", "Habits")) } footer: {
                    Text(L("Ngân sách tính trên tất cả các ví, không tính chuyển ví và danh mục đã tắt khỏi báo cáo.", "The budget covers all wallets, excluding transfers and categories turned off in reports."))
                }
                Section {
                    Button {
                        exporting = true
                        DispatchQueue.main.async {
                            exportURL = store.writeExcel()
                            exporting = false
                            if exportURL != nil { showShare = true }
                        }
                    } label: {
                        HStack {
                            Label(L("Xuất ra Excel (\(store.data.txns.count) khoản)", "Export to Excel (\(store.data.txns.count) entries)"), systemImage: "square.and.arrow.up")
                            if exporting { Spacer(); ProgressView() }
                        }
                    }
                    .disabled(exporting)
                    Toggle(isOn: $lockEnabled) { Label(L("Khoá bằng Face ID", "Lock with Face ID"), systemImage: "faceid") }
                    Button(role: .destructive) { confirmWipe = true } label: { Label(L("Xoá toàn bộ dữ liệu", "Delete all data"), systemImage: "trash") }
                } header: { Text(L("Dữ liệu", "Data")) } footer: {
                    Text(L("Dữ liệu chỉ nằm trên máy này và đi theo bản sao lưu iPhone của chính bạn. Nên xuất ra Excel định kỳ và cất vào Tệp hoặc iCloud Drive. Khi đổi máy, nạp lại file này ở mục Nạp dữ liệu: giữ nguyên ví, loại tài sản và số dư.", "Your data stays on this device and goes with your own iPhone backup. Export to Excel now and then and keep the file in Files or iCloud Drive. When you change phones, import that file under Import data: wallets, asset types and balances are kept."))
                }
                Section {
                    Label(L("Dữ liệu chỉ lưu trên iPhone này. Không tài khoản, không máy chủ, không quảng cáo, không theo dõi.", "Data is stored only on this iPhone. No account, no server, no ads, no tracking."), systemImage: "lock.shield.fill")
                        .font(.footnote).foregroundStyle(Color.hAccentDeep)
                    HStack {
                        Text(L("Tài Chính Gọn", "Tài Chính Gọn"))
                        Spacer()
                        Text("by gaconlonton · " + (Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "")).foregroundStyle(.secondary)
                    }
                    .font(.footnote)
                }
            }
            .hScreen()
            .navigationTitle(L("Cài đặt", "Settings"))
            .sheet(isPresented: $showShare) {
                if let u = exportURL { ShareSheet(items: [u]).ignoresSafeArea() }
            }
            .onChange(of: remind) { _, on in Reminder.schedule(on: on, minutes: remindMinutes) }
            .fileImporter(isPresented: $importing, allowedContentTypes: types) { r in
                switch r {
                case .success(let url): load(url)
                case .failure(let e): errorText = e.localizedDescription
                }
            }
            .sheet(item: $result) { r in
                NavigationStack { ImportView(result: r) }.environmentObject(store)
            }
            .alert(L("Không nạp được file", "Could not import the file"), isPresented: Binding(get: { errorText != nil }, set: { if !$0 { errorText = nil } })) {
                Button("OK", role: .cancel) {}
            } message: { Text(errorText ?? "") }
            .confirmationDialog(L("Xoá toàn bộ ghi chép, danh mục và ví?", "Delete all entries, categories and wallets?"), isPresented: $confirmWipe, titleVisibility: .visible) {
                Button(L("Xoá hết", "Delete all"), role: .destructive) { store.wipe() }
            } message: { Text(L("Không khôi phục được. Nên xuất ra Excel trước.", "This cannot be undone. Export to Excel first.")) }
        }
    }

    private func load(_ url: URL) {
        let ok = url.startAccessingSecurityScopedResource()
        defer { if ok { url.stopAccessingSecurityScopedResource() } }
        do {
            let d = try Data(contentsOf: url)
            let r = try ImportParser.parse(data: d, fileName: url.lastPathComponent)
            if r.rows.isEmpty { errorText = L("Tìm thấy tiêu đề nhưng không đọc được dòng nào có ngày và số tiền.", "Found the header but no rows with a date and an amount.") } else { result = r }
        } catch {
            errorText = error.localizedDescription
        }
    }
}

struct ImportView: View {
    let result: ImportResult
    @EnvironmentObject var store: Store
    @Environment(\.dismiss) private var dismiss
    @State private var map: [String: UUID] = [:]   // khoá danh mục nguồn -> danh mục app; không có = tạo mới
    @State private var done: (added: Int, dup: Int)?
    @State private var ready = false
    @State private var onlyFile = false

    var body: some View {
        Form {
            Section("File") {
                Text(result.fileName).font(.headline)
                if let r = result.dateRange {
                    Text(L("\(result.rows.count) khoản · \(Fmt.date.string(from: r.0)) – \(Fmt.date.string(from: r.1))", "\(result.rows.count) entries · \(Fmt.date.string(from: r.0)) – \(Fmt.date.string(from: r.1))"))
                }
                let thu = result.rows.filter { $0.kind == .thu }.reduce(Int64(0)) { $0 + $1.amount }
                let chi = result.rows.filter { $0.kind == .chi }.reduce(Int64(0)) { $0 + $1.amount }
                Text(L("Thu \(Fmt.money(thu)) · Chi \(Fmt.money(chi))", "Income \(Fmt.money(thu)) · Spending \(Fmt.money(chi))")).font(.subheadline)
                if result.transfers > 0 {
                    Text(L("\(result.transfers) khoản chuyển tiền giữa các ví: giữ để số dư ví đúng, không tính vào thu chi.", "\(result.transfers) transfers between wallets: kept so wallet balances stay right, not counted as income or spending."))
                        .font(.caption).foregroundStyle(.secondary)
                }
                if result.skipped > 0 {
                    Text(L("Bỏ qua \(result.skipped) dòng không có ngày hoặc số tiền.", "Skipped \(result.skipped) rows with no date or amount.")).font(.caption).foregroundStyle(.secondary)
                }
                if !result.wallets.isEmpty {
                    Text(L("Ví: ", "Wallets: ") + result.wallets.map { w in
                        if let o = result.openings[w], o != 0 { return w + L(" (số dư đầu ", " (opening balance ") + Fmt.plain(o) + ")" }
                        return w
                    }.joined(separator: ", ")).font(.caption).foregroundStyle(.secondary)
                }
                DisclosureGroup(L("Cột đã nhận ra", "Columns found")) {
                    ForEach(result.columns, id: \.self) { Text($0).font(.caption) }
                }
            }
            Section {
                ForEach(result.sourceCategories) { sc in
                    HStack {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(sc.name).font(.subheadline)
                            Text(L("\(sc.kind.title) · \(sc.count) khoản · \(Fmt.short(sc.total))", "\(sc.kind.title) · \(sc.count) entries · \(Fmt.short(sc.total))")).font(.caption).foregroundStyle(.secondary)
                        }
                        Spacer()
                        Picker("", selection: binding(sc.key)) {
                            Text(L("Giữ tên này", "Keep this name")).tag(UUID?.none)
                            ForEach(store.categories(sc.kind)) { c in Text(c.name).tag(UUID?.some(c.id)) }
                        }
                        .labelsHidden()
                        .frame(maxWidth: 160)
                    }
                }
            } header: { Text(L("Ghép danh mục", "Match categories")) } footer: {
                Text(L("\"Giữ tên này\" sẽ tạo danh mục mới đúng như trong file. Hạng mục con được giữ nguyên.", "\"Keep this name\" creates a new category exactly as in the file. Subcategories are kept."))
            }
            Section {
                Toggle(L("Chỉ giữ danh mục có trong file", "Keep only the file's categories"), isOn: $onlyFile)
            } footer: {
                Text(L("Bật để bỏ các danh mục mặc định chưa dùng, lưới Ghi nhanh sẽ giống sổ cũ của bạn.", "Turn on to remove unused default categories, so the quick-add grid matches your old book."))
            }
            Section {
                if let d = done {
                    Label(L("Đã nạp \(d.added) khoản", "Imported \(d.added) entries") + (d.dup > 0 ? L(", bỏ \(d.dup) khoản trùng", ", skipped \(d.dup) duplicates") : ""), systemImage: "checkmark.circle.fill")
                        .foregroundStyle(Color.thuGreen)
                    Button(L("Xong", "Done")) { dismiss() }
                } else {
                    Button {
                        done = store.applyImport(result, map: map, onlyFileCategories: onlyFile)
                    } label: {
                        Text(L("Nạp \(result.rows.count) khoản", "Import \(result.rows.count) entries")).bold().frame(maxWidth: .infinity)
                    }
                }
            }
        }
        .hScreen()
        .navigationTitle(L("Nạp dữ liệu", "Import data"))
        .navigationBarTitleDisplayMode(.inline)
        .toolbar { ToolbarItem(placement: .cancellationAction) { Button(L("Đóng", "Close")) { dismiss() } } }
        .onAppear {
            guard !ready else { return }
            ready = true
            onlyFile = store.data.txns.isEmpty
            for sc in result.sourceCategories {
                if let c = store.categories(sc.kind).first(where: { ImportParser.norm($0.name) == ImportParser.norm(sc.name) }) { map[sc.key] = c.id }
            }
        }
    }

    private func binding(_ key: String) -> Binding<UUID?> {
        Binding(get: { map[key] }, set: { map[key] = $0 })
    }
}

struct CategoriesView: View {
    @EnvironmentObject var store: Store
    @State private var kind: Kind = .chi
    @State private var newName = ""

    var body: some View {
        List {
            Picker(L("Loại", "Type"), selection: $kind) { Text(L("Chi", "Expense")).tag(Kind.chi); Text(L("Thu", "Income")).tag(Kind.thu) }
                .pickerStyle(.segmented)
            Section {
                ForEach(store.categories(kind)) { c in
                    HStack(spacing: 12) {
                        CatIcon(category: c, size: 30)
                        TextField(L("Tên", "Name"), text: nameBinding(c.id))
                        Spacer()
                        Toggle(L("Tính vào báo cáo", "Count in reports"), isOn: countBinding(c.id)).labelsHidden()
                    }
                }
                .onDelete { idx in
                    let ids = idx.map { store.categories(kind)[$0].id }
                    ids.forEach { store.deleteCategory($0) }
                }
            } footer: { Text(L("Công tắc: tắt để không tính danh mục vào báo cáo thu chi (ví dụ tiền đầu tư, tiền đi vay). Xoá danh mục thì các khoản của nó chuyển sang \"Khác\".", "Switch off to leave a category out of reports (for example investments or borrowed money). Deleting a category moves its entries to \"Other\".")) }
            Section(L("Thêm danh mục", "Add category")) {
                HStack {
                    TextField(L("Tên danh mục mới", "New category name"), text: $newName)
                    Button(L("Thêm", "Add")) {
                        _ = store.addCategory(newName, kind); store.save(); newName = ""
                    }
                    .disabled(newName.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
        }
        .hScreen()
        .navigationTitle(L("Danh mục", "Category"))
        .onDisappear { store.save() }
    }

    private func countBinding(_ id: UUID) -> Binding<Bool> {
        Binding(get: { store.category(id)?.excluded != true }, set: { v in
            if let i = store.data.categories.firstIndex(where: { $0.id == id }) { store.data.categories[i].excluded = v ? nil : true }
        })
    }

    private func nameBinding(_ id: UUID) -> Binding<String> {
        Binding(get: { store.category(id)?.name ?? "" }, set: { v in
            if let i = store.data.categories.firstIndex(where: { $0.id == id }) {
                store.data.categories[i].name = v
                store.data.categories[i].symbol = Defaults.symbol(for: v) == "circle.grid.2x2.fill" ? store.data.categories[i].symbol : Defaults.symbol(for: v)
            }
        })
    }
}

struct WalletsView: View {
    @EnvironmentObject var store: Store
    @State private var newName = ""

    var body: some View {
        List {
            Section {
                ForEach(store.data.wallets) { w in
                    VStack(alignment: .leading, spacing: 6) {
                        TextField(L("Tên ví", "Wallet name"), text: nameBinding(w.id)).font(.headline)
                        HStack {
                            Text(L("Số dư đầu", "Opening balance")).font(.caption).foregroundStyle(.secondary)
                            TextField("0", value: openingBinding(w.id), format: .number.locale(Fmt.vi))
                                .keyboardType(.numberPad).multilineTextAlignment(.trailing)
                        }
                        Text(L("Số dư hiện tại: ", "Current balance: ") + Fmt.money(store.balance(w))).font(.caption).foregroundStyle(.secondary)
                    }
                }
                .onDelete { idx in
                    let ids = idx.map { store.data.wallets[$0].id }
                    ids.forEach { store.deleteWallet($0) }
                }
            } footer: { Text(L("Xoá ví thì các khoản của nó chuyển sang ví còn lại đầu tiên.", "Deleting a wallet moves its entries to the first remaining wallet.")) }
            Section(L("Thêm ví", "Add wallet")) {
                HStack {
                    TextField(L("Tên ví mới", "New wallet name"), text: $newName)
                    Button(L("Thêm", "Add")) { _ = store.addWallet(newName); store.save(); newName = "" }
                        .disabled(newName.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
        }
        .navigationTitle(L("Ví / tài khoản", "Wallet / account"))
        .onDisappear { store.save() }
    }

    private func nameBinding(_ id: UUID) -> Binding<String> {
        Binding(get: { store.wallet(id)?.name ?? "" }, set: { v in
            if let i = store.data.wallets.firstIndex(where: { $0.id == id }) { store.data.wallets[i].name = v }
        })
    }
    private func openingBinding(_ id: UUID) -> Binding<Int64> {
        Binding(get: { store.wallet(id)?.opening ?? 0 }, set: { v in
            if let i = store.data.wallets.firstIndex(where: { $0.id == id }) { store.data.wallets[i].opening = v }
        })
    }
}

enum Reminder {
    static func schedule(on: Bool, minutes: Int) {
        let center = UNUserNotificationCenter.current()
        center.removePendingNotificationRequests(withIdentifiers: ["daily"])
        guard on else { return }
        center.requestAuthorization(options: [.alert, .sound]) { ok, _ in
            guard ok else { return }
            let content = UNMutableNotificationContent()
            content.title = L("Tài Chính Gọn", "Tài Chính Gọn")
            content.body = L("Hôm nay bạn đã ghi chép thu chi chưa?", "Have you recorded today's income and spending?")
            var dc = DateComponents(); dc.hour = minutes / 60; dc.minute = minutes % 60
            let req = UNNotificationRequest(identifier: "daily", content: content,
                                            trigger: UNCalendarNotificationTrigger(dateMatching: dc, repeats: true))
            center.add(req)
        }
    }
}

struct RecurringView: View {
    @EnvironmentObject var store: Store
    var body: some View {
        List {
            let rs = store.data.recurring ?? []
            if rs.isEmpty {
                Text(L("Chưa có khoản định kỳ. Khi ghi một khoản, chọn \"Lặp lại\" cạnh ô ghi chú để app tự ghi theo ngày, tuần hoặc tháng.", "No recurring items yet. When you add an entry, choose \"Repeat\" next to the note to have the app record it daily, weekly or monthly."))
                    .font(.subheadline).foregroundStyle(.secondary)
            }
            ForEach(rs) { r in
                HStack(spacing: 12) {
                    CatIcon(category: store.category(r.categoryID), size: 30)
                    VStack(alignment: .leading, spacing: 2) {
                        Text((store.category(r.categoryID)?.name ?? "") + ((r.sub ?? "").isEmpty ? "" : " · " + (r.sub ?? "")))
                            .font(.subheadline.weight(.semibold))
                        Text(r.freq.title + L(" · lần tới ", " · next ") + Fmt.date.string(from: r.next)).font(.caption).foregroundStyle(.secondary)
                    }
                    Spacer()
                    Text(Fmt.signed(r.amount, r.kind)).font(.subheadline.weight(.semibold))
                }
            }
            .onDelete { idx in store.deleteRecurring(idx.map { rs[$0].id }) }
        }
        .hScreen()
        .navigationTitle(L("Khoản định kỳ", "Recurring items"))
    }
}

struct ShareSheet: UIViewControllerRepresentable {
    let items: [Any]
    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: items, applicationActivities: nil)
    }
    func updateUIViewController(_ vc: UIActivityViewController, context: Context) {}
}
