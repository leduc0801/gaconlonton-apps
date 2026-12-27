import SwiftUI
import Charts

/// Tài sản: số dư hiện tại của từng ví, tiền gửi, đầu tư, cho vay, khoản vay, và tài sản ròng.
struct AssetsView: View {
    @EnvironmentObject var store: Store
    @State private var adding = false

    private struct Point: Identifiable { let id: Date; let label: String; let value: Double }
    private var trend: [Point] {
        let cal = Calendar.current
        return (0..<12).reversed().map { back in
            let m = cal.addMonths(-back, to: Date())
            let end = cal.addMonths(1, to: m)
            let (a, d) = store.assetsAndDebts(at: end)
            return Point(id: m, label: "T\(cal.component(.month, from: m))", value: Double(a - d) / 1_000_000)
        }
    }

    var body: some View {
        NavigationStack {
            List {
                let ad = store.assetsAndDebts()
                let a = ad.0, d = ad.1
                Section {
                    VStack(spacing: 6) {
                        Text(L("Tài sản ròng", "Net worth")).font(.caption).foregroundStyle(.secondary)
                        Text(Fmt.money(a - d)).font(.system(size: 30, weight: .bold, design: .rounded))
                            .foregroundStyle(a - d < 0 ? Color.chiRed : Color.primary)
                            .lineLimit(1).minimumScaleFactor(0.5)
                        HStack {
                            VStack { Text(L("Tài sản", "Assets")).font(.caption).foregroundStyle(.secondary); Text(Fmt.plain(a)).font(.subheadline.bold()).foregroundStyle(Color.thuGreen) }
                                .frame(maxWidth: .infinity)
                            VStack { Text(L("Nợ", "Debts")).font(.caption).foregroundStyle(.secondary); Text(Fmt.plain(d)).font(.subheadline.bold()).foregroundStyle(Color.chiRed) }
                                .frame(maxWidth: .infinity)
                        }
                        .padding(.top, 4)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 6)
                }
                ForEach(WalletType.allCases) { t in
                    let ws = store.wallets(t)
                    if !ws.isEmpty {
                        Section {
                            ForEach(ws) { w in
                                NavigationLink { WalletDetail(walletID: w.id) } label: { walletRow(w) }
                            }
                        } header: {
                            HStack {
                                Text(t.title)
                                Spacer()
                                let sum = ws.reduce(Int64(0)) { $0 + store.balance($1) }
                                Text(Fmt.plain(t.isLiability ? -sum : sum))
                            }
                        }
                    }
                }
                Section {
                    Button { adding = true } label: { Label(L("Thêm ví, tiết kiệm, đầu tư, nhà đất, xe hoặc khoản vay", "Add a wallet, savings, investment, property, vehicle or loan"), systemImage: "plus.circle") }
                } footer: {
                    Text(L("Gửi tiết kiệm, trả nợ, cho vay: dùng \"Chuyển tiền\" ở tab Ghi. Giá trị đầu tư thay đổi: mở khoản đó và bấm Cập nhật số dư.", "Saving, paying off a loan or lending money: use \"Transfer\" on the Add tab. When an investment changes in value, open it and tap Update balance."))
                }
                Section(L("Tài sản ròng 12 tháng (triệu đồng)", "Net worth, last 12 months (million VND)")) {
                    Chart(trend) { p in
                        LineMark(x: .value(L("Tháng", "Month"), p.label), y: .value(L("Triệu", "Million"), p.value))
                        PointMark(x: .value(L("Tháng", "Month"), p.label), y: .value(L("Triệu", "Million"), p.value))
                    }
                    .frame(height: 180)
                    .padding(.vertical, 8)
                }
            }
            .hScreen()
            .navigationTitle(L("Tài sản", "Assets"))
            .sheet(isPresented: $adding) { NavigationStack { AddWalletView() }.environmentObject(store) }
        }
    }

    private func walletRow(_ w: Wallet) -> some View {
        let b = store.balance(w)
        return HStack(spacing: 12) {
            ZStack {
                Circle().fill(Color.accentColor.opacity(0.14))
                Image(systemName: w.kindOf.symbol).font(.system(size: 14, weight: .semibold)).foregroundStyle(Color.accentColor)
            }
            .frame(width: 32, height: 32)
            Text(w.name)
            Spacer()
            if w.kindOf.isLiability {
                Text(b < 0 ? L("Còn nợ ", "Still owed ") + Fmt.plain(-b) : Fmt.plain(b)).font(.subheadline.weight(.semibold)).foregroundStyle(b < 0 ? Color.chiRed : Color.primary)
            } else {
                Text(Fmt.plain(b)).font(.subheadline.weight(.semibold)).foregroundStyle(b < 0 ? Color.chiRed : Color.primary)
            }
        }
    }
}

struct AddWalletView: View {
    @EnvironmentObject var store: Store
    @Environment(\.dismiss) private var dismiss
    @State private var name = ""
    @State private var type: WalletType = .spend
    @State private var amount: Int64?

    var body: some View {
        Form {
            Section {
                TextField(L("Tên (ví dụ Ví MoMo, Sổ tiết kiệm, Căn hộ, Ô tô, Vay mua nhà)", "Name (e.g. E-wallet, Savings book, Apartment, Car, Mortgage)"), text: $name)
                Picker(L("Loại", "Type"), selection: $type) { ForEach(WalletType.allCases) { Text($0.title).tag($0) } }
                HStack {
                    Text(type.isLiability ? L("Số tiền đang nợ", "Amount owed") : (type == .property ? L("Giá trị ước tính", "Estimated value") : L("Số dư hiện có", "Current balance")))
                    Spacer()
                    TextField("0", value: $amount, format: .number.locale(Fmt.vi))
                        .keyboardType(.numberPad).multilineTextAlignment(.trailing)
                }
            } footer: {
                Text(type.isLiability ? L("Khoản nợ được trừ vào tài sản ròng. Mỗi lần trả nợ, dùng Chuyển tiền từ tài khoản sang khoản vay này.", "Debts are subtracted from your net worth. Each time you pay it down, use Transfer from your account to this loan.")
                                      : (type == .property ? L("Nhà đất, ô tô, xe máy... ghi theo giá trị ước tính, được cộng vào tài sản ròng. Khi giá thay đổi, mở tài sản này và bấm Cập nhật giá trị. Không tính vào thu chi.", "Property, cars, motorbikes... are recorded at their estimated value and added to your net worth. When the value changes, open it and tap Update value. Not counted as income or spending.")
                                                           : L("Số dư hiện có là số tiền đang có, dùng làm số dư đầu.", "The current balance is the money you have now; it becomes the opening balance.")))
            }
        }
        .hScreen()
        .navigationTitle(L("Thêm mới", "Add new"))
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .cancellationAction) { Button(L("Huỷ", "Cancel")) { dismiss() } }
            ToolbarItem(placement: .confirmationAction) {
                Button(L("Lưu", "Save")) {
                    let v = abs(amount ?? 0)
                    _ = store.addWallet(name, type: type, opening: type.isLiability ? -v : v)
                    store.save()
                    dismiss()
                }
                .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty)
            }
        }
    }
}

struct WalletDetail: View {
    let walletID: UUID
    @EnvironmentObject var store: Store
    @Environment(\.dismiss) private var dismiss
    @State private var newBalance: Int64?
    @State private var showAdjust = false
    @State private var confirmDelete = false
    @State private var editing: Txn?

    var body: some View {
        if let w = store.wallet(walletID) {
            List {
                Section {
                    HStack { Text(w.kindOf == .property ? L("Giá trị hiện tại", "Current value") : L("Số dư hiện tại", "Current balance")); Spacer(); Text(Fmt.money(store.balance(w))).bold() }
                    TextField(L("Tên", "Name"), text: nameBinding)
                    Picker(L("Loại", "Type"), selection: typeBinding) { ForEach(WalletType.allCases) { Text($0.title).tag($0) } }
                    HStack {
                        Text(L("Số dư đầu", "Opening balance"))
                        Spacer()
                        TextField("0", value: openingBinding, format: .number.locale(Fmt.vi))
                            .keyboardType(.numbersAndPunctuation).multilineTextAlignment(.trailing)
                    }
                    Button(w.kindOf == .property ? L("Cập nhật giá trị", "Update value") : L("Cập nhật số dư thực tế", "Update actual balance")) { newBalance = store.balance(w); showAdjust = true }
                }
                Section(L("Gần đây", "Recent")) {
                    let recent = store.data.txns.filter { $0.walletID == walletID }.sorted { $0.date > $1.date }.prefix(30)
                    if recent.isEmpty { Text(L("Chưa có khoản nào.", "Nothing here yet.")).foregroundStyle(.secondary) }
                    ForEach(Array(recent)) { t in
                        VStack(alignment: .leading, spacing: 2) {
                            TxnRow(t: t)
                            Text(Fmt.date.string(from: t.date)).font(.caption2).foregroundStyle(.secondary)
                        }
                        .contentShape(Rectangle())
                        .onTapGesture { editing = t }
                    }
                }
                if store.data.wallets.count > 1 {
                    Section {
                        Button(L("Xoá ví này", "Delete this wallet"), role: .destructive) { confirmDelete = true }
                    } footer: { Text(L("Các khoản của ví này sẽ chuyển sang ví đầu tiên còn lại.", "Its entries will move to the first remaining wallet.")) }
                }
            }
            .hScreen()
            .navigationTitle(w.name)
            .navigationBarTitleDisplayMode(.inline)
            .onDisappear { store.save() }
            .alert(L("Số dư thực tế", "Actual balance"), isPresented: $showAdjust) {
                TextField(L("Số dư", "Balance"), value: $newBalance, format: .number.locale(Fmt.vi)).keyboardType(.numbersAndPunctuation)
                Button(L("Cập nhật", "Update")) { if let v = newBalance { store.adjust(w, to: v) } }
                Button(L("Huỷ", "Cancel"), role: .cancel) {}
            } message: { Text(L("App ghi một khoản điều chỉnh, không tính vào thu chi.", "The app records an adjustment that is not counted as income or spending.")) }
            .confirmationDialog(L("Xoá \(w.name)?", "Delete \(w.name)?"), isPresented: $confirmDelete, titleVisibility: .visible) {
                Button(L("Xoá", "Delete"), role: .destructive) { store.deleteWallet(walletID); dismiss() }
            }
            .sheet(item: $editing) { t in NavigationStack { TxnForm(mode: .edit(t)) }.environmentObject(store) }
        } else {
            Text(L("Ví đã bị xoá.", "This wallet was deleted.")).foregroundStyle(.secondary)
        }
    }

    private var nameBinding: Binding<String> {
        Binding(get: { store.wallet(walletID)?.name ?? "" }, set: { v in
            if let i = store.data.wallets.firstIndex(where: { $0.id == walletID }) { store.data.wallets[i].name = v }
        })
    }
    private var typeBinding: Binding<WalletType> {
        Binding(get: { store.wallet(walletID)?.kindOf ?? .spend }, set: { v in
            if let i = store.data.wallets.firstIndex(where: { $0.id == walletID }) { store.data.wallets[i].type = v }
        })
    }
    private var openingBinding: Binding<Int64> {
        Binding(get: { store.wallet(walletID)?.opening ?? 0 }, set: { v in
            if let i = store.data.wallets.firstIndex(where: { $0.id == walletID }) { store.data.wallets[i].opening = v }
        })
    }
}
