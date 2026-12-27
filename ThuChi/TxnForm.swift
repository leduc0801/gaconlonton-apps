import SwiftUI

struct TxnForm: View {
    enum Mode { case quick, edit(Txn) }
    enum Pane: Hashable { case chi, thu, chuyen }
    let mode: Mode
    @EnvironmentObject var store: Store
    @Environment(\.dismiss) private var dismiss
    @State private var pane: Pane = .chi
    @State private var digits = ""
    @State private var categoryID: UUID?
    @State private var walletID: UUID?
    @State private var toWalletID: UUID?
    @State private var date = Date()
    @State private var note = ""
    @State private var sub = ""
    @State private var repeatFreq: Freq?
    @State private var fixedChoice: Bool?          // nil = theo danh mục
    @State private var loaded = false
    @State private var flash = false
    @State private var confirmDelete = false
    @State private var showAllCats = false
    @FocusState private var noteFocus: Bool

    private var kind: Kind { pane == .thu ? .thu : .chi }
    private var amount: Int64 { Int64(digits) ?? 0 }
    private var cats: [Category] { store.gridCategories(kind) }
    /// Lưới chỉ hiện 7 danh mục hay dùng + ô L("Tất cả", "All"); danh mục đang chọn luôn có mặt.
    private var gridCats: [Category] {
        if cats.count <= 8 { return cats }
        var list = Array(cats.prefix(7))
        if !list.isEmpty, let id = categoryID, !list.contains(where: { $0.id == id }), let c = store.category(id) { list[list.count - 1] = c }
        return list
    }
    private var subList: [String] { categoryID.flatMap { store.category($0) }.map { store.subs(of: $0) } ?? [] }
    private var editing: Txn? { if case .edit(let t) = mode { return t } else { return nil } }
    private var isEdit: Bool { editing != nil }
    private var isTransferEdit: Bool { editing?.transfer == true }
    private var effectiveFixed: Bool {
        if repeatFreq != nil { return true }
        return fixedChoice ?? (categoryID.flatMap { store.category($0)?.fixed } ?? false)
    }
    private var canSave: Bool {
        guard amount > 0, walletID != nil else { return false }
        if pane == .chuyen { return isTransferEdit || (toWalletID != nil && toWalletID != walletID) }
        return categoryID != nil
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 12) {
                if !isEdit { quickPicks }

                if !isTransferEdit {
                    Picker(L("Loại", "Type"), selection: $pane) {
                        Text(L("Chi", "Expense")).tag(Pane.chi)
                        Text(L("Thu", "Income")).tag(Pane.thu)
                        if !isEdit && store.data.wallets.count > 1 { Text(L("Chuyển tiền", "Transfer")).tag(Pane.chuyen) }
                    }
                    .pickerStyle(.segmented)
                }

                Text(Fmt.money(amount))
                    .font(.system(size: 38, weight: .bold, design: .rounded))
                    .foregroundStyle(pane == .thu ? Color.thuGreen : Color.hInk)
                    .lineLimit(1).minimumScaleFactor(0.5)
                    .padding(.top, 2)

                HStack {
                    DatePicker(L("Ngày", "Date"), selection: $date, displayedComponents: .date)
                        .labelsHidden()
                        .environment(\.locale, Fmt.dl)
                    Spacer()
                    if !isTransferEdit { walletMenu(pane == .chuyen ? L("Từ ví", "From wallet") : nil, $walletID) }
                }

                if pane == .chuyen && !isTransferEdit {
                    HStack {
                        Image(systemName: "arrow.down").foregroundStyle(.secondary)
                        Spacer()
                        walletMenu(L("Đến ví", "To wallet"), $toWalletID)
                    }
                    Text(L("Dùng khi rút tiền, gửi tiết kiệm, đầu tư, trả nợ, cho vay. Không tính vào thu chi, chỉ đổi số dư.", "Use it for cash withdrawals, savings, investing, paying off loans or lending. It only changes balances and is not counted as income or spending."))
                        .font(.caption).foregroundStyle(.secondary).frame(maxWidth: .infinity, alignment: .leading)
                } else if !isTransferEdit {
                    categoryGrid
                    if !subList.isEmpty { subChips }
                }

                HStack(spacing: 8) {
                    TextField(L("Ghi chú", "Note"), text: $note)
                        .textFieldStyle(.roundedBorder)
                        .focused($noteFocus)
                        .submitLabel(.done)
                    if pane != .chuyen && !isTransferEdit { fixedChip }
                    if !isEdit && pane != .chuyen { repeatMenu }
                }

                if !noteFocus { Keypad(digits: $digits) }

                if isEdit {
                    Button(L("Xoá khoản này", "Delete this entry"), role: .destructive) { confirmDelete = true }
                        .padding(.top, 4)
                }
            }
            .padding()
        }
        .scrollDismissesKeyboard(.interactively)
        .hScreen()
        .safeAreaInset(edge: .bottom) {
            Button(action: save) {
                Text(isEdit ? L("Lưu thay đổi", "Save changes") : (pane == .chuyen ? L("Chuyển", "Transfer") : L("Lưu", "Save")))
            }
            .buttonStyle(HButtonStyle())
            .disabled(!canSave)
            .opacity(canSave ? 1 : 0.45)
            .padding(.horizontal)
            .padding(.vertical, 8)
            .background(Color.hBg)
        }
        .navigationTitle(isEdit ? L("Sửa khoản", "Edit entry") : "Ghi nhanh")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            if isEdit {
                ToolbarItem(placement: .cancellationAction) { Button(L("Huỷ", "Cancel")) { dismiss() } }
            }
            ToolbarItemGroup(placement: .keyboard) {
                Spacer()
                Button(L("Xong", "Done")) { noteFocus = false }
            }
        }
        .overlay(alignment: .top) {
            if flash {
                Label(L("Đã lưu", "Saved"), systemImage: "checkmark.circle.fill")
                    .padding(.horizontal, 16).padding(.vertical, 10)
                    .background(.thinMaterial, in: Capsule())
                    .transition(.move(edge: .top).combined(with: .opacity))
            }
        }
        .onAppear(perform: load)
        .onChange(of: pane) { _, p in
            guard p != .chuyen else { return }
            let k: Kind = p == .thu ? .thu : .chi
            if let c = categoryID, store.category(c)?.kind == k { return }
            categoryID = store.gridCategories(k).first?.id
            sub = ""
        }
        .confirmationDialog(isTransferEdit ? L("Xoá cả hai phía của lần chuyển ví?", "Delete both sides of this transfer?") : L("Xoá khoản này?", "Delete this entry?"), isPresented: $confirmDelete, titleVisibility: .visible) {
            Button(L("Xoá", "Delete"), role: .destructive) {
                if let t = editing { store.delete([t.id]) }
                dismiss()
            }
        }
    }

    // MARK: phần nhỏ
    @ViewBuilder private var quickPicks: some View {
        let picks = store.quickPicks()
        if !picks.isEmpty {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(picks) { q in
                        Button { apply(q) } label: {
                            HStack(spacing: 6) {
                                CatIcon(category: store.category(q.categoryID), size: 22)
                                Text((q.sub.isEmpty ? (store.category(q.categoryID)?.name ?? "") : q.sub) + " " + Fmt.short(q.amount))
                                    .font(.subheadline)
                            }
                            .padding(.horizontal, 10).padding(.vertical, 6)
                            .background(Color.hPaper, in: Capsule())
                            .overlay(Capsule().stroke(Color.hLine, lineWidth: 1))
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
    }

    private var categoryGrid: some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 10) {
            ForEach(gridCats) { c in
                Button { pick(c.id) } label: { catTile(c, selected: c.id == categoryID) }
                    .buttonStyle(.plain)
            }
            if cats.count > 8 {
                Button { showAllCats = true } label: {
                    VStack(spacing: 6) {
                        ZStack {
                            Circle().stroke(Color.secondary.opacity(0.5), lineWidth: 1.5)
                            Image(systemName: "square.grid.2x2").foregroundStyle(.secondary)
                        }
                        .frame(width: 40, height: 40)
                        Text(L("Tất cả", "All")).font(.caption).foregroundStyle(.secondary)
                    }
                }
                .buttonStyle(.plain)
            }
        }
        .sheet(isPresented: $showAllCats) {
            NavigationStack {
                ScrollView {
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 14) {
                        ForEach(cats) { c in
                            Button { pick(c.id); showAllCats = false } label: { catTile(c, selected: c.id == categoryID) }
                                .buttonStyle(.plain)
                        }
                    }
                    .padding()
                }
                .navigationTitle(kind == .chi ? L("Danh mục chi", "Spending categories") : L("Danh mục thu", "Income categories"))
                .navigationBarTitleDisplayMode(.inline)
                .toolbar { ToolbarItem(placement: .cancellationAction) { Button(L("Đóng", "Close")) { showAllCats = false } } }
            }
            .presentationDetents([.medium, .large])
        }
    }

    private func pick(_ id: UUID) { if categoryID != id { sub = ""; fixedChoice = nil }; categoryID = id }

    private func catTile(_ c: Category, selected: Bool) -> some View {
        VStack(spacing: 6) {
            CatIcon(category: c, size: 40, filled: selected)
                .overlay(Circle().stroke(Color(hex: c.color), lineWidth: selected ? 0 : 1.5))
            Text(c.name).font(.caption).foregroundStyle(.primary).lineLimit(1).minimumScaleFactor(0.7)
        }
    }

    private var subChips: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(subList, id: \.self) { sname in
                    Button { sub = (sub == sname ? "" : sname) } label: {
                        Text(sname).font(.subheadline)
                            .padding(.horizontal, 12).padding(.vertical, 6)
                            .foregroundStyle(sub == sname ? Color.white : Color.primary)
                            .background(sub == sname ? Color.hAccent : Color.hPaper, in: Capsule())
                            .overlay(Capsule().stroke(sub == sname ? Color.clear : Color.hLine, lineWidth: 1))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private func walletMenu(_ label: String?, _ sel: Binding<UUID?>) -> some View {
        Menu {
            ForEach(WalletType.allCases) { t in
                let ws = store.wallets(t)
                if !ws.isEmpty {
                    Section(t.title) { ForEach(ws) { w in Button(w.name) { sel.wrappedValue = w.id } } }
                }
            }
        } label: {
            Label((label.map { $0 + ": " } ?? "") + store.walletName(sel.wrappedValue), systemImage: "wallet.pass")
                .font(.subheadline)
        }
    }

    private var fixedChip: some View {
        Button { fixedChoice = !effectiveFixed } label: {
            Text(effectiveFixed ? L("Định kỳ", "Recurring") : L("Đột xuất", "One-off"))
                .font(.subheadline)
                .padding(.horizontal, 10).padding(.vertical, 6)
                .foregroundStyle(effectiveFixed ? Color.white : Color.primary)
                .background(effectiveFixed ? Color.hAmber : Color.hPaper, in: Capsule())
                .overlay(Capsule().stroke(effectiveFixed ? Color.clear : Color.hLine, lineWidth: 1))
        }
        .buttonStyle(.plain)
        .disabled(repeatFreq != nil)
    }

    private var repeatMenu: some View {
        Menu {
            Button(L("Không lặp lại", "Don't repeat")) { repeatFreq = nil }
            ForEach(Freq.allCases) { f in Button(f.title) { repeatFreq = f } }
        } label: {
            Image(systemName: "repeat")
                .font(.subheadline)
                .padding(8)
                .background(repeatFreq == nil ? Color.hPaper : Color.hAmberTint, in: Circle())
                .overlay(Circle().stroke(Color.hLine, lineWidth: 1))
                .foregroundStyle(repeatFreq == nil ? Color.secondary : Color.accentColor)
        }
    }

    private func load() {
        guard !loaded else { return }
        loaded = true
        switch mode {
        case .quick:
            walletID = store.data.wallets.first?.id
            toWalletID = store.data.wallets.dropFirst().first?.id
            categoryID = store.gridCategories(.chi).first?.id
            if store.demo { digits = "50000"; sub = L("Cà phê", "Coffee") }
            if store.demo, ProcessInfo.processInfo.environment["THUCHI_PANE"] == "2" { pane = .chuyen; digits = "2000000"; sub = "" }
        case .edit(let t):
            pane = t.transfer == true ? .chuyen : (t.kind == .thu ? .thu : .chi)
            digits = String(t.amount); categoryID = t.categoryID
            walletID = t.walletID; date = t.date; note = t.note; sub = t.sub ?? ""; fixedChoice = t.fixed
        }
    }

    private func apply(_ q: Store.Quick) {
        categoryID = q.categoryID; sub = q.sub; digits = String(q.amount); fixedChoice = nil
        pane = q.kind == .thu ? .thu : .chi
    }

    private func save() {
        guard canSave, let w = walletID else { return }
        let cleanNote = note.trimmingCharacters(in: .whitespaces)
        switch mode {
        case .quick:
            var when = date
            if Calendar.current.isDateInToday(date) { when = Date() }
            if pane == .chuyen, let to = toWalletID {
                store.saveTransfer(from: w, to: to, amount: amount, date: when, note: cleanNote)
            } else if let c = categoryID {
                let catFixed = store.category(c)?.fixed ?? false
                store.upsert(Txn(date: when, amount: amount, kind: kind, categoryID: c, walletID: w, note: cleanNote,
                                 sub: sub.isEmpty ? nil : sub, fixed: effectiveFixed == catFixed ? nil : effectiveFixed))
                if let f = repeatFreq {
                    store.addRecurring(Recurring(kind: kind, amount: amount, categoryID: c, sub: sub.isEmpty ? nil : sub,
                                                 walletID: w, note: cleanNote, freq: f, next: f.next(when)))
                }
            }
            digits = ""; note = ""; sub = ""; repeatFreq = nil; fixedChoice = nil; date = Date(); noteFocus = false
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
            withAnimation { flash = true }
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { withAnimation { flash = false } }
        case .edit(let t):
            var n = t
            n.amount = amount; n.note = cleanNote
            if !isTransferEdit, let c = categoryID {
                n.kind = kind; n.categoryID = c; n.walletID = w; n.sub = sub.isEmpty ? nil : sub
                let catFixed = store.category(c)?.fixed ?? false
                n.fixed = effectiveFixed == catFixed ? nil : effectiveFixed
            }
            if !Calendar.current.isDate(t.date, inSameDayAs: date) { n.date = date }
            store.upsert(n)
            dismiss()
        }
    }
}

struct Keypad: View {
    @Binding var digits: String
    private let keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0", "⌫"]
    var body: some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 3), spacing: 8) {
            ForEach(keys, id: \.self) { k in
                Button { press(k) } label: {
                    Group {
                        if k == "⌫" { Image(systemName: "delete.left") } else { Text(k) }
                    }
                    .font(.title3.weight(.semibold))
                    .frame(maxWidth: .infinity, minHeight: 40)
                    .background(Color.hPaper, in: RoundedRectangle(cornerRadius: 10))
                    .overlay(RoundedRectangle(cornerRadius: 10).stroke(Color.hLine, lineWidth: 1))
                }
                .buttonStyle(.plain)
            }
        }
    }
    private func press(_ k: String) {
        if k == "⌫" { if !digits.isEmpty { digits.removeLast() }; return }
        if digits.isEmpty && k.hasPrefix("0") { return }
        if digits.count + k.count > 13 { return }
        digits += k
    }
}
