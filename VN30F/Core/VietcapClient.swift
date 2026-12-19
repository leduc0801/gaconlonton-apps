import Foundation

/// Lấy nến 1 phút VN30F1M trực tiếp từ máy chủ biểu đồ của Vietcap (cùng nguồn vnstock dùng với source="VCI").
struct VietcapClient {
    enum FetchError: LocalizedError {
        case http(Int), empty, badFormat
        var errorDescription: String? {
            switch self {
            case .http(let c): return "Máy chủ dữ liệu trả lỗi HTTP \(c)"
            case .empty: return "Máy chủ dữ liệu không trả nến nào"
            case .badFormat: return "Không đọc được dữ liệu trả về"
            }
        }
    }

    static let endpoint = URL(string: "https://trading.vietcap.com.vn/api/chart/OHLCChart/gap-chart")!

    var session: URLSession = .shared

    func fetch(symbol: String = Market.symbol, count: Int, to: Date = Date()) async throws -> [Candle] {
        var req = URLRequest(url: Self.endpoint, timeoutInterval: 20)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.setValue("application/json, text/plain, */*", forHTTPHeaderField: "Accept")
        req.setValue("vi-VN,vi;q=0.9,en;q=0.8", forHTTPHeaderField: "Accept-Language")
        req.setValue("https://trading.vietcap.com.vn", forHTTPHeaderField: "Origin")
        req.setValue("https://trading.vietcap.com.vn/", forHTTPHeaderField: "Referer")
        req.cachePolicy = .reloadIgnoringLocalCacheData
        let body: [String: Any] = [
            "timeFrame": "ONE_MINUTE",
            "symbols": [symbol],
            "to": Int(to.timeIntervalSince1970) + 60,
            "countBack": count,
        ]
        req.httpBody = try JSONSerialization.data(withJSONObject: body)
        let (data, resp) = try await session.data(for: req)
        if let h = resp as? HTTPURLResponse, !(200..<300).contains(h.statusCode) {
            throw FetchError.http(h.statusCode)
        }
        let candles = try Self.parse(data)
        if candles.isEmpty { throw FetchError.empty }
        return candles
    }

    /// Phản hồi: mảng, mỗi mã một object gồm các mảng song song t, o, h, l, c, v.
    /// Số có thể là chuỗi hoặc số; t có thể là giây hoặc mili giây.
    static func parse(_ data: Data) throws -> [Candle] {
        let json = try JSONSerialization.jsonObject(with: data)
        var obj: [String: Any]?
        if let arr = json as? [Any] { obj = arr.first as? [String: Any] }
        else if let d = json as? [String: Any] {
            if let inner = d["data"] as? [Any] { obj = inner.first as? [String: Any] }
            else { obj = d }
        }
        guard let o = obj else { throw FetchError.badFormat }
        func nums(_ k: String) -> [Double] {
            guard let a = o[k] as? [Any] else { return [] }
            return a.map { x in
                if let n = x as? NSNumber { return n.doubleValue }
                if let s = x as? String, let d = Double(s) { return d }
                return .nan
            }
        }
        let t = nums("t"), op = nums("o"), hi = nums("h"), lo = nums("l"), cl = nums("c")
        var vo = nums("v")
        let n = [t.count, op.count, hi.count, lo.count, cl.count].min() ?? 0
        guard n > 0 else { throw FetchError.empty }
        if vo.count < n { vo += Array(repeating: 0, count: n - vo.count) }
        var out: [Candle] = []
        out.reserveCapacity(n)
        for i in 0..<n {
            guard t[i].isFinite, cl[i].isFinite, op[i].isFinite else { continue }
            let secs = t[i] > 1e12 ? t[i] / 1000 : t[i]
            out.append(Candle(time: Date(timeIntervalSince1970: secs), open: op[i],
                              high: hi[i].isFinite ? hi[i] : max(op[i], cl[i]),
                              low: lo[i].isFinite ? lo[i] : min(op[i], cl[i]),
                              close: cl[i], volume: vo[i].isFinite ? vo[i] : 0))
        }
        return out.sorted { $0.time < $1.time }
    }
}
