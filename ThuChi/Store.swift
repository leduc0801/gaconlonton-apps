import SwiftUI

final class Store: ObservableObject {
    @Published var data: AppData
    let demo: Bool
    private let url: URL

    init() {
        url = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("thuchi.json")
        demo = ProcessInfo.processInfo.environment["THUCHI_DEMO"] != nil
        if demo {
            data = Demo.make()
        } else if let d = try? Data(contentsOf: url), let v = try? JSONDecoder().decode(AppData.self, from: d) {
            data = v
        } else {
            data = AppData(categories: Defaults.categories, wallets: Defaults.wallets, txns: [])
        }
        runRecurring()
    }

    // MARK: định kỳ
    /// Ghi các khoản định kỳ đã tới ngày. Gọi khi mở app.
    func runRecurring() {
        guard var rs = data.recurring, !rs.isEmpty, !demo else { return }
        let now = Date()
        var changed = false
        for i in rs.indices {
            var guardN = 0
            while rs[i].next <= now && guardN < 1000 {
                let r = rs[i]
                if category(r.categoryID) != nil && wallet(r.walletID) != nil {
                    data.txns.append(Txn(date: r.next, amount: r.amount, kind: r.kind, categoryID: r.categoryID, walletID: r.walletID,
                                         note: r.note, sub: r.sub, fixed: true))
                }
                rs[i].next = r.freq.next(r.next)
                guardN += 1; changed = true
            }
        }
        if changed { data.recurring = rs; save() }
    }
    func addRecurring(_ r: Recurring) { data.recurring = (data.recurring ?? []) + [r]; save() }
    func deleteRecurring(_ ids: [UUID]) { data.recurring?.removeAll { ids.contains($0.id) }; save() }

    // MARK: chuyển ví
    func transferCategory(_ k: Kind) -> UUID {
        let id = addCategory(L("Chuyển tiền", "Transfer"), k)
        if let i = data.categories.firstIndex(where: { $0.id == id }) {
            data.categories[i].symbol = "arrow.left.arrow.right"; data.categories[i].color = "#9AA3AE"
        }
        return id
    }
    func saveTransfer(from: UUID, to: UUID, amount: Int64, date: Date, note: String) {
        let a = UUID(), b = UUID()
        data.txns.append(Txn(id: a, date: date, amount: amount, kind: .chi, categoryID: transferCategory(.chi), walletID: from,
                             note: note, transfer: true, pair: b))
        data.txns.append(Txn(id: b, date: date, amount: amount, kind: .thu, categoryID: transferCategory(.thu), walletID: to,
                             note: note, transfer: true, pair: a))
        save()
    }

    func save() {
        guard !demo else { return }
        do {
            let d = try JSONEncoder().encode(data)
            try d.write(to: url, options: [.atomic, .completeFileProtection])
        } catch {
            print("save error", error)
        }
    }

    // MARK: tra cứu
    func category(_ id: UUID) -> Category? { data.categories.first { $0.id == id } }
    func wallet(_ id: UUID) -> Wallet? { data.wallets.first { $0.id == id } }
    func categories(_ k: Kind) -> [Category] { data.categories.filter { $0.kind == k } }

    func txns(inMonth m: Date) -> [Txn] {
        guard let iv = Calendar.current.dateInterval(of: .month, for: m) else { return [] }
        return data.txns.filter { $0.date >= iv.start && $0.date < iv.end }
    }
    func txns(inYear y: Date) -> [Txn] {
        guard let iv = Calendar.current.dateInterval(of: .year, for: y) else { return [] }
        return data.txns.filter { $0.date >= iv.start && $0.date < iv.end }
    }
    /// Có tính vào thu/chi không (bỏ chuyển ví và danh mục người dùng tắt).
    func counts(_ t: Txn) -> Bool {
        if t.transfer == true { return false }
        if let c = category(t.categoryID), c.excluded == true || c.isTransfer { return false }
        return true
    }
    func total(_ list: [Txn], _ k: Kind) -> Int64 { list.filter { $0.kind == k && counts($0) }.reduce(0) { $0 + $1.amount } }
    /// Định kỳ hay đột xuất: theo khoản, nếu chưa chọn thì theo danh mục.
    func isFixed(_ t: Txn) -> Bool { t.fixed ?? category(t.categoryID)?.fixed ?? false }
    func total(_ list: [Txn], _ k: Kind, fixed: Bool) -> Int64 {
        list.filter { $0.kind == k && counts($0) && isFixed($0) == fixed }.reduce(0) { $0 + $1.amount }
    }

    // MARK: tài sản
    func balance(_ w: Wallet, at end: Date) -> Int64 {
        data.txns.filter { $0.walletID == w.id && $0.date < end }.reduce(w.opening) { $0 + ($1.kind == .thu ? $1.amount : -$1.amount) }
    }
    /// (tài sản, nợ) — nợ là số dương.
    func assetsAndDebts(at end: Date? = nil) -> (Int64, Int64) {
        var a: Int64 = 0, d: Int64 = 0
        for w in data.wallets {
            let b = end.map { balance(w, at: $0) } ?? balance(w)
            if b >= 0 { a += b } else { d += -b }
        }
        return (a, d)
    }
    func wallets(_ t: WalletType) -> [Wallet] { data.wallets.filter { $0.kindOf == t } }
    /// Đặt lại số dư thực tế của một ví (ví dụ giá trị đầu tư thay đổi): ghi một khoản điều chỉnh, không tính vào thu chi.
    func adjust(_ w: Wallet, to value: Int64) {
        let diff = value - balance(w)
        guard diff != 0 else { return }
        let k: Kind = diff > 0 ? .thu : .chi
        let cid = addCategory(L("Điều chỉnh số dư", "Balance adjustment"), k)
        if let i = data.categories.firstIndex(where: { $0.id == cid }) {
            data.categories[i].symbol = "slider.horizontal.3"; data.categories[i].color = "#9AA3AE"
        }
        data.txns.append(Txn(date: Date(), amount: abs(diff), kind: k, categoryID: cid, walletID: w.id, note: L("Cập nhật số dư", "Balance update"), transfer: true))
        save()
    }

    /// Danh mục cho lưới Ghi nhanh: bỏ L("Chuyển tiền", "Transfer"), xếp theo số lần dùng 12 tháng gần nhất.
    func gridCategories(_ k: Kind) -> [Category] {
        let since = Date().addingTimeInterval(-365 * 86_400)
        var use: [UUID: Int] = [:]
        for t in data.txns where t.date >= since && t.kind == k { use[t.categoryID, default: 0] += 1 }
        let list = categories(k).filter { !$0.isTransfer }
        return list.enumerated().sorted { a, b in
            let ua = use[a.element.id] ?? 0, ub = use[b.element.id] ?? 0
            return ua != ub ? ua > ub : a.offset < b.offset
        }.map { $0.element }
    }
    /// Hạng mục con của một danh mục, hay dùng trước.
    func subs(of c: Category) -> [String] {
        var use: [String: Int] = [:]
        let since = Date().addingTimeInterval(-365 * 86_400)
        for t in data.txns where t.categoryID == c.id { if let s = t.sub, !s.isEmpty { use[s, default: 0] += t.date >= since ? 3 : 1 } }
        var list = (c.subs ?? []).filter { !$0.isEmpty }
        for k in use.keys where !list.contains(k) { list.append(k) }
        return list.enumerated().sorted { a, b in
            let ua = use[a.element] ?? 0, ub = use[b.element] ?? 0
            return ua != ub ? ua > ub : a.offset < b.offset
        }.map { $0.element }
    }
    struct Quick: Identifiable, Hashable { var id: String { "\(kind.rawValue)|\(categoryID)|\(sub)|\(amount)" }; let kind: Kind; let categoryID: UUID; let sub: String; let amount: Int64 }
    /// Khoản hay ghi trong 90 ngày (cùng danh mục, hạng mục con, số tiền).
    func quickPicks(_ n: Int = 4) -> [Quick] {
        let since = Date().addingTimeInterval(-90 * 86_400)
        var c: [Quick: Int] = [:]
        for t in data.txns where t.date >= since && counts(t) {
            c[Quick(kind: t.kind, categoryID: t.categoryID, sub: t.sub ?? "", amount: t.amount), default: 0] += 1
        }
        return c.filter { $0.value >= 3 }.sorted { $0.value > $1.value }.prefix(n).map { $0.key }
    }
    func label(_ t: Txn) -> String {
        let c = category(t.categoryID)?.name ?? L("Không rõ", "Unknown")
        if let s = t.sub, !s.isEmpty { return c + " · " + s }
        return c
    }
    func balance(_ w: Wallet) -> Int64 {
        data.txns.filter { $0.walletID == w.id }.reduce(w.opening) { $0 + ($1.kind == .thu ? $1.amount : -$1.amount) }
    }

    // MARK: sửa dữ liệu
    func upsert(_ t: Txn) {
        if let i = data.txns.firstIndex(where: { $0.id == t.id }) { data.txns[i] = t } else { data.txns.append(t) }
        if let p = t.pair, let j = data.txns.firstIndex(where: { $0.id == p }) {
            data.txns[j].amount = t.amount; data.txns[j].date = t.date; data.txns[j].note = t.note
        }
        save()
    }
    func delete(_ ids: [UUID]) {
        var s = Set(ids)
        for t in data.txns where s.contains(t.id) { if let p = t.pair { s.insert(p) } }
        data.txns.removeAll { s.contains($0.id) }
        save()
    }
    /// Số đã chi trong tháng so với ngân sách.
    func budgetStatus(_ m: Date) -> (spent: Int64, limit: Int64)? {
        guard let b = data.budget, b > 0 else { return nil }
        return (total(txns(inMonth: m), .chi), b)
    }
    func addCategory(_ name: String, _ k: Kind) -> UUID {
        let n = name.trimmingCharacters(in: .whitespaces)
        if let c = data.categories.first(where: { $0.kind == k && ImportParser.norm($0.name) == ImportParser.norm(n) }) { return c.id }
        let color = Defaults.palette[data.categories.count % Defaults.palette.count]
        let c = Category(name: n, kind: k, symbol: Defaults.symbol(for: n), color: color)
        data.categories.append(c)
        return c.id
    }
    func addWallet(_ name: String, type: WalletType? = nil, opening: Int64 = 0) -> UUID {
        let n = name.trimmingCharacters(in: .whitespaces)
        if let w = data.wallets.first(where: { ImportParser.norm($0.name) == ImportParser.norm(n) }) { return w.id }
        let w = Wallet(name: n, opening: opening, type: type ?? Store.guessType(n))
        data.wallets.append(w)
        return w.id
    }
    /// Xoá danh mục: chuyển các khoản đang dùng sang L("Khác", "Other")/L("Thu khác", "Other income").
    func deleteCategory(_ id: UUID) {
        guard let c = category(id) else { return }
        let others = data.categories.filter { $0.kind == c.kind }
        guard others.count > 1 else { return }
        let fallbackName = c.kind == .chi ? L("Khác", "Other") : L("Thu khác", "Other income")
        var fb = addCategory(fallbackName, c.kind)
        if fb == id { fb = others.first { $0.id != id }!.id }
        for i in data.txns.indices where data.txns[i].categoryID == id { data.txns[i].categoryID = fb }
        data.categories.removeAll { $0.id == id }
        save()
    }
    func deleteWallet(_ id: UUID) {
        guard data.wallets.count > 1, let other = data.wallets.first(where: { $0.id != id }) else { return }
        for i in data.txns.indices where data.txns[i].walletID == id { data.txns[i].walletID = other.id }
        data.wallets.removeAll { $0.id == id }
        save()
    }
    func wipe() {
        data = AppData(categories: Defaults.categories, wallets: Defaults.wallets, txns: [])
        save()
    }
    static func guessType(_ name: String) -> WalletType {
        let s = ImportParser.norm(name)
        if s.contains("tiet kiem") || s.contains("tien gui") { return .saving }
        if s.contains("chung khoan") || s.contains("dau tu") || s.contains("vang") || s.contains("co phieu") { return .invest }
        if s.contains("cho vay") { return .lent }
        if s.contains("vay") || s.contains("tin dung") || s.contains("no ") || s.hasPrefix("no") || s.contains("tra gop") { return .debt }
        let w = Set(s.split(separator: " ").map(String.init))
        if !w.isDisjoint(with: ["nha", "dat", "xe", "oto"]) || s.contains("o to") || s.contains("can ho") || s.contains("chung cu") || s.contains("bat dong san") { return .property }
        return .spend
    }
    func walletName(_ id: UUID?) -> String { id.flatMap { wallet($0)?.name } ?? L("Chọn ví", "Choose a wallet") }

    // MARK: nạp file
    /// map: khoá "kind|tên danh mục trong file" -> danh mục trong app (nil = tạo mới cùng tên)
    /// onlyFileCategories: sau khi nạp, bỏ các danh mục không có khoản nào (để lưới giống sổ cũ).
    func applyImport(_ r: ImportResult, map: [String: UUID], onlyFileCategories: Bool) -> (added: Int, dup: Int) {
        var keys = Set(data.txns.compactMap { $0.importKey })
        var catIDs = map
        var walletIDs: [String: UUID] = [:]
        var added = 0, dup = 0
        let defaultWallet = data.wallets.first?.id ?? addWallet(L("Tiền mặt", "Cash"))
        // Ví "trống" (chưa có khoản nào, số dư đầu 0, ví dụ ví mặc định lúc mới cài) được nhận số dư đầu và loại từ file.
        let usedBefore = Set(data.txns.map { $0.walletID })
        let existingWallets = Set(data.wallets.filter { usedBefore.contains($0.id) || $0.opening != 0 }.map { ImportParser.norm($0.name) })
        for (name, t) in r.walletTypes where !data.wallets.contains(where: { ImportParser.norm($0.name) == ImportParser.norm(name) }) {
            _ = addWallet(name, type: t)
        }
        for p in r.rows where !p.wallet.isEmpty {
            if let w = data.wallets.first(where: { ImportParser.norm($0.name) == ImportParser.norm(p.wallet) }) { walletIDs[p.wallet] = w.id }
        }
        for p in r.rows {
            if keys.contains(p.key) { dup += 1; continue }
            let ck = ImportResult.catKey(p.kind, p.category)
            let cid: UUID
            if let c = catIDs[ck] { cid = c } else { cid = addCategory(p.category, p.kind); catIDs[ck] = cid }
            if !p.sub.isEmpty, let i = data.categories.firstIndex(where: { $0.id == cid }) {
                var subs = data.categories[i].subs ?? []
                if !subs.contains(p.sub) { subs.append(p.sub); data.categories[i].subs = subs }
            }
            var wid = defaultWallet
            if !p.wallet.isEmpty {
                if let w = walletIDs[p.wallet] { wid = w } else { wid = addWallet(p.wallet); walletIDs[p.wallet] = wid }
            }
            data.txns.append(Txn(date: p.date, amount: p.amount, kind: p.kind, categoryID: cid, walletID: wid, note: p.note,
                                 importKey: p.key, sub: p.sub.isEmpty ? nil : p.sub, transfer: p.transfer ? true : nil, fixed: p.fixed))
            keys.insert(p.key)
            added += 1
        }
        // số dư đầu kỳ cho ví mới tạo từ file
        for (name, v) in r.openings where !existingWallets.contains(ImportParser.norm(name)) {
            if let i = data.wallets.firstIndex(where: { ImportParser.norm($0.name) == ImportParser.norm(name) }) { data.wallets[i].opening = v }
        }
        for (name, t) in r.walletTypes where !existingWallets.contains(ImportParser.norm(name)) {
            if let i = data.wallets.firstIndex(where: { ImportParser.norm($0.name) == ImportParser.norm(name) }) { data.wallets[i].type = t }
        }
        for i in data.categories.indices where data.categories[i].isTransfer {
            data.categories[i].symbol = "arrow.left.arrow.right"; data.categories[i].color = "#9AA3AE"
        }
        if onlyFileCategories {
            let used = Set(data.txns.map { $0.categoryID })
            for k in Kind.allCases {
                let keep = data.categories.filter { $0.kind == k && used.contains($0.id) }
                if !keep.isEmpty { data.categories.removeAll { $0.kind == k && !used.contains($0.id) } }
            }
            let usedW = Set(data.txns.map { $0.walletID })
            if data.wallets.contains(where: { usedW.contains($0.id) }) { data.wallets.removeAll { !usedW.contains($0.id) && $0.opening == 0 } }
        }
        save()
        return (added, dup)
    }

    // MARK: xuất Excel
    /// Sheet "Giao dịch" cùng tên cột với bộ nạp (sao lưu và nạp lại được), sheet "Theo tháng" để xem nhanh.
    func exportSheets() -> [XLSXWriter.Sheet] {
        typealias C = XLSXWriter.Cell
        var rows: [[C]] = [(Lang.vi ? ["Ngày", "Giờ", "Loại", "Hạng mục cha", "Hạng mục con", "Ví", "Số tiền", "Diễn giải", "Kiểu"] : ["Date", "Time", "Type", "Parent category", "Category", "Wallet", "Amount", "Note", "Kind"]).map { C.text($0) }]
        for t in data.txns.sorted(by: { $0.date < $1.date }) {
            let type = t.transfer == true ? (t.kind == .thu ? L("Chuyển đến", "Transfer in") : L("Chuyển đi", "Transfer out")) : t.kind.title
            rows.append([.text(Fmt.date.string(from: t.date)), .text(Fmt.time.string(from: t.date)), .text(type),
                         .text(category(t.categoryID)?.name ?? ""), .text(t.sub ?? ""), .text(wallet(t.walletID)?.name ?? ""),
                         .number(t.amount), .text(t.note), .text(t.transfer == true ? "" : (isFixed(t) ? L("Định kỳ", "Recurring") : L("Đột xuất", "One-off")))])
        }
        let cal = Calendar.current
        let byMonth = Dictionary(grouping: data.txns, by: { cal.monthStart($0.date) })
        var months: [[C]] = [[L("Tháng", "Month"), L("Thu", "Income"), L("Chi", "Expense"), L("Còn lại", "Left over"), L("Thu định kỳ", "Recurring income"), L("Thu đột xuất", "One-off income"), L("Chi định kỳ", "Recurring spending"), L("Chi đột xuất", "One-off spending")].map { C.text($0) }]
        for m in byMonth.keys.sorted(by: >) {
            let l = byMonth[m]!
            let thu = total(l, .thu), chi = total(l, .chi)
            months.append([.text(Fmt.monthTitle(m)), .number(thu), .number(chi), .number(thu - chi),
                           .number(total(l, .thu, fixed: true)), .number(total(l, .thu, fixed: false)),
                           .number(total(l, .chi, fixed: true)), .number(total(l, .chi, fixed: false))])
        }
        var wallets: [[C]] = [[L("Ví / tài khoản", "Wallet / account"), L("Loại", "Type"), L("Số dư đầu", "Opening balance"), L("Số dư hiện tại", "Current balance")].map { C.text($0) }]
        for w in data.wallets { wallets.append([.text(w.name), .text(w.kindOf.title), .number(w.opening), .number(balance(w))]) }
        let (a, d) = assetsAndDebts()
        wallets.append([.text(L("Tổng tài sản", "Total assets")), .text(""), .text(""), .number(a)])
        wallets.append([.text(L("Tổng nợ", "Total debts")), .text(""), .text(""), .number(d)])
        wallets.append([.text(L("Tài sản ròng", "Net worth")), .text(""), .text(""), .number(a - d)])
        return [XLSXWriter.Sheet(name: L("Giao dịch", "Transactions"), rows: rows, widths: [12, 7, 11, 20, 20, 18, 14, 30, 10]),
                XLSXWriter.Sheet(name: L("Theo tháng", "By month"), rows: months, widths: [16, 15, 15, 15, 15, 15, 15, 15]),
                XLSXWriter.Sheet(name: L("Tài sản", "Assets"), rows: wallets, widths: [24, 24, 15, 15])]
    }

    func writeExcel() -> URL? {
        let f = DateFormatter(); f.dateFormat = "yyyyMMdd"
        let u = FileManager.default.temporaryDirectory.appendingPathComponent("TaiChinhGon_\(f.string(from: Date())).xlsx")
        do { try XLSXWriter.data(exportSheets()).write(to: u, options: .atomic); return u } catch { return nil }
    }
}

enum Demo {
    /// Dữ liệu minh hoạ cho ảnh chụp màn hình (không lưu).
    static func make() -> AppData {
        let cats = Defaults.categories
        var base = Defaults.wallets
        base[0].opening = 30_000_000; base[1].opening = 20_000_000
        let wallets = base + [Wallet(name: L("Sổ tiết kiệm", "Savings book"), opening: 200_000_000, type: .saving),
                                          Wallet(name: L("Chứng khoán", "Stocks"), opening: 45_000_000, type: .invest),
                                          Wallet(name: L("Căn hộ", "Apartment"), opening: 2_400_000_000, type: .property),
                                          Wallet(name: L("Xe máy", "Motorbike"), opening: 35_000_000, type: .property),
                                          Wallet(name: L("Vay mua nhà", "Mortgage"), opening: -180_000_000, type: .debt),
                                          Wallet(name: L("Thẻ tín dụng", "Credit card"), opening: 0, type: .debt)]
        func cid(_ n: String) -> UUID { cats.first { $0.name == n }!.id }
        var txns: [Txn] = []
        let tchi = UUID(), tthu = UUID()
        let cal = Calendar.current
        let today = cal.startOfDay(for: Date())
        var seed: UInt64 = 42
        func rnd(_ n: Int) -> Int { seed = seed &* 6364136223846793005 &+ 1442695040888963407; return Int((seed >> 33) % UInt64(n)) }
        let daily: [(String, String, String, Int)] = [(L("Ăn uống", "Food & drink"), L("Cà phê", "Coffee"), "", 50), (L("Ăn uống", "Food & drink"), L("Ăn ngoài", "Eating out"), L("Cơm trưa", "Lunch"), 60), (L("Ăn uống", "Food & drink"), L("Cà phê", "Coffee"), "", 50),
                                                      (L("Đi lại", "Transport"), L("Xăng xe", "Fuel"), "", 80), (L("Ăn uống", "Food & drink"), L("Đi chợ/siêu thị", "Groceries"), L("Siêu thị", "Supermarket"), 350), (L("Giải trí & du lịch", "Fun & travel"), L("Vui chơi", "Entertainment"), L("Xem phim", "Movies"), 160),
                                                      (L("Mua sắm", "Shopping"), L("Đồ gia dụng", "Household items"), "", 120), (L("Ăn uống", "Food & drink"), L("Đi chợ/siêu thị", "Groceries"), L("Đi chợ", "Market"), 220)]
        for back in 0..<120 {
            guard let d = cal.date(byAdding: .day, value: -back, to: today) else { continue }
            let n = 1 + rnd(3)
            for _ in 0..<n {
                let it = daily[rnd(daily.count)]
                let amt = it.1 == L("Cà phê", "Coffee") ? 50_000 : Int64(it.3 + rnd(it.3)) * 1000
                txns.append(Txn(date: d.addingTimeInterval(Double(7 * 3600 + rnd(12 * 3600))), amount: amt, kind: .chi,
                                categoryID: cid(it.0), walletID: wallets[rnd(2)].id, note: it.2, sub: it.1.isEmpty ? nil : it.1))
            }
            let dom = cal.component(.day, from: d)
            if dom == 5 { txns.append(Txn(date: d.addingTimeInterval(9 * 3600), amount: 25_000_000, kind: .thu, categoryID: cid(L("Lương", "Salary")), walletID: wallets[1].id, note: L("Lương tháng", "Monthly salary"))) }
            if dom == 10 {
                let a = UUID(), b = UUID()
                txns.append(Txn(id: a, date: d.addingTimeInterval(10 * 3600), amount: 8_000_000, kind: .chi, categoryID: tchi, walletID: wallets[1].id, note: L("Trả góp nhà", "Mortgage payment"), transfer: true, pair: b))
                txns.append(Txn(id: b, date: d.addingTimeInterval(10 * 3600), amount: 8_000_000, kind: .thu, categoryID: tthu, walletID: wallets.first { $0.name == L("Vay mua nhà", "Mortgage") }!.id, note: L("Trả góp nhà", "Mortgage payment"), transfer: true, pair: a))
                txns.append(Txn(date: d.addingTimeInterval(10 * 3600), amount: 3_200_000, kind: .chi, categoryID: cid(L("Nhà & hoá đơn", "Home & bills")), walletID: wallets[1].id, note: L("Lãi vay nhà", "Mortgage interest"), sub: L("Tiền nhà", "Rent")))
            }
            if dom == 15 { txns.append(Txn(date: d.addingTimeInterval(10 * 3600), amount: Int64(800 + rnd(400)) * 1000, kind: .chi, categoryID: cid(L("Nhà & hoá đơn", "Home & bills")), walletID: wallets[1].id, note: "", sub: L("Điện", "Electricity"))) }
            if dom == 20 { txns.append(Txn(date: d.addingTimeInterval(19 * 3600), amount: 1_500_000, kind: .chi, categoryID: cid(L("Con cái", "Children")), walletID: wallets[1].id, note: L("Học vẽ", "Art class"), sub: L("Học phí", "School fees"), fixed: true)) }
            if dom == 25 && back > 30 { txns.append(Txn(date: d.addingTimeInterval(18 * 3600), amount: 500_000, kind: .chi, categoryID: cid(L("Hiếu hỉ & khác", "Gifts & other")), walletID: wallets[0].id, note: L("Đám cưới bạn", "Friend's wedding"), sub: L("Cưới hỏi", "Weddings"))) }
        }
        var cs = cats
        if let i = cs.firstIndex(where: { $0.name == L("Ăn uống", "Food & drink") }) { cs[i].subs = [L("Cà phê", "Coffee"), L("Ăn ngoài", "Eating out"), L("Đi chợ/siêu thị", "Groceries")] }
        cs.append(Category(id: tchi, name: L("Chuyển tiền", "Transfer"), kind: .chi, symbol: "arrow.left.arrow.right", color: "#9AA3AE"))
        cs.append(Category(id: tthu, name: L("Chuyển tiền", "Transfer"), kind: .thu, symbol: "arrow.left.arrow.right", color: "#9AA3AE"))
        var d = AppData(categories: cs, wallets: wallets, txns: txns)
        d.budget = 25_000_000
        d.recurring = [Recurring(kind: .chi, amount: 50_000, categoryID: cid(L("Ăn uống", "Food & drink")), sub: L("Cà phê", "Coffee"), walletID: wallets[0].id, freq: .day, next: today.addingTimeInterval(86_400 + 8 * 3600))]
        return d
    }
}
