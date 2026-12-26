import SwiftUI

struct InsightsView: View {
    @EnvironmentObject var store: Store
    @State private var scope: Scope = Scope(rawValue: Int(ProcessInfo.processInfo.environment["LICH_SCOPE"] ?? "0") ?? 0) ?? .day
    @State private var date = Date()
    @State private var editProfile = false
    @State private var school = Int(ProcessInfo.processInfo.environment["LICH_WEST"] ?? "0") ?? 0
    private var c: Calendar { Lunar.vnCalendar }

    var eastSystems: [InsightSystem] { store.data.settings.systems.filter { $0 == .tuVi || $0 == .batTu } }
    var westSystems: [InsightSystem] { store.data.settings.systems.filter { $0 != .tuVi && $0 != .batTu } }

    var body: some View {
        NavigationStack {
            ScrollViewReader { proxy in
            ScrollView {
                VStack(spacing: 14) {
                    Picker("Trường phái", selection: $school) {
                        Text("Á Đông").tag(0)
                        Text("Phương Tây").tag(1)
                    }
                    .pickerStyle(.segmented)
                    Picker("Phạm vi", selection: $scope) {
                        ForEach(Scope.allCases) { Text($0.label).tag($0) }
                    }
                    .pickerStyle(.segmented)
                    dateBar
                    if let p = store.profile {
                        profileChip(p)
                        if school == 0 {
                            let secs = Insights.build(profile: p, date: date, scope: scope, systems: eastSystems)
                            if secs.isEmpty {
                                Text("Bạn đã tắt tử vi và bát tự trong Cài đặt.").font(.subheadline).foregroundStyle(.secondary)
                            } else {
                                Card { ScoreBadge(score: Insights.score(secs), noun: scope.label) }
                                ForEach(secs) { s in sectionCard(s) }
                            }
                        } else if westSystems.isEmpty {
                            Text("Bạn đã tắt cung hoàng đạo, thần số học và chiêm tinh trong Cài đặt.").font(.subheadline).foregroundStyle(.secondary)
                        } else {
                            WesternView(profile: p, date: date, scope: scope, systems: westSystems) { editProfile = true }
                        }
                        Text("Nội dung tổng hợp theo các phương pháp truyền thống và phổ biến, chỉ mang tính tham khảo, không thay cho lời khuyên chuyên môn.")
                            .font(.caption).foregroundStyle(.secondary).multilineTextAlignment(.center).padding(.top, 4)
                    } else {
                        Card {
                            Label("Chưa có hồ sơ", systemImage: "person.crop.circle.badge.plus").font(.headline)
                            Text("Nhập ngày sinh (và giờ sinh nếu biết) để xem lưu ý theo ngày, tháng, năm. Thông tin chỉ lưu trên iPhone của bạn.")
                                .font(.subheadline).foregroundStyle(.secondary)
                            Button("Nhập hồ sơ") { editProfile = true }.buttonStyle(.borderedProminent)
                        }
                    }
                }
                .padding(.horizontal)
                .padding(.bottom, 24)
            }
            .onAppear {
                if let a = ProcessInfo.processInfo.environment["LICH_ANCHOR"], !a.isEmpty {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 1) { proxy.scrollTo(a, anchor: .top) }
                }
            }
            }
            .background(Color(.systemGroupedBackground))
            .navigationTitle("Lưu ý")
            .sheet(isPresented: $editProfile) { ProfileForm() }
        }
    }

    var dateBar: some View {
        HStack {
            Button { step(-1) } label: { Image(systemName: "chevron.left").padding(8) }
            Spacer()
            Button { date = Date() } label: {
                VStack(spacing: 1) {
                    Text(title).font(.headline).foregroundStyle(.primary)
                    Text(subtitle).font(.caption).foregroundStyle(.secondary)
                }
            }
            Spacer()
            Button { step(1) } label: { Image(systemName: "chevron.right").padding(8) }
        }
    }

    var title: String {
        let comps = c.dateComponents([.day, .month, .year], from: date)
        switch scope {
        case .day: return Fmt.full(date)
        case .month: return "Tháng \(comps.month!), \(comps.year!)"
        case .year: return "Năm \(comps.year!)"
        }
    }
    var subtitle: String {
        switch scope {
        case .day:
            let l = Lunar.lunar(date)
            return "\(l.day) \(l.monthName.lowercased()) năm \(l.yearName)"
        case .month:
            let l = Lunar.lunar(Insights.mid(date))
            return "Khoảng \(l.monthName.lowercased()) âm lịch"
        case .year:
            return "Năm \(Lunar.name(Lunar.yearCanChi(c.component(.year, from: date)))) (từ Tết âm lịch)"
        }
    }

    func step(_ n: Int) {
        let comp: Calendar.Component = scope == .day ? .day : scope == .month ? .month : .year
        date = c.date(byAdding: comp, value: n, to: date) ?? date
    }

    func profileChip(_ p: Profile) -> some View {
        let tuoi = Lunar.name(p.yearCanChi)
        return Button { editProfile = true } label: {
            HStack(spacing: 10) {
                Image(systemName: "person.crop.circle.fill").font(.title2).foregroundStyle(Theme.accent)
                VStack(alignment: .leading, spacing: 1) {
                    Text(p.displayName.capitalized).font(.subheadline.weight(.semibold)).foregroundStyle(.primary)
                    Text("\(p.solarText) · tuổi \(tuoi) · \(Astro.signs[Astro.sunSign(p.birthMoment)]) · số \(Numerology.lifePath(p))")
                        .font(.caption).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.8)
                }
                Spacer()
                Image(systemName: "pencil").foregroundStyle(.secondary)
            }
            .padding(12)
            .background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        }
    }

    func sectionCard(_ s: InsightSection) -> some View {
        Card {
            HStack(spacing: 8) {
                Image(systemName: s.system.icon).foregroundStyle(Theme.gold)
                Text(s.system.title).font(.caption.weight(.semibold)).foregroundStyle(.secondary).textCase(.uppercase)
            }
            Text(s.headline).font(.headline).fixedSize(horizontal: false, vertical: true)
            ForEach(s.lines) { line in
                HStack(alignment: .top, spacing: 8) {
                    ToneDot(tone: line.tone)
                    Text(line.text).font(.subheadline).fixedSize(horizontal: false, vertical: true)
                }
            }
        }
    }
}

/// Chọn ngày tốt cho một việc trong tháng.
struct GoodDaysView: View {
    @EnvironmentObject var store: Store
    @Environment(\.dismiss) var dismiss
    @State private var task = 0
    @State private var month = Date()
    @State private var avoidTamNuong = true
    private var c: Calendar { Lunar.vnCalendar }

    static let tasks: [(String, Set<Int>)] = [
        ("Cưới hỏi", [4, 8, 10]),
        ("Khai trương", [2, 8, 10]),
        ("Động thổ, sửa nhà", [3, 4, 8]),
        ("Về nhà mới", [4, 8, 10]),
        ("Xuất hành, đi xa", [0, 8, 10]),
        ("Ký kết, giao dịch", [2, 4, 8]),
        ("Mua xe, tài sản", [2, 4, 8])
    ]

    var results: [Date] {
        let (ms, _) = Insights.monthRange(month)
        let s = max(ms, c.startOfDay(for: Date()))
        let e = c.date(byAdding: .day, value: -1, to: c.date(byAdding: .month, value: 2, to: ms)!)!
        let tuoi = store.profile?.yearCanChi.chi
        let okTruc = Self.tasks[task].1
        var r: [Date] = []
        var d = s
        let today = c.startOfDay(for: Date())
        while d <= e {
            let dn = Lunar.jd(d)
            let cc = Lunar.dayCanChi(dn)
            let l = Lunar.lunar(dayNumber: dn)
            let ok = Lunar.hoangDao(lunarMonth: l.month, dayChi: cc.chi).good
                && okTruc.contains(Lunar.trucIndex(dn))
                && !(tuoi.map { Texts.chiRel(cc.chi, $0) == .xung } ?? false)
                && !(avoidTamNuong && [3, 5, 7, 13, 14, 18, 22, 23, 27].contains(l.day))
            if ok && d >= today { r.append(d) }
            d = c.date(byAdding: .day, value: 1, to: d)!
        }
        return r
    }

    var body: some View {
        NavigationStack {
            List {
                Section {
                    Picker("Việc", selection: $task) {
                        ForEach(Self.tasks.indices, id: \.self) { Text(Self.tasks[$0].0).tag($0) }
                    }
                    HStack {
                        Button { month = c.date(byAdding: .month, value: -1, to: month)! } label: { Image(systemName: "chevron.left") }
                            .buttonStyle(.borderless)
                        Spacer()
                        let comps = c.dateComponents([.month, .year], from: month)
                        Text("Tháng \(comps.month!)/\(String(comps.year!)) và tháng sau").font(.headline)
                        Spacer()
                        Button { month = c.date(byAdding: .month, value: 1, to: month)! } label: { Image(systemName: "chevron.right") }
                            .buttonStyle(.borderless)
                    }
                    Toggle("Tránh Tam nương, Nguyệt kỵ", isOn: $avoidTamNuong)
                } footer: {
                    Text(store.profile == nil
                         ? "Ngày hoàng đạo, trực hợp việc. Nhập hồ sơ để loại thêm ngày xung tuổi."
                         : "Ngày hoàng đạo, trực hợp việc, không xung tuổi \(Lunar.name(store.profile!.yearCanChi)).")
                }
                Section("Ngày phù hợp") {
                    let r = results
                    if r.isEmpty {
                        Text("Không có ngày phù hợp trong hai tháng này. Thử tháng khác.").foregroundStyle(.secondary)
                    }
                    ForEach(r, id: \.self) { d in
                        let dn = Lunar.jd(d)
                        let l = Lunar.lunar(dayNumber: dn)
                        let cc = Lunar.dayCanChi(dn)
                        VStack(alignment: .leading, spacing: 3) {
                            HStack {
                                Text(Fmt.full(d)).font(.subheadline.weight(.semibold))
                                Spacer()
                                Text("\(l.day)/\(l.month) âm").font(.subheadline).foregroundStyle(.secondary)
                            }
                            Text("Ngày \(Lunar.name(cc)) · \(Lunar.hoangDao(lunarMonth: l.month, dayChi: cc.chi).name) · Trực \(Lunar.truc[Lunar.trucIndex(dn)])")
                                .font(.caption).foregroundStyle(.secondary)
                            Text("Giờ tốt: " + Lunar.gioHoangDao(dayChi: cc.chi).prefix(4).map { "\(Lunar.chi[$0]) \(Lunar.gioRange($0))" }.joined(separator: ", "))
                                .font(.caption).foregroundStyle(Theme.good)
                        }
                        .padding(.vertical, 2)
                    }
                }
                Section {
                    Text("Cách chọn theo lịch vạn niên phổ biến, mang tính tham khảo.").font(.caption).foregroundStyle(.secondary)
                }
            }
            .navigationTitle("Chọn ngày tốt")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { Button("Xong") { dismiss() } }
        }
    }
}
