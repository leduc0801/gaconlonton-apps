import SwiftUI

struct LedgerView: View {
    @EnvironmentObject var store: Store
    @State private var month = Date()
    @State private var query = ""
    @State private var editing: Txn?

    private struct DayGroup: Identifiable { let id: Date; let items: [Txn] }

    private var list: [Txn] {
        let q = ImportParser.norm(query)
        if q.isEmpty { return store.txns(inMonth: month) }
        return store.data.txns.filter { t in
            ImportParser.norm(t.note).contains(q) || ImportParser.norm(store.label(t)).contains(q)
        }
    }
    private var groups: [DayGroup] {
        let cal = Calendar.current
        let d = Dictionary(grouping: list) { cal.startOfDay(for: $0.date) }
        return d.keys.sorted(by: >).map { DayGroup(id: $0, items: d[$0]!.sorted { $0.date > $1.date }) }
    }

    var body: some View {
        NavigationStack {
            List {
                if query.isEmpty {
                    Section {
                        MonthSwitcher(month: $month)
                        SummaryRow(thu: store.total(list, .thu), chi: store.total(list, .chi))
                        if let b = store.budgetStatus(month) { BudgetBar(spent: b.spent, limit: b.limit, month: month) }
                    }
                    if store.data.txns.isEmpty {
                        Section {
                            Label(L("Ghi khoản đầu tiên ở tab Ghi. Bấm khoản hay ghi để ghi lại chỉ một chạm.", "Add your first entry on the Add tab. Tap a frequent entry to record it again with one tap."), systemImage: "square.and.pencil")
                            Label(L("Đang dùng sổ thu chi khác? Xuất Excel rồi nạp ở Cài đặt.", "Using another money app? Export to Excel and import it in Settings."), systemImage: "square.and.arrow.down")
                        } header: { Text(L("Bắt đầu", "Get started")) }
                        .font(.subheadline)
                    }
                }
                ForEach(groups.prefix(400)) { g in
                    Section {
                        ForEach(g.items) { t in
                            TxnRow(t: t)
                                .contentShape(Rectangle())
                                .onTapGesture { editing = t }
                        }
                        .onDelete { idx in store.delete(idx.map { g.items[$0].id }) }
                    } header: {
                        HStack {
                            Text(dayTitle(g.id))
                            Spacer()
                            let net = store.total(g.items, .thu) - store.total(g.items, .chi)
                            Text((net >= 0 ? "+" : "") + Fmt.plain(net))
                        }
                    }
                }
                if groups.isEmpty {
                    Text(query.isEmpty ? L("Chưa có ghi chép trong tháng này.", "No entries this month.") : L("Không tìm thấy khoản nào.", "No matching entries."))
                        .foregroundStyle(.secondary)
                }
            }
            .hScreen()
            .searchable(text: $query, prompt: L("Tìm ghi chú, danh mục", "Search notes, categories"))
            .navigationTitle(L("Sổ thu chi", "Money book"))
            .sheet(item: $editing) { t in
                NavigationStack { TxnForm(mode: .edit(t)) }
                    .environmentObject(store)
            }
        }
    }

    private func dayTitle(_ d: Date) -> String {
        let s = query.isEmpty ? Fmt.day.string(from: d) : Fmt.day.string(from: d) + "/" + String(Calendar.current.component(.year, from: d))
        return s.prefix(1).uppercased() + s.dropFirst()
    }
}

struct TxnRow: View {
    @EnvironmentObject var store: Store
    let t: Txn
    var body: some View {
        let c = store.category(t.categoryID)
        HStack(spacing: 12) {
            CatIcon(category: c)
            VStack(alignment: .leading, spacing: 2) {
                Text(store.label(t)).font(.subheadline.weight(.semibold)).lineLimit(1)
                Text((t.note.isEmpty ? (store.wallet(t.walletID)?.name ?? "") : t.note) + (t.transfer != true && store.isFixed(t) ? L(" · Định kỳ", " · Recurring") : ""))
                    .font(.caption).foregroundStyle(.secondary).lineLimit(1)
            }
            Spacer()
            Text(Fmt.signed(t.amount, t.kind))
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(t.transfer == true ? Color.secondary : (t.kind == .thu ? Color.thuGreen : Color.primary))
        }
    }
}

struct BudgetBar: View {
    let spent: Int64, limit: Int64, month: Date
    var body: some View {
        let ratio = min(1.0, Double(spent) / Double(max(limit, 1)))
        let over = spent > limit
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text(L("Ngân sách tháng", "Monthly budget")).font(.caption).foregroundStyle(.secondary)
                Spacer()
                Text(over ? L("Vượt ", "Over by ") + Fmt.plain(spent - limit) : L("Còn ", "Left ") + Fmt.plain(limit - spent) + perDay)
                    .font(.caption.weight(.semibold)).foregroundStyle(over ? Color.chiRed : Color.secondary)
            }
            ProgressView(value: ratio)
                .tint(over ? Color.chiRed : (ratio > 0.85 ? Color.hAmber : Color.thuGreen))
        }
    }
    private var perDay: String {
        let cal = Calendar.current
        guard cal.isDate(month, equalTo: Date(), toGranularity: .month),
              let days = cal.range(of: .day, in: .month, for: month)?.count else { return "" }
        let left = days - cal.component(.day, from: Date()) + 1
        guard left > 0, limit > spent else { return "" }
        return " · " + Fmt.short((limit - spent) / Int64(left)) + L("/ngày", "/day")
    }
}
