import SwiftUI
import Charts

struct ReportsView: View {
    @EnvironmentObject var store: Store
    @State private var month = Date()
    @State private var mode = Int(ProcessInfo.processInfo.environment["THUCHI_REPORT"] ?? "0") ?? 0
    @State private var catKind: Kind = .chi

    var body: some View {
        NavigationStack {
            List {
                Section {
                    Picker("Báo cáo", selection: $mode) {
                        Text("Tháng").tag(0); Text("Danh mục").tag(1); Text("Xu hướng").tag(2)
                    }
                    .pickerStyle(.segmented)
                    if mode != 2 { MonthSwitcher(month: $month) }
                }
                switch mode {
                case 0: monthReport
                case 1: categoryReport
                default: trendReport
                }
            }
            .navigationTitle("Báo cáo")
        }
    }

    // MARK: Tháng
    @ViewBuilder private var monthReport: some View {
        let list = store.txns(inMonth: month)
        let thu = store.total(list, .thu), chi = store.total(list, .chi)
        let prev = store.txns(inMonth: Calendar.current.addMonths(-1, to: month))
        let prevChi = store.total(prev, .chi)
        Section("Tổng quan") {
            SummaryRow(thu: thu, chi: chi)
            if thu > 0 {
                row("Tỷ lệ để dành", Fmt.pct(thu - chi, thu), thu - chi >= 0 ? .thuGreen : .chiRed)
            }
            row("Chi trung bình mỗi ngày", Fmt.money(chi / Int64(daysCounted(month))), .primary)
            if prevChi > 0 {
                let diff = chi - prevChi
                row("So với tháng trước", (diff >= 0 ? "+" : "") + Fmt.pct(diff, prevChi), diff > 0 ? .chiRed : .thuGreen)
            }
        }
        Section("Khoản chi lớn nhất") {
            let top = list.filter { $0.kind == .chi }.sorted { $0.amount > $1.amount }.prefix(5)
            if top.isEmpty { Text("Chưa có khoản chi.").foregroundStyle(.secondary) }
            ForEach(Array(top)) { TxnRow(t: $0) }
        }
        Section("Số dư ví (đến nay)") {
            ForEach(store.data.wallets) { w in
                row(w.name, Fmt.money(store.balance(w)), store.balance(w) < 0 ? .chiRed : .primary)
            }
        }
    }

    private func daysCounted(_ m: Date) -> Int {
        let cal = Calendar.current
        if cal.isDate(m, equalTo: Date(), toGranularity: .month) { return cal.component(.day, from: Date()) }
        return cal.range(of: .day, in: .month, for: m)?.count ?? 30
    }

    private func row(_ t: String, _ v: String, _ c: Color) -> some View {
        HStack { Text(t); Spacer(); Text(v).bold().foregroundStyle(c) }
    }

    // MARK: Danh mục
    private struct Slice: Identifiable { let id: UUID; let category: Category?; let amount: Int64; let prev: Int64 }

    private func slices(_ k: Kind) -> [Slice] {
        let cur = store.txns(inMonth: month).filter { $0.kind == k }
        let prev = store.txns(inMonth: Calendar.current.addMonths(-1, to: month)).filter { $0.kind == k }
        let a = Dictionary(grouping: cur, by: { $0.categoryID }).mapValues { $0.reduce(0) { $0 + $1.amount } }
        let b = Dictionary(grouping: prev, by: { $0.categoryID }).mapValues { $0.reduce(0) { $0 + $1.amount } }
        return a.map { Slice(id: $0.key, category: store.category($0.key), amount: $0.value, prev: b[$0.key] ?? 0) }
            .sorted { $0.amount > $1.amount }
    }

    @ViewBuilder private var categoryReport: some View {
        let s = slices(catKind)
        let total = s.reduce(0) { $0 + $1.amount }
        Section {
            Picker("Loại", selection: $catKind) { Text("Chi").tag(Kind.chi); Text("Thu").tag(Kind.thu) }
                .pickerStyle(.segmented)
            if s.isEmpty {
                Text("Chưa có dữ liệu tháng này.").foregroundStyle(.secondary)
            } else {
                ZStack {
                    Chart(s) { it in
                        SectorMark(angle: .value("Số tiền", it.amount), innerRadius: .ratio(0.62), angularInset: 1.5)
                            .foregroundStyle(Color(hex: it.category?.color ?? "#9AA3AE"))
                            .cornerRadius(3)
                    }
                    VStack(spacing: 2) {
                        Text(catKind == .chi ? "Tổng chi" : "Tổng thu").font(.caption).foregroundStyle(.secondary)
                        Text(Fmt.short(total)).font(.title2.bold())
                    }
                }
                .frame(height: 230)
                .padding(.vertical, 8)
            }
        }
        if !s.isEmpty {
            Section("Chi tiết và so với tháng trước") {
                ForEach(s) { it in
                    HStack(spacing: 12) {
                        CatIcon(category: it.category, size: 30)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(it.category?.name ?? "Không rõ").font(.subheadline.weight(.semibold))
                            Text(Fmt.pct(it.amount, total)).font(.caption).foregroundStyle(.secondary)
                        }
                        Spacer()
                        VStack(alignment: .trailing, spacing: 2) {
                            Text(Fmt.plain(it.amount)).font(.subheadline.weight(.semibold))
                            Text(change(it)).font(.caption).foregroundStyle(changeColor(it))
                        }
                    }
                }
            }
        }
    }

    private func change(_ it: Slice) -> String {
        if it.prev == 0 { return "mới" }
        let d = it.amount - it.prev
        return (d >= 0 ? "+" : "") + Fmt.pct(d, it.prev)
    }
    private func changeColor(_ it: Slice) -> Color {
        guard it.prev > 0 else { return .secondary }
        let up = it.amount > it.prev
        if catKind == .chi { return up ? .chiRed : .thuGreen }
        return up ? .thuGreen : .chiRed
    }

    // MARK: Xu hướng
    private struct MonthPoint: Identifiable { let id: Date; let label: String; let thu: Int64; let chi: Int64 }

    private var trend: [MonthPoint] {
        let cal = Calendar.current
        return (0..<12).reversed().map { back in
            let m = cal.addMonths(-back, to: Date())
            let l = store.txns(inMonth: m)
            return MonthPoint(id: m, label: "T\(cal.component(.month, from: m))", thu: store.total(l, .thu), chi: store.total(l, .chi))
        }
    }

    @ViewBuilder private var trendReport: some View {
        let t = trend
        Section("12 tháng gần nhất (triệu đồng)") {
            Chart(t) { p in
                BarMark(x: .value("Tháng", p.label), y: .value("Triệu", Double(p.thu) / 1_000_000))
                    .foregroundStyle(by: .value("Loại", "Thu"))
                    .position(by: .value("Loại", "Thu"))
                BarMark(x: .value("Tháng", p.label), y: .value("Triệu", Double(p.chi) / 1_000_000))
                    .foregroundStyle(by: .value("Loại", "Chi"))
                    .position(by: .value("Loại", "Chi"))
            }
            .chartForegroundStyleScale(["Thu": Color.thuGreen, "Chi": Color.chiRed])
            .frame(height: 240)
            .padding(.vertical, 8)
        }
        Section("Theo tháng") {
            ForEach(t.reversed()) { p in
                HStack {
                    Text(Fmt.monthTitle(p.id)).font(.subheadline)
                    Spacer()
                    VStack(alignment: .trailing, spacing: 2) {
                        Text("+" + Fmt.plain(p.thu)).font(.caption).foregroundStyle(Color.thuGreen)
                        Text("-" + Fmt.plain(p.chi)).font(.caption).foregroundStyle(Color.chiRed)
                    }
                    Text(Fmt.short(p.thu - p.chi)).font(.subheadline.bold()).frame(width: 80, alignment: .trailing)
                }
            }
        }
    }
}
