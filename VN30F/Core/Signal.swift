import Foundation

enum Bias: String {
    case long = "LONG", short = "SHORT", neutral = "NEUTRAL"
}

struct Vote: Identifiable {
    let id = UUID()
    let name: String
    let value: String
    let vote: Double
    let weight: Double

    enum Side { case long, short, neutral }
    var side: Side { vote > 0.15 ? .long : vote < -0.15 ? .short : .neutral }
}

struct Backtest {
    let count: Int
    let winRate: Double?   // %
    let expectancy: Double? // điểm / lệnh

    var verdict: String {
        guard let w = winRate else { return "Cần nhiều dữ liệu hơn để kiểm chứng." }
        if w >= 54 { return "Tỷ lệ nhỉnh hơn ngẫu nhiên trên mẫu này — vẫn cần trừ phí, trượt giá và kiểm định ngoài mẫu trước khi tin." }
        if w <= 46 { return "Tệ hơn tung đồng xu — luật này KHÔNG nên dùng để vào lệnh trên dữ liệu này." }
        return "Quanh mức ~50% = gần như ngẫu nhiên. Đây là kết quả điển hình ở khung phút và là lý do không nên tin tín hiệu một cách mù quáng."
    }
}

struct Analysis {
    let last: Double
    let change: Double
    let changePct: Double
    let lastTime: Date
    let votes: [Vote]
    let score: Int
    let bias: Bias
    let atrPct: Double?
    let session: String
    let backtest: Backtest
    /// Dữ liệu cho biểu đồ (180 nến cuối).
    let chart: [ChartPoint]

    struct ChartPoint: Identifiable {
        let id: Int
        let time: Date
        let open: Double, high: Double, low: Double, close: Double, volume: Double
        let ema9: Double, ema21: Double
    }

    var strengthText: String {
        bias == .neutral
            ? "Tín hiệu yếu / mâu thuẫn — ưu tiên đứng ngoài"
            : "Thiên hướng \(bias.rawValue) · độ mạnh \(abs(score))/100 (không phải xác suất thắng)"
    }
}

/// Luật tín hiệu — giữ đúng như dashboard.html (6 chỉ báo, mỗi chỉ báo một phiếu).
enum SignalEngine {
    static let minimumCandles = 60

    static func analyze(_ d: [Candle]) -> Analysis? {
        guard d.count >= minimumCandles else { return nil }
        let c = d.map(\.close), v = d.map(\.volume)
        let i = c.count - 1
        let e9 = Indicators.ema(c, 9), e21 = Indicators.ema(c, 21), e50 = Indicators.ema(c, 50)
        let R = Indicators.rsi(c, 14)
        let M = Indicators.macd(c)
        let AT = Indicators.atr(d, 14)
        var votes: [Vote] = []
        func add(_ n: String, _ val: String, _ vote: Double, _ w: Double = 1) {
            votes.append(Vote(name: n, value: val, vote: vote, weight: w))
        }
        func f1(_ x: Double) -> String { String(format: "%.1f", x) }

        // 1. EMA 9 vs 21
        add("EMA 9 / 21", "\(f1(e9[i])) / \(f1(e21[i]))", e9[i] > e21[i] ? 1 : e9[i] < e21[i] ? -1 : 0)
        // 2. Giá vs EMA 50
        add("Giá vs EMA 50", "\(f1(c[i])) / \(f1(e50[i]))", c[i] > e50[i] ? 1 : c[i] < e50[i] ? -1 : 0)
        // 3. RSI
        if let r = R[i] {
            add("RSI 14", f1(r), r > 70 ? -1 : r < 30 ? 1 : r > 55 ? 0.5 : r < 45 ? -0.5 : 0)
        } else {
            add("RSI 14", "—", 0)
        }
        // 4. Độ dốc MACD histogram
        let hNow = M.hist[i], hPrev = M.hist[i - 1]
        add("MACD hist", String(format: "%.2f", hNow),
            hNow > 0 && hNow >= hPrev ? 1 : hNow < 0 && hNow <= hPrev ? -1 : hNow > 0 ? 0.5 : -0.5)
        // 5. Vị trí Bollinger
        if let bb = Indicators.bollinger(c, at: i), bb.upper > bb.lower {
            let pos = (c[i] - bb.lower) / (bb.upper - bb.lower)
            let vote = pos > 0.95 ? -0.5 : pos < 0.05 ? 0.5 : pos > 0.5 ? 0.3 : pos < 0.5 ? -0.3 : 0
            add("Vị trí Bollinger", String(format: "%.0f%%", pos * 100), vote)
        } else {
            add("Vị trí Bollinger", "—", 0)
        }
        // 6. Động lượng khối lượng (5 nến cuối so với 20 nến trước đó)
        let recent = v.suffix(5).reduce(0, +) / 5
        let baseSlice = v[(v.count - 25)..<(v.count - 5)]
        let baseAvg = baseSlice.reduce(0, +) / 20
        let base = baseAvg == 0 ? 1 : baseAvg
        let vr = recent / base
        let dir: Double = c[i] >= c[i - 1] ? 1 : -1
        add("Động lượng KL", String(format: "%.2fx", vr), vr > 1.2 ? 0.5 * dir : 0)

        let total = votes.reduce(0) { $0 + $1.vote * $1.weight }
        let maxW = votes.reduce(0) { $0 + $1.weight }
        let score = Int((total / maxW * 100).rounded())
        let bias: Bias = score >= 22 ? .long : score <= -22 ? .short : .neutral
        let atrPct = AT[i].map { $0 / c[i] * 100 }

        let prev = c[i - 1]
        let start = max(0, d.count - 180)
        let chart = (start..<d.count).map { k in
            Analysis.ChartPoint(id: k - start, time: d[k].time, open: d[k].open, high: d[k].high,
                                low: d[k].low, close: d[k].close, volume: d[k].volume,
                                ema9: e9[k], ema21: e21[k])
        }
        return Analysis(last: c[i], change: c[i] - prev, changePct: prev == 0 ? 0 : (c[i] - prev) / prev * 100,
                        lastTime: d[i].time, votes: votes, score: score, bias: bias, atrPct: atrPct,
                        session: Market.sessionLabel(d[i].time),
                        backtest: backtest(c, e9: e9, e21: e21), chart: chart)
    }

    /// Kiểm chứng nhanh: sau mỗi tín hiệu EMA9/21, 30 nến sau giá có đi đúng hướng không.
    /// EMA là nhân quả nên dùng chuỗi EMA tính một lần trên toàn bộ dữ liệu (cùng kết quả với bản HTML, nhanh hơn).
    static func backtest(_ c: [Double], e9: [Double], e21: [Double]) -> Backtest {
        let H = 30, step = 5
        var n = 0, win = 0, sum = 0.0
        var i = 60
        while i < c.count - H {
            let dir: Double = e9[i] > e21[i] ? 1 : e9[i] < e21[i] ? -1 : 0
            if dir != 0 {
                let move = c[i + H] - c[i]
                if abs(move) >= 0.1 {
                    n += 1
                    let pts = dir * move
                    sum += pts
                    if pts > 0 { win += 1 }
                }
            }
            i += step
        }
        return Backtest(count: n, winRate: n > 0 ? Double(win) / Double(n) * 100 : nil,
                        expectancy: n > 0 ? sum / Double(n) : nil)
    }
}
