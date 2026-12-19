import Foundation

/// Đọc CSV OHLCV theo phút: dòng đầu là tiêu đề time,open,high,low,close,volume.
enum CSVImporter {
    enum ImportError: LocalizedError {
        case noHeader, noRows
        var errorDescription: String? {
            switch self {
            case .noHeader: return "CSV cần dòng tiêu đề có cột open, high, low, close"
            case .noRows: return "CSV không có dòng dữ liệu hợp lệ"
            }
        }
    }

    static func parse(_ text: String) throws -> [Candle] {
        let lines = text.split(whereSeparator: \.isNewline).map(String.init)
        guard let headLine = lines.first else { throw ImportError.noHeader }
        let head = headLine.split(separator: ",").map { $0.trimmingCharacters(in: .whitespaces).lowercased() }
        func idx(_ k: String) -> Int? { head.firstIndex(of: k) }
        guard let io = idx("open"), let ih = idx("high"), let il = idx("low"), let ic = idx("close") else {
            throw ImportError.noHeader
        }
        let it = idx("time") ?? idx("date") ?? 0
        let iv = idx("volume")
        var out: [Candle] = []
        for line in lines.dropFirst() {
            let f = line.split(separator: ",", omittingEmptySubsequences: false).map {
                $0.trimmingCharacters(in: .whitespaces)
            }
            guard f.count > max(io, ih, il, ic),
                  let o = Double(f[io]), let h = Double(f[ih]), let l = Double(f[il]), let c = Double(f[ic]),
                  let t = parseTime(f[it]) else { continue }
            let v = iv.flatMap { $0 < f.count ? Double(f[$0]) : nil } ?? 0
            out.append(Candle(time: t, open: o, high: h, low: l, close: c, volume: v))
        }
        guard !out.isEmpty else { throw ImportError.noRows }
        return out.sorted { $0.time < $1.time }
    }

    private static let formats = ["yyyy-MM-dd'T'HH:mm:ss", "yyyy-MM-dd HH:mm:ss", "yyyy-MM-dd'T'HH:mm",
                                  "yyyy-MM-dd HH:mm", "dd/MM/yyyy HH:mm:ss", "dd/MM/yyyy HH:mm"]

    static func parseTime(_ s: String) -> Date? {
        let s = s.trimmingCharacters(in: CharacterSet(charactersIn: "\" "))
        if let n = Double(s) { return Date(timeIntervalSince1970: n > 1e12 ? n / 1000 : n) }
        let iso = ISO8601DateFormatter()
        if let d = iso.date(from: s) { return d }
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = Market.timeZone
        for fmt in formats {
            f.dateFormat = fmt
            if let d = f.date(from: String(s.prefix(fmt.count + 2))) ?? f.date(from: s) { return d }
        }
        return nil
    }
}
