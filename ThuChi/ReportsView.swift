import SwiftUI
import Charts

struct ReportsView: View {
    @EnvironmentObject var store: Store
    @State private var month = Date()
    @State private var year = Date()
    @State private var mode = Int(ProcessInfo.processInfo.environment["THUCHI_REPORT"] ?? "0") ?? 0
    @State private var catKind: Kind = .chi
    @State private var catByYear = false

    var body: some View {
        NavigationStack {
            List {
                Section {
                    Picker("Báo cáo", selection: $mode) {
                        Text("Tháng").tag(0); Text("Năm").tag(1); Text("Danh mục").tag(2); Text("Xu hướng").tag(3)
                    }
                    .pickerStyle(.segmented)
                    if mode == 0 || (mode == 2 && !catByYear) { MonthSwitcher(month: $month) }
                    if mode == 1 || (mode == 2 && catByYear) { YearSwitcher(year: $year) }
                }
                switch mode {
                case 0: monthReport
                case 1: yearReport
                case 2: categoryReport
                default: trendReport
                }
            }
            .navigationTitle("Báo cáo")
        }
    }

    private func row(_ t: String, _ v: String, _ c: Color) -> some View {
        HStack { Text(t); Spacer(); Text(v).bold().foregroundStyle(c) }
    }

    // MARK: Tháng
    @ViewBuilder private var monthReport: some View {
        let list = store.txns(inMonth: month)
        let thu = store.total(list, .thu), chi = store.total(list, .chi)
        let prevChi = store.total(store.txns(inMonth: Calendar.current.addMonths(-1, to: month)), .chi)
        Section("Tổng quan") {
            SummaryRow(thu: thu, chi: chi)
            if thu > 0 { row("Tỷ lệ để dành", Fmt.pct(thu - chi, thu), thu - chi >= 0 ? .thuGreen : .chiRed) }
            row("Chi trung bình mỗi ngày", Fmt.money(chi / Int64(daysCounted(month))), .primary)
            if prevChi > 0 {
                let diff = chi - prevChi
                row("Chi so với tháng trước", (diff >= 0 ? "+" : "") + Fmt.pct(diff, prevChi), diff > 0 ? .chiRed : .thuGreen)
            }
        }
        topSpend(list)
        Section("Số dư ví (đến nay)") {
            ForEach(store.data.wallets) { w in
                row(w.name, Fmt.money(store.balance(w)), store.balance(w) < 0 ? .chiRed : .primary)
            }
        }
    }

    @ViewBuilder private func topSpend(_ list: [Txn]) -> some View {
        Section("Khoản chi lớn nhất") {
            let top = list.filter { $0.kind == .chi && store.counts($0) }.sorted { $0.amount > $1.amount }.prefix(5)
            if top.isEmpty { Text("Chưa có khoản chi.").foregroundStyle(.secondary) }
            ForEach(Array(top)) { TxnRow(t: $0) }
        }
    }

    private func daysCounted(_ m: Date) -> Int {
        let cal = Calendar.current
        if cal.isDate(m, equalTo: Date(), toGranularity: .month) { return cal.component(.day, from: Date()) }
        return cal.range(of: .day, in: .month, for: m)?.count ?? 30
    }

    // MARK: Năm
    private struct MonthPoint: Identifiable { let id: Date; let label: String; let thu: Int64; let chi: Int64 }

    private func months(ofYear y: Date) -> [MonthPoint] {
        let cal = Calendar.current
        guard let start = cal.dateInterval(of: .year, for: y)?.start else { return [] }
        return (0..<12).compactMap { i in
            guard let m = cal.date(byAdding: .month, value: i, to: start) else { return nil }
            let l = store.txns(inMonth: m)
            return MonthPoint(id: m, label: "T\(i + 1)", thu: store.total(l, .thu), chi: store.total(l, .chi))
        }
    }

    @ViewBuilder private var yearReport: some View {
        let list = store.txns(inYear: year)
        let thu = store.total(list, .thu), chi = store.total(list, .chi)
        let ms = months(ofYear: year)
        let active = max(1, ms.filter { $0.thu + $0.chi > 0 }.count)
        let prev = store.txns(inYear: Calendar.current.date(byAdding: .year, value: -1, to: year) ?? year)
        let prevChi = store.total(prev, .chi)
        Section("Tổng quan năm") {
            SummaryRow(thu: thu, chi: chi)
            if thu > 0 { row("Tỷ lệ để dành", Fmt.pct(thu - chi, thu), thu - chi >= 0 ? .thuGreen : .chiRed) }
            row("Chi trung bình mỗi tháng", Fmt.money(chi / Int64(active)), .primary)
            if prevChi > 0 {
                let diff = chi - prevChi
                row("Chi so với năm trước", (diff >= 0 ? "+" : "") + Fmt.pct(diff, prevChi), diff > 0 ? .chiRed : .thuGreen)
            }
        }
        Section("Thu chi từng tháng (triệu đồng)") {
            barChart(ms)
        }
        Section("Chi nhiều nhất trong năm") {
            let s = slices(list, .chi, prevList: [])
            let total = s.reduce(0) { $0 + $1.amount }
            if s.isEmpty { Text("Chưa có khoản chi.").foregroundStyle(.secondary) }
            ForEach(s.prefix(6)) { it in
                HStack(spacing: 12) {
                    CatIcon(category: it.category, size: 28)
                    Text(it.category?.name ?? "Không rõ")
                    Spacer()
                    VStack(alignment: .trailing, spacing: 2) {
                        Text(Fmt.plain(it.amount)).font(.subheadline.weight(.semibold))
                        Text(Fmt.pct(it.amount, total)).font(.caption).foregroundStyle(.secondary)
                    }
                }
            }
        }
        topSpend(list)
    }

    private func barChart(_ t: [MonthPoint]) -> some View {
        Chart(t) { p in
            BarMark(x: .value("Tháng", p.label), y: .value("Triệu", Double(p.thu) / 1_000_000))
                .foregroundStyle(by: .value("Loại", "Thu"))
                .position(by: .value("Loại", "Thu"))
            BarMark(x: .value("Tháng", p.label), y: .value("Triệu", Double(p.chi) / 1_000_000))
                .foregroundStyle(by: .value("Loại", "Chi"))
                .position(by: .value("Loại", "Chi"))
        }
        .chartForegroundStyleScale(["Thu": Color.thuGreen, "Chi": Color.chiRed])
        .frame(height: 230)
        .padding(.vertical, 8)
    }

    // MARK: Danh mục
    private struct Slice: Identifiable {
        let id: UUID; let category: Category?; let amount: Int64; let prev: Int64; let subs: [(String, Int64)]
    }

    private func slices(_ cur: [Txn], _ k: Kind, prevList: [Txn]) -> [Slice] {
        let a = cur.filter { $0.kind == k && store.counts($0) }
        let b = prevList.filter { $0.kind == k && store.counts($0) }
        let byCat = Dictionary(grouping: a, by: { $0.categoryID })
        let prevSum = Dictionary(grouping: b, by: { $0.categoryID }).mapValues { $0.reduce(0) { $0 + $1.amount } }
        return byCat.map { id, txs in
            let subMap = Dictionary(grouping: txs, by: { $0.sub ?? "" }).mapValues { $0.reduce(Int64(0)) { $0 + $1.amount } }
            let subs = subMap.filter { !$0.key.isEmpty }.sorted { $0.value > $1.value }.map { ($0.key, $0.value) }
            return Slice(id: id, category: store.category(id), amount: txs.reduce(0) { $0 + $1.amount }, prev: prevSum[id] ?? 0, subs: subs)
        }
        .sorted { $0.amount > $1.amount }
    }

    @ViewBuilder private var categoryReport: some View {
        let cal = Calendar.current
        let cur = catByYear ? store.txns(inYear: year) : store.txns(inMonth: month)
        let prev = catByYear ? store.txns(inYear: cal.date(byAdding: .year, value: -1, to: year) ?? year)
                             : store.txns(inMonth: cal.addMonths(-1, to: month))
        let s = slices(cur, catKind, prevList: prev)
        let total = s.reduce(0) { $0 + $1.amount }
        Section {
            Picker("Kỳ", selection: $catByYear) { Text("Theo tháng").tag(false); Text("Theo năm").tag(true) }
                .pickerStyle(.segmented)
            Picker("Loại", selection: $catKind) { Text("Chi").tag(Kind.chi); Text("Thu").tag(Kind.thu) }
                .pickerStyle(.segmented)
            if s.isEmpty {
                Text("Chưa có dữ liệu.").foregroundStyle(.secondary)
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
            Section(catByYear ? "Chi tiết và so với năm trước" : "Chi tiết và so với tháng trước") {
                ForEach(s) { it in
                    if it.subs.isEmpty {
                        sliceRow(it, total)
                    } else {
                        DisclosureGroup {
                            ForEach(it.subs, id: \.0) { sname, v in
                                HStack { Text(sname).font(.subheadline); Spacer(); Text(Fmt.plain(v)).font(.subheadline).foregroundStyle(.secondary) }
                            }
                        } label: { sliceRow(it, total) }
                    }
                }
            }
        }
    }

    private func sliceRow(_ it: Slice, _ total: Int64) -> some View {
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
    private var trend: [MonthPoint] {
        let cal = Calendar.current
        return (0..<12).reversed().map { back in
            let m = cal.addMonths(-back, to: Date())
            let l = store.txns(inMonth: m)
            return MonthPoint(id: m, label: "T\(cal.component(.month, from: m))", thu: store.total(l, .thu), chi: store.total(l, .chi))
        }
    }

    private var yearly: [(Int, Int64, Int64)] {
        let cal = Calendar.current
        let g = Dictionary(grouping: store.data.txns, by: { cal.component(.year, from: $0.date) })
        return g.keys.sorted(by: >).map { y in (y, store.total(g[y]!, .thu), store.total(g[y]!, .chi)) }
    }

    @ViewBuilder private var trendReport: some View {
        let t = trend
        Section("12 tháng gần nhất (triệu đồng)") { barChart(t) }
        Section("Theo tháng") {
            ForEach(t.reversed()) { p in tripleRow(Fmt.monthTitle(p.id), p.thu, p.chi) }
        }
        if yearly.count > 1 {
            Section("Theo năm") {
                ForEach(yearly, id: \.0) { y in tripleRow("Năm \(y.0)", y.1, y.2) }
            }
        }
    }

    private func tripleRow(_ title: String, _ thu: Int64, _ chi: Int64) -> some View {
        HStack {
            Text(title).font(.subheadline)
            Spacer()
            VStack(alignment: .trailing, spacing: 2) {
                Text("+" + Fmt.plain(thu)).font(.caption).foregroundStyle(Color.thuGreen)
                Text("-" + Fmt.plain(chi)).font(.caption).foregroundStyle(Color.chiRed)
            }
            Text(Fmt.short(thu - chi)).font(.subheadline.bold()).frame(width: 80, alignment: .trailing)
        }
    }
}

struct YearSwitcher: View {
    @Binding var year: Date
    var body: some View {
        HStack {
            Button { year = Calendar.current.date(byAdding: .year, value: -1, to: year) ?? year } label: { Image(systemName: "chevron.left") }
            Spacer()
            Text("Năm \(String(Calendar.current.component(.year, from: year)))").font(.headline)
            Spacer()
            Button { year = Calendar.current.date(byAdding: .year, value: 1, to: year) ?? year } label: { Image(systemName: "chevron.right") }
        }
        .buttonStyle(.borderless)
    }
}
