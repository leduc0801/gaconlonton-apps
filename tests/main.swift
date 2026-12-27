import Foundation
// Chạy trên macOS trong CI: swiftc Models.swift XLSXReader.swift ImportParser.swift tests/main.swift
// Dữ liệu thử là dữ liệu bịa (tests/*.xlsx, *.csv), không phải dữ liệu thật của ai.
var failed = false
for path in CommandLine.arguments.dropFirst() {
    let parts = path.split(separator: "=", maxSplits: 1).map(String.init)
    let file = parts[0], expect = parts.count > 1 ? Int(parts[1]) ?? -1 : -1
    do {
        let d = try Data(contentsOf: URL(fileURLWithPath: file))
        let r = try ImportParser.parse(data: d, fileName: (file as NSString).lastPathComponent)
        let thu = r.rows.filter { $0.kind == .thu }.reduce(Int64(0)) { $0 + $1.amount }
        let chi = r.rows.filter { $0.kind == .chi }.reduce(Int64(0)) { $0 + $1.amount }
        print("== \(file): sheet \(r.sheet), \(r.rows.count) dòng, bỏ \(r.skipped), chuyển \(r.transfers), thu \(thu), chi \(chi)")
        print("   cột: " + r.columns.joined(separator: " | "))
        for p in r.rows.suffix(5) { print("   \(p.date) \(p.kind.rawValue) \(p.amount) [\(p.category) / \(p.sub)] [\(p.wallet)] \(p.transfer ? "CHUYEN " : "")\(p.note)") }
        print("   số dư đầu: \(r.openings)  sheets: \(r.sheets)  định kỳ: \(r.rows.filter { $0.fixed == true }.count)")
        var bal: [String: Int64] = r.openings
        for p in r.rows { bal[p.wallet, default: 0] += p.kind == .thu ? p.amount : -p.amount }
        print("   số dư cuối tính lại: \(bal)")
        print("   danh mục: " + r.sourceCategories.map { "\($0.name)(\($0.kind.rawValue))" }.joined(separator: ", "))
        if expect >= 0 && r.rows.count != expect { print("   SAI: mong \(expect) dòng"); failed = true }
        if file.hasSuffix("misa_bang_ke.xlsx") && r.rows.filter({ $0.fixed == true }).count != 2 { print("   SAI: mong 2 khoản định kỳ"); failed = true }
    } catch {
        print("== \(file): LỖI \(error.localizedDescription)"); failed = true
    }
}
for (s, v) in [("85.000", 85000), ("1.234.000", 1234000), ("-1,500,000", -1500000), ("12500000", 12500000), ("85,000.00", 85000), ("(200.000)", -200000)] {
    let m = ImportParser.money(s); if m != Int64(v) { print("money(\(s)) = \(m) SAI"); failed = true }
}
for s in ["25/12/2026", "25/12/2026 08:30", "2026-12-25", "46016", "Thứ năm, 25/12/2026"] {
    let d = ImportParser.parseDate(s); print("date(\(s)) = \(String(describing: d))"); if d == nil { failed = true }
}
// Xuất Excel rồi nạp lại
let sheet = XLSXWriter.Sheet(name: "Giao dịch", rows: [
    ["Ngày", "Giờ", "Loại", "Hạng mục cha", "Hạng mục con", "Ví", "Số tiền", "Diễn giải"].map { XLSXWriter.Cell.text($0) },
    [.text("26/12/2026"), .text("09:08"), .text("Chi"), .text("Ăn uống"), .text("Cà phê"), .text("Tiền mặt"), .number(50000), .text("A & B <x>")],
    [.text("25/12/2026"), .text("10:00"), .text("Thu"), .text("Lương"), .text(""), .text("Ngân hàng"), .number(25000000), .text("")],
    [.text("25/12/2026"), .text("11:00"), .text("Chuyển đi"), .text("Chuyển tiền"), .text(""), .text("Ngân hàng"), .number(2000000), .text("")],
    [.text("25/12/2026"), .text("11:00"), .text("Chuyển đến"), .text("Chuyển tiền"), .text(""), .text("Tiền mặt"), .number(2000000), .text("")],
])
do {
    let ts = XLSXWriter.Sheet(name: "Tài sản", rows: [
        ["Ví / tài khoản", "Loại", "Số dư đầu", "Số dư hiện tại"].map { XLSXWriter.Cell.text($0) },
        [.text("Tiền mặt"), .text("Tiền dùng hằng ngày"), .number(300000), .number(0)],
        [.text("Sổ tiết kiệm"), .text("Tiền gửi tiết kiệm"), .number(100000000), .number(100000000)],
        [.text("Vay mua nhà"), .text("Khoản vay, thẻ tín dụng"), .number(-50000000), .number(-50000000)],
        [.text("Vàng"), .text("Đầu tư, vàng, ngoại tệ"), .number(20000000), .number(20000000)],
        [.text("Ô tô"), .text("Nhà đất, xe cộ"), .number(600000000), .number(600000000)],
        [.text("Tổng tài sản"), .text(""), .text(""), .number(0)],
        [.text("Tài sản ròng"), .text(""), .text(""), .number(0)],
    ])
    let d = XLSXWriter.data([sheet, XLSXWriter.Sheet(name: "Theo tháng", rows: [[.text("Tháng")]]), ts])
    try d.write(to: URL(fileURLWithPath: "export_test.xlsx"))
    let r = try ImportParser.parse(data: d, fileName: "export_test.xlsx")
    print("== xuất rồi nạp: \(r.rows.count) dòng, chuyển \(r.transfers)")
    for p in r.rows { print("   \(p.kind.rawValue) \(p.amount) [\(p.category) / \(p.sub)] [\(p.wallet)] \(p.transfer) \(p.note)") }
    if r.rows.count != 4 || r.transfers != 2 || r.rows.first(where: { $0.amount == 50000 })?.note != "A & B <x>" { print("   SAI xuất/nạp"); failed = true }
    if r.rows.first(where: { $0.amount == 2000000 && $0.wallet == "Tiền mặt" })?.kind != .thu { print("   SAI chiều chuyển"); failed = true }
    print("   loại ví: \(r.walletTypes.sorted { $0.key < $1.key }.map { "\($0.key)=\($0.value.rawValue)" }) số dư đầu: \(r.openings.sorted { $0.key < $1.key })")
    if r.walletTypes.count != 5 || r.walletTypes["Ô tô"] != .property || r.walletTypes["Vay mua nhà"] != .debt || r.walletTypes["Vàng"] != .invest || r.walletTypes["Sổ tiết kiệm"] != .saving
        || r.openings["Vay mua nhà"] != -50000000 || r.openings["Tiền mặt"] != 300000 { print("   SAI sheet Tài sản"); failed = true }
} catch { print("LỖI xuất/nạp \(error)"); failed = true }
exit(failed ? 1 : 0)
