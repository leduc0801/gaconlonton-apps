import SwiftUI

struct TxnForm: View {
    enum Mode { case quick, edit(Txn) }
    let mode: Mode
    @EnvironmentObject var store: Store
    @Environment(\.dismiss) private var dismiss
    @State private var kind: Kind = .chi
    @State private var digits = ""
    @State private var categoryID: UUID?
    @State private var walletID: UUID?
    @State private var date = Date()
    @State private var note = ""
    @State private var loaded = false
    @State private var flash = false
    @State private var confirmDelete = false
    @FocusState private var noteFocus: Bool

    private var amount: Int64 { Int64(digits) ?? 0 }
    private var cats: [Category] { store.categories(kind) }
    private var isEdit: Bool { if case .edit = mode { return true } else { return false } }

    var body: some View {
        ScrollView {
            VStack(spacing: 14) {
                Picker("Loại", selection: $kind) {
                    Text("Chi").tag(Kind.chi)
                    Text("Thu").tag(Kind.thu)
                }
                .pickerStyle(.segmented)

                Text(Fmt.money(amount))
                    .font(.system(size: 44, weight: .bold, design: .rounded))
                    .foregroundStyle(kind == .thu ? Color.thuGreen : Color.primary)
                    .lineLimit(1).minimumScaleFactor(0.5)
                    .padding(.top, 4)

                HStack {
                    DatePicker("Ngày", selection: $date, displayedComponents: .date)
                        .labelsHidden()
                        .environment(\.locale, Fmt.vi)
                    Spacer()
                    Menu {
                        ForEach(store.data.wallets) { w in
                            Button(w.name) { walletID = w.id }
                        }
                    } label: {
                        Label(store.wallet(walletID ?? UUID())?.name ?? "Chọn ví", systemImage: "wallet.pass")
                            .font(.subheadline)
                    }
                }

                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 14) {
                    ForEach(cats) { c in
                        Button { categoryID = c.id } label: {
                            VStack(spacing: 6) {
                                CatIcon(category: c, size: 40, filled: c.id == categoryID)
                                    .overlay(Circle().stroke(Color(hex: c.color), lineWidth: c.id == categoryID ? 0 : 1.5))
                                Text(c.name).font(.caption).foregroundStyle(.primary).lineLimit(1).minimumScaleFactor(0.7)
                            }
                        }
                        .buttonStyle(.plain)
                    }
                }

                TextField("Ghi chú", text: $note)
                    .textFieldStyle(.roundedBorder)
                    .focused($noteFocus)
                    .submitLabel(.done)

                if !noteFocus { Keypad(digits: $digits) }

                if isEdit {
                    Button("Xoá khoản này", role: .destructive) { confirmDelete = true }
                        .padding(.top, 4)
                }
            }
            .padding()
        }
        .scrollDismissesKeyboard(.interactively)
        .safeAreaInset(edge: .bottom) {
            Button(action: save) {
                Text(isEdit ? "Lưu thay đổi" : "Lưu").font(.headline).frame(maxWidth: .infinity).padding(.vertical, 8)
            }
            .buttonStyle(.borderedProminent)
            .disabled(amount == 0 || categoryID == nil || walletID == nil)
            .padding(.horizontal)
            .padding(.vertical, 8)
            .background(.bar)
        }
        .navigationTitle(isEdit ? "Sửa khoản" : "Ghi nhanh")
        .toolbar {
            if isEdit {
                ToolbarItem(placement: .cancellationAction) { Button("Huỷ") { dismiss() } }
            }
            ToolbarItemGroup(placement: .keyboard) {
                Spacer()
                Button("Xong") { noteFocus = false }
            }
        }
        .overlay(alignment: .top) {
            if flash {
                Label("Đã lưu", systemImage: "checkmark.circle.fill")
                    .padding(.horizontal, 16).padding(.vertical, 10)
                    .background(.thinMaterial, in: Capsule())
                    .transition(.move(edge: .top).combined(with: .opacity))
            }
        }
        .onAppear(perform: load)
        .onChange(of: kind) { _, k in
            if let c = categoryID, store.category(c)?.kind == k { return }
            categoryID = store.categories(k).first?.id
        }
        .confirmationDialog("Xoá khoản này?", isPresented: $confirmDelete, titleVisibility: .visible) {
            Button("Xoá", role: .destructive) {
                if case .edit(let t) = mode { store.delete([t.id]) }
                dismiss()
            }
        }
    }

    private func load() {
        guard !loaded else { return }
        loaded = true
        switch mode {
        case .quick:
            walletID = store.data.wallets.first?.id
            categoryID = store.categories(.chi).first?.id
            if store.demo { digits = "85000"; note = "Phở sáng" }
        case .edit(let t):
            kind = t.kind; digits = String(t.amount); categoryID = t.categoryID
            walletID = t.walletID; date = t.date; note = t.note
        }
    }

    private func save() {
        guard let c = categoryID, let w = walletID, amount > 0 else { return }
        switch mode {
        case .quick:
            let cal = Calendar.current
            var when = date
            if cal.isDateInToday(date) { when = Date() }
            store.upsert(Txn(date: when, amount: amount, kind: kind, categoryID: c, walletID: w, note: note.trimmingCharacters(in: .whitespaces)))
            digits = ""; note = ""; date = Date(); noteFocus = false
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
            withAnimation { flash = true }
            DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { withAnimation { flash = false } }
        case .edit(let t):
            var n = t
            n.kind = kind; n.amount = amount; n.categoryID = c; n.walletID = w; n.note = note.trimmingCharacters(in: .whitespaces)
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
                    .background(Color(.secondarySystemBackground), in: RoundedRectangle(cornerRadius: 10))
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
