import SwiftUI
import Charts

struct ReportsView: View {
    @EnvironmentObject var store: Store
    @State private var month = Date()
    @State private var year = Date()
    @State private var mode = Int(ProcessInfo.processInfo.environment["THUCHI_REPORT"] ?? "0") ?? 0
    @State private var catKind: Kind = .chi

    var body: some View {
        NavigationStack {
            List {
                Section {
                    Picker(L("Báo cáo", "Reports"), selection: $mode) {
                        Text(L("Tháng", "Month")).tag(0); Text(L("Năm", "Year")).tag(1); Text(L("Danh mục", "Category")).tag(2)
                    }
                    .pickerStyle(.segmented)
                    if mode == 0 || mode == 2 { MonthSwitcher(month: $month) }
                    if mode == 1 { YearSwitcher(year: $year) }
                }
                switch mode {
                case 0: monthReport
                case 1: yearReport
                default: categoryReport
                }
            }
            .hScreen()
            .navigationTitle(L("Báo cáo", "Reports"))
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
        Section(L("Tổng quan", "Overview")) {
            SummaryRow(thu: thu, chi: chi)
            if thu > 0 { row(L("Tỷ lệ để dành", "Savings rate"), Fmt.pct(thu - chi, thu), thu - chi >= 0 ? .thuGreen : .chiRed) }
            row(L("Chi trung bình mỗi ngày", "Average spending per day"), Fmt.money(chi / Int64(daysCounted(month))), .primary)
            if prevChi > 0 {
                let diff = chi - prevChi
                row(L("Chi so với tháng trước", "Spending vs last month"), (diff >= 0 ? "+" : "") + Fmt.pct(diff, prevChi), diff > 0 ? .chiRed : .thuGreen)
            }
        }
        fixedSplit(list)
        topSpend(list)
    }

    @ViewBuilder private func fixedSplit(_ list: [Txn]) -> some View {
        let tf = store.total(list, .thu, fixed: true), tv = store.total(list, .thu, fixed: false)
        let cf = store.total(list, .chi, fixed: true), cv = store.total(list, .chi, fixed: false)
        Section {
            splitRow(L("Thu định kỳ", "Recurring income"), tf, tf + tv, .thuGreen)
            splitRow(L("Thu đột xuất", "One-off income"), tv, tf + tv, .thuGreen)
            splitRow(L("Chi định kỳ", "Recurring spending"), cf, cf + cv, .chiRed)
            splitRow(L("Chi đột xuất", "One-off spending"), cv, cf + cv, .chiRed)
        } header: { Text(L("Định kỳ và đột xuất", "Recurring and one-off")) } footer: {
            Text(L("Định kỳ: khoản đều đặn như lương, tiền nhà, hoá đơn, học phí. Đột xuất: phát sinh không thường xuyên.", "Recurring: regular items such as salary, rent, bills and school fees. One-off: items that come up now and then."))
        }
    }

    private func splitRow(_ t: String, _ v: Int64, _ total: Int64, _ c: Color) -> some View {
        HStack {
            Text(t)
            Spacer()
            Text(Fmt.pct(v, total)).font(.caption).foregroundStyle(.secondary)
            Text(Fmt.plain(v)).bold().foregroundStyle(c).frame(minWidth: 100, alignment: .trailing)
        }
    }

    @ViewBuilder private func topSpend(_ list: [Txn]) -> some View {
        Section(L("Khoản chi lớn nhất", "Largest expenses")) {
            let top = list.filter { $0.kind == .chi && store.counts($0) }.sorted { $0.amount > $1.amount }.prefix(5)
            if top.isEmpty { Text(L("Chưa có khoản chi.", "No spending yet.")).foregroundStyle(.secondary) }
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

    private struct FixPoint: Identifiable { let id = UUID(); let label: String; let kind: String; let value: Double }
    private func fixedMonths(ofYear y: Date) -> [FixPoint] {
        let cal = Calendar.current
        guard let start = cal.dateInterval(of: .year, for: y)?.start else { return [] }
        var out: [FixPoint] = []
        for i in 0..<12 {
            guard let m = cal.date(byAdding: .month, value: i, to: start) else { continue }
            let l = store.txns(inMonth: m)
            out.append(FixPoint(label: "T\(i + 1)", kind: L("Định kỳ", "Recurring"), value: Double(store.total(l, .chi, fixed: true)) / 1_000_000))
            out.append(FixPoint(label: "T\(i + 1)", kind: L("Đột xuất", "One-off"), value: Double(store.total(l, .chi, fixed: false)) / 1_000_000))
        }
        return out
    }

    @ViewBuilder private var yearReport: some View {
        let list = store.txns(inYear: year)
        let thu = store.total(list, .thu), chi = store.total(list, .chi)
        let ms = months(ofYear: year)
        let active = max(1, ms.filter { $0.thu + $0.chi > 0 }.count)
        let prev = store.txns(inYear: Calendar.current.date(byAdding: .year, value: -1, to: year) ?? year)
        let prevChi = store.total(prev, .chi)
        Section(L("Tổng quan năm", "Year overview")) {
            SummaryRow(thu: thu, chi: chi)
            if thu > 0 { row(L("Tỷ lệ để dành", "Savings rate"), Fmt.pct(thu - chi, thu), thu - chi >= 0 ? .thuGreen : .chiRed) }
            row(L("Chi trung bình mỗi tháng", "Average spending per month"), Fmt.money(chi / Int64(active)), .primary)
            if prevChi > 0 {
                let diff = chi - prevChi
                row(L("Chi so với năm trước", "Spending vs last year"), (diff >= 0 ? "+" : "") + Fmt.pct(diff, prevChi), diff > 0 ? .chiRed : .thuGreen)
            }
        }
        Section(L("Thu chi từng tháng (triệu đồng)", "Income and spending by month (million VND)")) {
            barChart(ms)
        }
        fixedSplit(list)
        Section(L("Chi định kỳ và đột xuất từng tháng (triệu đồng)", "Recurring and one-off spending by month (million VND)")) {
            Chart(fixedMonths(ofYear: year)) { p in
                BarMark(x: .value(L("Tháng", "Month"), p.label), y: .value(L("Triệu", "Million"), p.value))
                    .foregroundStyle(by: .value(L("Kiểu", "Kind"), p.kind))
            }
            .chartForegroundStyleScale([L("Định kỳ", "Recurring"): Color(hex: "#8E6CEF"), L("Đột xuất", "One-off"): Color(hex: "#FF9F43")])
            .frame(height: 200)
            .padding(.vertical, 8)
        }
        Section(L("Chi nhiều nhất trong năm", "Top spending this year")) {
            let s = slices(list, .chi, prevList: [])
            let total = s.reduce(0) { $0 + $1.amount }
            if s.isEmpty { Text(L("Chưa có khoản chi.", "No spending yet.")).foregroundStyle(.secondary) }
            ForEach(s.prefix(6)) { it in
                HStack(spacing: 12) {
                    CatIcon(category: it.category, size: 28)
                    Text(it.category?.name ?? L("Không rõ", "Unknown"))
                    Spacer()
                    VStack(alignment: .trailing, spacing: 2) {
                        Text(Fmt.plain(it.amount)).font(.subheadline.weight(.semibold))
                        Text(Fmt.pct(it.amount, total)).font(.caption).foregroundStyle(.secondary)
                    }
                }
            }
        }
        topSpend(list)
        if yearly.count > 1 {
            Section(L("Các năm", "All years")) {
                ForEach(yearly, id: \.0) { y in tripleRow(L("Năm \(y.0)", "\(y.0)"), y.1, y.2) }
            }
        }
    }

    private func barChart(_ t: [MonthPoint]) -> some View {
        Chart(t) { p in
            BarMark(x: .value(L("Tháng", "Month"), p.label), y: .value(L("Triệu", "Million"), Double(p.thu) / 1_000_000))
                .foregroundStyle(by: .value(L("Loại", "Type"), L("Thu", "Income")))
                .position(by: .value(L("Loại", "Type"), L("Thu", "Income")))
            BarMark(x: .value(L("Tháng", "Month"), p.label), y: .value(L("Triệu", "Million"), Double(p.chi) / 1_000_000))
                .foregroundStyle(by: .value(L("Loại", "Type"), L("Chi", "Expense")))
                .position(by: .value(L("Loại", "Type"), L("Chi", "Expense")))
        }
        .chartForegroundStyleScale([L("Thu", "Income"): Color.thuGreen, L("Chi", "Expense"): Color.chiRed])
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
        let cur = store.txns(inMonth: month)
        let prev = store.txns(inMonth: cal.addMonths(-1, to: month))
        let s = slices(cur, catKind, prevList: prev)
        let total = s.reduce(0) { $0 + $1.amount }
        Section {
            Picker(L("Loại", "Type"), selection: $catKind) { Text(L("Chi", "Expense")).tag(Kind.chi); Text(L("Thu", "Income")).tag(Kind.thu) }
                .pickerStyle(.segmented)
            if s.isEmpty {
                Text(L("Chưa có dữ liệu.", "No data yet.")).foregroundStyle(.secondary)
            } else {
                ZStack {
                    Chart(s) { it in
                        SectorMark(angle: .value(L("Số tiền", "Amount"), it.amount), innerRadius: .ratio(0.62), angularInset: 1.5)
                            .foregroundStyle(Color(hex: it.category?.color ?? "#9AA3AE"))
                            .cornerRadius(3)
                    }
                    VStack(spacing: 2) {
                        Text(catKind == .chi ? L("Tổng chi", "Total spending") : L("Tổng thu", "Total income")).font(.caption).foregroundStyle(.secondary)
                        Text(Fmt.short(total)).font(.title2.bold())
                    }
                }
                .frame(height: 230)
                .padding(.vertical, 8)
            }
        }
        if !s.isEmpty {
            Section(L("Chi tiết và so với tháng trước", "Details and change vs last month")) {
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
                Text(it.category?.name ?? L("Không rõ", "Unknown")).font(.subheadline.weight(.semibold))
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
        if it.prev == 0 { return L("mới", "new") }
        let d = it.amount - it.prev
        return (d >= 0 ? "+" : "") + Fmt.pct(d, it.prev)
    }
    private func changeColor(_ it: Slice) -> Color {
        guard it.prev > 0 else { return .secondary }
        let up = it.amount > it.prev
        if catKind == .chi { return up ? .chiRed : .thuGreen }
        return up ? .thuGreen : .chiRed
    }

    // MARK: Các năm
    private var yearly: [(Int, Int64, Int64)] {
        let cal = Calendar.current
        let g = Dictionary(grouping: store.data.txns, by: { cal.component(.year, from: $0.date) })
        return g.keys.sorted(by: >).map { y in (y, store.total(g[y]!, .thu), store.total(g[y]!, .chi)) }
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
            Text(L("Năm \(String(Calendar.current.component(.year, from: year)))", "\(String(Calendar.current.component(.year, from: year)))")).font(.headline)
            Spacer()
            Button { year = Calendar.current.date(byAdding: .year, value: 1, to: year) ?? year } label: { Image(systemName: "chevron.right") }
        }
        .buttonStyle(.borderless)
    }
}
