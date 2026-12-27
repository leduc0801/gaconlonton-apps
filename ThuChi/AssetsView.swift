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
                        Text("Tài sản ròng").font(.caption).foregroundStyle(.secondary)
                        Text(Fmt.money(a - d)).font(.system(size: 30, weight: .bold, design: .rounded))
                            .foregroundStyle(a - d < 0 ? Color.chiRed : Color.primary)
                            .lineLimit(1).minimumScaleFactor(0.5)
                        HStack {
                            VStack { Text("Tài sản").font(.caption).foregroundStyle(.secondary); Text(Fmt.plain(a)).font(.subheadline.bold()).foregroundStyle(Color.thuGreen) }
                                .frame(maxWidth: .infinity)
                            VStack { Text("Nợ").font(.caption).foregroundStyle(.secondary); Text(Fmt.plain(d)).font(.subheadline.bold()).foregroundStyle(Color.chiRed) }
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
                    Button { adding = true } label: { Label("Thêm ví, tiết kiệm, đầu tư, nhà đất, xe hoặc khoản vay", systemImage: "plus.circle") }
                } footer: {
                    Text("Gửi tiết kiệm, trả nợ, cho vay: dùng \"Chuyển tiền\" ở tab Ghi. Giá trị đầu tư thay đổi: mở khoản đó và bấm Cập nhật số dư.")
                }
                Section("Tài sản ròng 12 tháng (triệu đồng)") {
                    Chart(trend) { p in
                        LineMark(x: .value("Tháng", p.label), y: .value("Triệu", p.value))
                        PointMark(x: .value("Tháng", p.label), y: .value("Triệu", p.value))
                    }
                    .frame(height: 180)
                    .padding(.vertical, 8)
                }
            }
            .hScreen()
            .navigationTitle("Tài sản")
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
                Text(b < 0 ? "Còn nợ " + Fmt.plain(-b) : Fmt.plain(b)).font(.subheadline.weight(.semibold)).foregroundStyle(b < 0 ? Color.chiRed : Color.primary)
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
                TextField("Tên (ví dụ Ví MoMo, Sổ tiết kiệm, Căn hộ, Ô tô, Vay mua nhà)", text: $name)
                Picker("Loại", selection: $type) { ForEach(WalletType.allCases) { Text($0.title).tag($0) } }
                HStack {
                    Text(type.isLiability ? "Số tiền đang nợ" : (type == .property ? "Giá trị ước tính" : "Số dư hiện có"))
                    Spacer()
                    TextField("0", value: $amount, format: .number.locale(Fmt.vi))
                        .keyboardType(.numberPad).multilineTextAlignment(.trailing)
                }
            } footer: {
                Text(type.isLiability ? "Khoản nợ được trừ vào tài sản ròng. Mỗi lần trả nợ, dùng Chuyển tiền từ tài khoản sang khoản vay này."
                                      : (type == .property ? "Nhà đất, ô tô, xe máy... ghi theo giá trị ước tính, được cộng vào tài sản ròng. Khi giá thay đổi, mở tài sản này và bấm Cập nhật giá trị. Không tính vào thu chi."
                                                           : "Số dư hiện có là số tiền đang có, dùng làm số dư đầu."))
            }
        }
        .hScreen()
        .navigationTitle("Thêm mới")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .cancellationAction) { Button("Huỷ") { dismiss() } }
            ToolbarItem(placement: .confirmationAction) {
                Button("Lưu") {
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
                    HStack { Text(w.kindOf == .property ? "Giá trị hiện tại" : "Số dư hiện tại"); Spacer(); Text(Fmt.money(store.balance(w))).bold() }
                    TextField("Tên", text: nameBinding)
                    Picker("Loại", selection: typeBinding) { ForEach(WalletType.allCases) { Text($0.title).tag($0) } }
                    HStack {
                        Text("Số dư đầu")
                        Spacer()
                        TextField("0", value: openingBinding, format: .number.locale(Fmt.vi))
                            .keyboardType(.numbersAndPunctuation).multilineTextAlignment(.trailing)
                    }
                    Button(w.kindOf == .property ? "Cập nhật giá trị" : "Cập nhật số dư thực tế") { newBalance = store.balance(w); showAdjust = true }
                }
                Section("Gần đây") {
                    let recent = store.data.txns.filter { $0.walletID == walletID }.sorted { $0.date > $1.date }.prefix(30)
                    if recent.isEmpty { Text("Chưa có khoản nào.").foregroundStyle(.secondary) }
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
                        Button("Xoá ví này", role: .destructive) { confirmDelete = true }
                    } footer: { Text("Các khoản của ví này sẽ chuyển sang ví đầu tiên còn lại.") }
                }
            }
            .hScreen()
            .navigationTitle(w.name)
            .navigationBarTitleDisplayMode(.inline)
            .onDisappear { store.save() }
            .alert("Số dư thực tế", isPresented: $showAdjust) {
                TextField("Số dư", value: $newBalance, format: .number.locale(Fmt.vi)).keyboardType(.numbersAndPunctuation)
                Button("Cập nhật") { if let v = newBalance { store.adjust(w, to: v) } }
                Button("Huỷ", role: .cancel) {}
            } message: { Text("App ghi một khoản điều chỉnh, không tính vào thu chi.") }
            .confirmationDialog("Xoá \(w.name)?", isPresented: $confirmDelete, titleVisibility: .visible) {
                Button("Xoá", role: .destructive) { store.deleteWallet(walletID); dismiss() }
            }
            .sheet(item: $editing) { t in NavigationStack { TxnForm(mode: .edit(t)) }.environmentObject(store) }
        } else {
            Text("Ví đã bị xoá.").foregroundStyle(.secondary)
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
