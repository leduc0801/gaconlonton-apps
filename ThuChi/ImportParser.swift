import Foundation

struct ParsedTxn {
    var date: Date
    var amount: Int64
    var kind: Kind
    var category: String
    var wallet: String
    var note: String
    var key: String
    var sub: String = ""
    var transfer: Bool = false
    var fixed: Bool? = nil
}

struct ImportResult: Identifiable {
    let id = UUID()
    var fileName: String
    var sheet: String
    var rows: [ParsedTxn]
    var skipped: Int
    var transfers: Int
    var columns: [String]
    var openings: [String: Int64] = [:]   // số dư đầu kỳ theo ví (tên sheet)
    var walletTypes: [String: WalletType] = [:]   // từ sheet Tài sản của file app tự xuất
    var sheets: [String] = []
    static func catKey(_ k: Kind, _ name: String) -> String { k.rawValue + "|" + ImportParser.norm(name) }

    struct SourceCat: Identifiable { var id: String { key }; let key: String; let name: String; let kind: Kind; let count: Int; let total: Int64 }
    var sourceCategories: [SourceCat] {
        var d: [String: SourceCat] = [:]
        for r in rows where !r.transfer {
            let k = ImportResult.catKey(r.kind, r.category)
            let old = d[k]
            d[k] = SourceCat(key: k, name: r.category, kind: r.kind, count: (old?.count ?? 0) + 1, total: (old?.total ?? 0) + r.amount)
        }
        return d.values.sorted { $0.kind == $1.kind ? $0.total > $1.total : $0.kind == .chi }
    }
    var wallets: [String] { Array(Set(rows.map { $0.wallet }.filter { !$0.isEmpty })).sorted() }
    var dateRange: (Date, Date)? {
        guard let a = rows.map({ $0.date }).min(), let b = rows.map({ $0.date }).max() else { return nil }
        return (a, b)
    }
}

/// Nhận diện cột và đọc giao dịch từ bảng tính xuất ra từ app sổ thu chi.
/// Định dạng file xuất của Sổ thu chi MISA chưa được kiểm chứng bằng file thật:
/// bộ đọc tự tìm dòng tiêu đề theo từ khoá (Ngày, Số tiền/Thu/Chi, Hạng mục, Tài khoản, Diễn giải...).
enum ImportParser {
    static func norm(_ s: String) -> String {
        let l = s.lowercased().replacingOccurrences(of: "đ", with: "d")
        let f = l.folding(options: [.diacriticInsensitive], locale: Locale(identifier: "vi_VN"))
        let cleaned = f.map { ch -> Character in (ch.isLetter || ch.isNumber || ch == "/") ? ch : " " }
        return String(cleaned).split(separator: " ").joined(separator: " ")
    }

    struct Cols {
        var date: Int?, time: Int?, amount: Int?, income: Int?, expense: Int?, type: Int?
        var cat: Int?, parentCat: Int?, wallet: Int?, note: Int?, fixed: Int?
        var usable: Bool { date != nil && (amount != nil || income != nil || expense != nil) }
        func describe(_ h: [String]) -> [String] {
            func n(_ i: Int?, _ label: String) -> String? { i.map { "\(label): \(h[$0])" } }
            return [n(date, L("Ngày", "Date")), n(time, L("Giờ", "Time")), n(amount, L("Số tiền", "Amount")), n(income, L("Thu", "Income")), n(expense, L("Chi", "Expense")), n(type, L("Loại", "Type")),
                    n(parentCat, L("Nhóm", "Group")), n(cat, L("Danh mục", "Category")), n(wallet, L("Ví", "Wallet")), n(note, L("Ghi chú", "Note")), n(fixed, L("Kiểu", "Kind"))].compactMap { $0 }
        }
    }

    static func detect(_ h: [String]) -> Cols {
        var c = Cols()
        for (i, raw) in h.enumerated() {
            let s = norm(raw)
            if s.isEmpty { continue }
            let w = Set(s.split(separator: " ").map(String.init))
            if c.date == nil, s == "ngay" || s.hasPrefix("ngay ") || s.contains("thoi gian") || s == "date" { c.date = i; continue }
            if c.time == nil, s == "gio" || s == "time" { c.time = i; continue }
            if c.fixed == nil, s == "kieu" || s == "dinh ky/dot xuat" || s == "dinh ky" || s == "kind" || s == "recurring/one off" { c.fixed = i; continue }
            if c.income == nil, s == "thu" || s == "tien thu" || s == "so tien thu" || s == "khoan thu" || s == "income" { c.income = i; continue }
            if c.expense == nil, s == "chi" || s == "tien chi" || s == "so tien chi" || s == "khoan chi" || s == "expense" { c.expense = i; continue }
            if c.amount == nil, s.contains("so tien") || s == "tien" || s.contains("gia tri") || s == "amount" || s.hasPrefix("so tien") { c.amount = i; continue }
            if c.type == nil, w.contains("loai") || s == "thu/chi" || s == "thu chi" || s == "type" { c.type = i; continue }
            if c.parentCat == nil, s.contains("hang muc cha") || s.contains("danh muc cha") || s.contains("nhom") || s.contains("parent") { c.parentCat = i; continue }
            if c.cat == nil, s.contains("hang muc") || s.contains("danh muc") || s == "muc" || s.contains("category") { c.cat = i; continue }
            if c.wallet == nil, s.contains("tai khoan") || s == "vi" || s.contains("vi tien") || s.contains("nguon") || s.contains("account") || s.contains("wallet") { c.wallet = i; continue }
            if c.note == nil, s.contains("dien giai") || s.contains("ghi chu") || s.contains("noi dung") || s.contains("mo ta") || s.contains("note") || s.contains("chi tiet") { c.note = i; continue }
        }
        return c
    }

    static func money(_ raw: String) -> Int64 {
        let s = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        if s.isEmpty { return 0 }
        let grouped = s.range(of: "^-?[0-9]{1,3}([.,][0-9]{3})+$", options: .regularExpression) != nil
        if !grouped, let d = Double(s) { return Int64(d.rounded()) }
        let neg = s.contains("-") || s.hasPrefix("(")
        var t = s
        if let r = t.range(of: "[.,][0-9]{1,2}$", options: .regularExpression) { t.removeSubrange(r) }
        let digits = t.filter { $0.isASCII && $0.isNumber }
        guard let v = Int64(digits) else { return 0 }
        return neg ? -v : v
    }

    static func parseDate(_ raw: String, time: String = "") -> Date? {
        let s = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        if s.isEmpty { return nil }
        if let v = Double(s), v > 20_000, v < 80_000 {
            var utc = Calendar(identifier: .gregorian)
            utc.timeZone = TimeZone(identifier: "UTC")!
            let d = Date(timeIntervalSince1970: (v - 25_569) * 86_400)
            var comps = utc.dateComponents([.year, .month, .day, .hour, .minute], from: d)
            if let t = Double(time.trimmingCharacters(in: .whitespaces)), t >= 0, t < 1 {
                let mins = Int((t * 24 * 60).rounded()); comps.hour = mins / 60; comps.minute = mins % 60
            }
            return Calendar(identifier: .gregorian).date(from: comps)
        }
        let full = s + " " + time
        var y = 0, m = 0, d = 0, hh = 0, mm = 0
        if let r = full.range(of: "[0-9]{4}[-/.][0-9]{1,2}[-/.][0-9]{1,2}", options: .regularExpression) {
            let parts = full[r].split(whereSeparator: { "/.-".contains($0) }).compactMap { Int($0) }
            guard parts.count == 3 else { return nil }
            y = parts[0]; m = parts[1]; d = parts[2]
        } else if let r = full.range(of: "[0-9]{1,2}[/.-][0-9]{1,2}[/.-][0-9]{2,4}", options: .regularExpression) {
            let parts = full[r].split(whereSeparator: { "/.-".contains($0) }).compactMap { Int($0) }
            guard parts.count == 3 else { return nil }
            d = parts[0]; m = parts[1]; y = parts[2] < 100 ? 2000 + parts[2] : parts[2]
        } else { return nil }
        if let r = full.range(of: "[0-9]{1,2}:[0-9]{2}", options: .regularExpression) {
            let p = full[r].split(separator: ":").compactMap { Int($0) }
            if p.count == 2 { hh = p[0]; mm = p[1] }
        }
        guard (1...12).contains(m), (1...31).contains(d), y > 1990 else { return nil }
        return Calendar(identifier: .gregorian).date(from: DateComponents(year: y, month: m, day: d, hour: hh, minute: mm))
    }

    static func parse(data: Data, fileName: String) throws -> ImportResult {
        let sheets = try SheetReader.read(data: data, fileName: fileName)
        var parts: [ImportResult] = []
        for (name, rows) in sheets {
            if let r = parse(rows: rows, sheet: name, fileName: fileName, multi: sheets.count > 1), !r.rows.isEmpty { parts.append(r) }
        }
        guard var all = parts.first else { throw ImportError.noHeader }
        for p in parts.dropFirst() {
            all.rows += p.rows; all.skipped += p.skipped; all.transfers += p.transfers
            all.openings.merge(p.openings) { a, _ in a }
            all.sheets += p.sheets
        }
        all.sheet = all.sheets.joined(separator: ", ")
        // File do app xuất: sheet L("Tài sản", "Assets") giữ loại ví và số dư đầu, để đổi máy không lệch số dư.
        if let ts = sheets.first(where: { norm($0.0) == "tai san" || norm($0.0) == "assets" })?.1,
           let hi = ts.prefix(5).firstIndex(where: { r in r.count >= 3 && (norm(r[0]).hasPrefix("vi") || norm(r[0]).hasPrefix("wallet")) && r.contains { norm($0).hasPrefix("so du dau") || norm($0).hasPrefix("opening balance") } }) {
            let h = ts[hi]
            let oi = h.firstIndex { norm($0).hasPrefix("so du dau") || norm($0).hasPrefix("opening balance") } ?? 2
            let ti = h.firstIndex { norm($0) == "loai" || norm($0) == "type" } ?? 1
            for r in ts.dropFirst(hi + 1) {
                guard r.count > oi else { continue }
                let name = clean(r[0]), type = ti < r.count ? clean(r[ti]) : ""
                guard !name.isEmpty, let t = WalletType.from(title: type) else { continue }
                all.walletTypes[name] = t
                all.openings[name] = money(clean(r[oi]))
            }
        }
        all.rows.sort { $0.date < $1.date }
        return all
    }

    static func clean(_ s: String) -> String {
        s.replacingOccurrences(of: "\u{00A0}", with: " ").trimmingCharacters(in: .whitespacesAndNewlines)
    }
    static func walletName(_ sheet: String) -> String {
        let s = clean(sheet)
        return s.prefix(1).uppercased() + s.dropFirst()
    }
    /// Ghi chú do app tự sinh, không cần giữ.
    static let noiseNotes: Set<String> = ["ghi chep dinh ky"]

    enum ImportError: Error, LocalizedError {
        case noHeader
        var errorDescription: String? {
            L("Không tìm thấy dòng tiêu đề có cột Ngày và Số tiền (hoặc Thu/Chi).", "Could not find a header row with Date and Amount (or Income/Expense) columns.")
        }
    }

    static func parse(rows: [[String]], sheet: String, fileName: String, multi: Bool = false) -> ImportResult? {
        var headerIdx = -1
        var cols = Cols()
        for (i, r) in rows.prefix(40).enumerated() {
            let c = detect(r)
            if c.usable { headerIdx = i; cols = c; break }
        }
        guard headerIdx >= 0 else { return nil }
        let header = rows[headerIdx]
        func cell(_ r: [String], _ i: Int?) -> String {
            guard let i = i, i < r.count else { return "" }
            return clean(r[i])
        }
        // Tên sheet là tên ví khi file không có cột ví (Sổ thu chi xuất mỗi ví một sheet).
        let generic = norm(sheet).range(of: "^(sheet ?[0-9]*|csv|trang tinh ?[0-9]*)$", options: .regularExpression) != nil
        let sheetWallet = (cols.wallet == nil && (multi || !generic)) ? walletName(sheet) : ""
        // Số dư đầu kỳ ở phần đầu sheet.
        var openings: [String: Int64] = [:]
        if !sheetWallet.isEmpty {
            outer: for r in rows.prefix(headerIdx) {
                for (j, v) in r.enumerated() where norm(v).hasPrefix("so du dau") {
                    for w in r.dropFirst(j + 1) where !clean(w).isEmpty { openings[sheetWallet] = money(w); break outer }
                }
            }
        }
        let body = Array(rows.dropFirst(headerIdx + 1))
        let hasNeg = cols.amount.map { ai in body.contains { money(cell($0, ai)) < 0 } } ?? false
        var out: [ParsedTxn] = []
        var skipped = 0, transfers = 0
        var seen: [String: Int] = [:]
        for r in body {
            if r.allSatisfy({ clean($0).isEmpty }) { continue }
            guard let date = parseDate(cell(r, cols.date), time: cell(r, cols.time)) else { skipped += 1; continue }
            var amt: Int64 = 0
            var kind: Kind = .chi
            let typeText = norm(cell(r, cols.type))
            if cols.income != nil || cols.expense != nil, cols.amount == nil {
                let a = money(cell(r, cols.income)), b = money(cell(r, cols.expense))
                if a != 0 { amt = abs(a); kind = .thu } else { amt = abs(b); kind = .chi }
            } else {
                let a = money(cell(r, cols.amount))
                amt = abs(a)
                if typeText.contains("transfer") {
                    kind = typeText.hasSuffix(" in") ? .thu : .chi
                } else if typeText.contains("chuyen") {
                    kind = (typeText.contains("den") || typeText.contains("vao") || typeText.contains("nhan")) ? .thu : .chi
                } else if !typeText.isEmpty {
                    let isThu = typeText.hasPrefix("thu") || typeText.contains("income") || typeText.contains("di vay") || typeText.contains("tien vao")
                    kind = isThu ? .thu : .chi
                } else if cols.income != nil || cols.expense != nil {
                    kind = money(cell(r, cols.income)) != 0 ? .thu : .chi
                } else {
                    kind = (hasNeg && a > 0) ? .thu : .chi
                }
            }
            guard amt > 0 else { skipped += 1; continue }
            let parent = cell(r, cols.parentCat), child = cell(r, cols.cat)
            var cat = "", sub = ""
            if cols.parentCat != nil {
                cat = parent.isEmpty ? child : parent
                sub = parent.isEmpty ? "" : child
            } else { cat = child }
            var note = cell(r, cols.note)
            var fixed: Bool? = nil
            if noiseNotes.contains(norm(note)) { note = ""; fixed = true }   // "Ghi chép định kỳ" của Sổ thu chi
            let fx = norm(cell(r, cols.fixed))
            if fx.contains("dinh ky") || fx.contains("recurring") { fixed = true } else if fx.contains("dot xuat") || fx.contains("one off") { fixed = false }
            let nn = norm(note)
            let isTransfer = typeText.contains("chuyen") || typeText.contains("transfer") ||
                (cat.isEmpty && ["chuyen tu", "chuyen toi", "chuyen den", "chuyen sang", "chuyen vao"].contains { nn.hasPrefix($0) })
            if isTransfer { transfers += 1; cat = L("Chuyển tiền", "Transfer"); sub = "" }
            if cat.isEmpty { cat = kind == .chi ? L("Khác", "Other") : L("Thu khác", "Other income") }
            let wallet = cols.wallet != nil ? cell(r, cols.wallet) : sheetWallet
            let base = "\(Int64(date.timeIntervalSince1970))|\(amt)|\(kind.rawValue)|\(norm(wallet))|\(norm(cat))|\(norm(sub))|\(nn)"
            let n = (seen[base] ?? 0) + 1
            seen[base] = n
            out.append(ParsedTxn(date: date, amount: amt, kind: kind, category: cat, wallet: wallet, note: note,
                                 key: base + "#\(n)", sub: sub, transfer: isTransfer, fixed: isTransfer ? nil : fixed))
        }
        var res = ImportResult(fileName: fileName, sheet: sheet, rows: out, skipped: skipped, transfers: transfers, columns: cols.describe(header))
        res.openings = openings
        res.sheets = [sheet]
        return res
    }
}
