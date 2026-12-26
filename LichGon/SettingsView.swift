import SwiftUI
import UserNotifications

struct SettingsView: View {
    @EnvironmentObject var store: Store
    @EnvironmentObject var cal: CalendarService
    @State private var editProfile = false
    @State private var notifStatus: UNAuthorizationStatus = .notDetermined
    @State private var confirmReset = false

    var body: some View {
        NavigationStack {
            Form {
                Section("Hồ sơ") {
                    Button { editProfile = true } label: {
                        HStack {
                            Image(systemName: "person.crop.circle.fill").font(.title2).foregroundStyle(Theme.accent)
                            VStack(alignment: .leading) {
                                Text(store.profile.map { $0.displayName.capitalized } ?? "Chưa có hồ sơ").foregroundStyle(.primary)
                                Text(store.profile?.solarText ?? "Nhập ngày sinh để xem lưu ý").font(.caption).foregroundStyle(.secondary)
                            }
                            Spacer()
                            Image(systemName: "chevron.right").font(.caption).foregroundStyle(.tertiary)
                        }
                    }
                }
                calendarSection
                remindSection
                Section {
                    ForEach(InsightSystem.allCases) { sys in
                        Toggle(isOn: Binding(
                            get: { store.data.settings.systems.contains(sys) },
                            set: { on in
                                var s = store.data.settings.systems.filter { $0 != sys }
                                if on { s.append(sys) }
                                store.data.settings.systems = InsightSystem.allCases.filter { s.contains($0) }
                            })) { Label(sys.title, systemImage: sys.icon) }
                    }
                } header: { Text("Phần lưu ý hiển thị") }
                Section {
                    Label("Dữ liệu của bạn chỉ nằm trên iPhone này", systemImage: "lock.shield.fill")
                        .font(.subheadline.weight(.semibold)).foregroundStyle(Color.hEmeraldDeep)
                    Text("Lịch Gọn không có máy chủ, không có tài khoản và không kết nối Internet. Hồ sơ, ngày giỗ, cài đặt lưu trong app trên máy; lịch Google, Outlook được đọc ngay trên máy và không gửi đi đâu. Không quảng cáo, không theo dõi.")
                        .font(.subheadline).foregroundStyle(Color.hSoft)
                    Button("Xoá toàn bộ dữ liệu trong app", role: .destructive) { confirmReset = true }
                } header: { Text("Quyền riêng tư") }
                Section {
                    LabeledContent("Phiên bản", value: Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0")
                    LabeledContent("Phát triển bởi", value: "gaconlonton")
                }
            }
            .hScreen()
            .navigationTitle("Cài đặt")
            .sheet(isPresented: $editProfile) { ProfileForm() }
            .task { notifStatus = await UNUserNotificationCenter.current().notificationSettings().authorizationStatus }
            .confirmationDialog("Xoá hồ sơ, ngày giỗ và cài đặt trên máy này?", isPresented: $confirmReset, titleVisibility: .visible) {
                Button("Xoá dữ liệu", role: .destructive) {
                    var d = AppData()
                    d.settings.onboarded = true
                    store.data = d
                }
            }
        }
    }

    @ViewBuilder var calendarSection: some View {
        Section {
            if !cal.granted {
                Button("Cho phép truy cập lịch") { Task { await cal.request() } }
                if cal.status == .denied || cal.status == .restricted {
                    Button("Mở Cài đặt iPhone để cấp quyền") {
                        if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }
                    }
                }
            } else if cal.demo {
                Text("Chế độ minh hoạ").foregroundStyle(.secondary)
            } else if cal.calendars.isEmpty {
                Text("Chưa có lịch nào trên iPhone.").foregroundStyle(.secondary)
            } else {
                ForEach(cal.groups, id: \.0) { group in
                    DisclosureGroup(group.0) {
                        ForEach(group.1, id: \.calendarIdentifier) { c in
                            VStack(alignment: .leading, spacing: 4) {
                                Toggle(isOn: Binding(
                                    get: { !store.data.settings.hiddenCalendars.contains(c.calendarIdentifier) },
                                    set: { on in
                                        store.data.settings.hiddenCalendars.removeAll { $0 == c.calendarIdentifier }
                                        if !on { store.data.settings.hiddenCalendars.append(c.calendarIdentifier) }
                                    })) {
                                    HStack { Circle().fill(Color(cgColor: c.cgColor)).frame(width: 10, height: 10); Text(c.title) }
                                }
                                Picker("Loại lịch", selection: Binding(
                                    get: { cal.isWork(c) },
                                    set: { work in
                                        let id = c.calendarIdentifier
                                        store.data.settings.workCalendars.removeAll { $0 == id }
                                        store.data.settings.personalCalendars.removeAll { $0 == id }
                                        if work { store.data.settings.workCalendars.append(id) } else { store.data.settings.personalCalendars.append(id) }
                                    })) {
                                    Text("Cá nhân").tag(false)
                                    Text("Công việc").tag(true)
                                }
                                .pickerStyle(.segmented)
                            }
                        }
                    }
                }
            }
            NavigationLink("Cách thêm lịch Google, Outlook") { CalendarHelpView() }
        } header: { Text("Lịch hiển thị") } footer: {
            Text("Lịch Outlook/Exchange mặc định là lịch công việc. Bạn đổi loại từng lịch ở trên.")
        }
        Section {
            Stepper("Bắt đầu: \(store.data.settings.workStart):00", value: $store.data.settings.workStart, in: 5...12)
            Stepper("Kết thúc: \(store.data.settings.workEnd):00", value: $store.data.settings.workEnd, in: 13...22)
            HStack(spacing: 6) {
                ForEach([2, 3, 4, 5, 6, 7, 1], id: \.self) { w in
                    let on = store.data.settings.workDays.contains(w)
                    Button(w == 1 ? "CN" : "T\(w)") {
                        if on { store.data.settings.workDays.removeAll { $0 == w } } else { store.data.settings.workDays.append(w) }
                    }
                    .font(.caption.weight(.semibold))
                    .frame(maxWidth: .infinity, minHeight: 30)
                    .background(on ? Color.hEmerald : Color.hLine2, in: RoundedRectangle(cornerRadius: 8))
                    .foregroundStyle(on ? .white : Color.hSoft)
                    .buttonStyle(.plain)
                }
            }
            Toggle("Tóm tắt lịch mỗi sáng lúc 7:00", isOn: $store.data.settings.morningSummary)
        } header: { Text("Giờ làm việc") } footer: {
            Text("Dùng để tính giờ bận và giờ trống trong ngày làm việc. Bản tóm tắt buổi sáng được tạo ngay trên máy.")
        }
    }

    var remindSection: some View {
        Section {
            if notifStatus != .authorized && notifStatus != .provisional {
                Button("Bật thông báo nhắc nhở") {
                    Task {
                        _ = await Reminders.requestPermission()
                        notifStatus = await UNUserNotificationCenter.current().notificationSettings().authorizationStatus
                        Reminders.reschedule(store.data)
                    }
                }
            }
            ForEach([(7, "Trước 7 ngày"), (3, "Trước 3 ngày"), (1, "Trước 1 ngày"), (0, "Đúng ngày")], id: \.0) { off, label in
                Toggle(label, isOn: Binding(
                    get: { store.data.settings.remindOffsets.contains(off) },
                    set: { on in
                        var s = store.data.settings.remindOffsets.filter { $0 != off }
                        if on { s.append(off) }
                        store.data.settings.remindOffsets = s.sorted(by: >)
                    }))
            }
            Picker("Giờ nhắc", selection: $store.data.settings.remindHour) {
                ForEach(5...22, id: \.self) { Text("\($0):00").tag($0) }
            }
            Toggle("Nhắc mùng 1 (tối hôm trước)", isOn: $store.data.settings.remindMung1)
            Toggle("Nhắc rằm (tối hôm trước)", isOn: $store.data.settings.remindRam)
        } header: { Text("Nhắc ngày giỗ, ngày âm") }
    }
}

struct CalendarHelpView: View {
    var body: some View {
        List {
            Section("Thêm tài khoản trên iPhone") {
                Text("1. Mở Cài đặt › Ứng dụng › Lịch › Tài khoản lịch (iOS cũ: Cài đặt › Lịch › Tài khoản).")
                Text("2. Chọn Thêm tài khoản › Google, hoặc Microsoft Exchange / Outlook.com cho lịch cơ quan.")
                Text("3. Đăng nhập và bật mục Lịch. Lịch sẽ tự hiện trong app này.")
            }
            Section("Lịch Outlook cơ quan") {
                Text("Một số công ty chỉ cho đồng bộ lịch qua ứng dụng Outlook hoặc thiết bị được quản lý. Nếu không thêm được tài khoản, hãy hỏi bộ phận IT của công ty.")
            }
            Section("Riêng tư") {
                Text("App chỉ đọc lịch ngay trên iPhone, không đăng nhập hay lưu tài khoản của bạn.")
            }
        }
        .hScreen()
        .navigationTitle("Thêm lịch")
        .navigationBarTitleDisplayMode(.inline)
    }
}

struct ProfileForm: View {
    @EnvironmentObject var store: Store
    @Environment(\.dismiss) var dismiss
    @State private var p = Profile()
    @State private var birth = Lunar.vnCalendar.date(from: DateComponents(year: 1990, month: 1, day: 1))!
    @State private var time = Lunar.vnCalendar.date(from: DateComponents(year: 2000, month: 1, day: 1, hour: 12))!

    var body: some View {
        NavigationStack {
            Form {
                ProfileFields(p: $p, birth: $birth, time: $time)
                if store.profile != nil {
                    Section {
                        Button("Xoá hồ sơ", role: .destructive) { store.data.profile = nil; dismiss() }
                    }
                }
            }
            .hScreen()
            .navigationTitle("Hồ sơ của bạn")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Huỷ") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Lưu") { store.data.profile = ProfileFields.merged(p, birth, time); dismiss() }
                }
            }
            .onAppear {
                if let x = store.profile {
                    p = x
                    birth = Lunar.vnCalendar.date(from: DateComponents(year: x.year, month: x.month, day: x.day)) ?? birth
                    time = Lunar.vnCalendar.date(from: DateComponents(year: 2000, month: 1, day: 1, hour: x.hour, minute: x.minute)) ?? time
                }
            }
        }
    }
}

struct ProfileFields: View {
    @Binding var p: Profile
    @Binding var birth: Date
    @Binding var time: Date

    static func merged(_ p: Profile, _ birth: Date, _ time: Date) -> Profile {
        var x = p
        let c = Lunar.vnCalendar.dateComponents([.year, .month, .day], from: birth)
        let t = Lunar.vnCalendar.dateComponents([.hour, .minute], from: time)
        x.year = c.year!; x.month = c.month!; x.day = c.day!
        x.hour = t.hour!; x.minute = t.minute!
        x.name = x.name.trimmingCharacters(in: .whitespaces)
        x.fullName = x.fullName.trimmingCharacters(in: .whitespaces)
        if x.name.isEmpty, let last = x.fullName.split(separator: " ").last { x.name = String(last) }
        return x
    }

    var body: some View {
        Section {
            TextField("Tên gọi (không bắt buộc)", text: $p.name)
            TextField("Họ tên đầy đủ, cho thần số học (không bắt buộc)", text: $p.fullName)
                .textInputAutocapitalization(.words)
            DatePicker("Ngày sinh (dương)", selection: $birth, in: ...Date(), displayedComponents: .date)
                .environment(\.locale, Locale(identifier: "vi_VN"))
            Toggle("Biết giờ sinh", isOn: $p.hasTime)
            if p.hasTime {
                DatePicker("Giờ sinh", selection: $time, displayedComponents: .hourAndMinute)
                    .environment(\.locale, Locale(identifier: "vi_VN"))
            }
            Picker("Giới tính", selection: $p.gender) {
                Text("Không muốn nói").tag(0)
                Text("Nam").tag(1)
                Text("Nữ").tag(2)
            }
        } footer: {
            let l = Lunar.lunar(birth)
            Text("Âm lịch: \(l.day) \(l.monthName.lowercased()) năm \(l.yearName). Giờ sinh giúp tính trụ giờ trong bát tự, giới tính dùng cho sao chiếu mệnh.")
        }
        Section {
            TextField("Nơi sinh (không bắt buộc)", text: $p.place)
            Picker("Múi giờ nơi sinh", selection: $p.tz) {
                ForEach(Array(stride(from: -12.0, through: 14.0, by: 0.5)), id: \.self) { v in
                    Text(v == 7 ? "GMT+7 (Việt Nam)" : String(format: "GMT%@%g", v >= 0 ? "+" : "", v)).tag(v)
                }
            }
        } footer: {
            Text("Thông tin chỉ lưu trên iPhone của bạn.")
        }
    }
}
