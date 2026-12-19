import Foundation

/// Chỉ báo kỹ thuật — chuyển nguyên văn từ dashboard.html.
enum Indicators {
    static func ema(_ a: [Double], _ p: Int) -> [Double] {
        guard let first = a.first else { return [] }
        let k = 2.0 / Double(p + 1)
        var e = first
        var out = [e]
        out.reserveCapacity(a.count)
        for i in 1..<a.count {
            e = a[i] * k + e * (1 - k)
            out.append(e)
        }
        return out
    }

    /// RSI kiểu Wilder. Phần tử trước chu kỳ đầu là nil.
    static func rsi(_ c: [Double], _ p: Int = 14) -> [Double?] {
        var out = [Double?](repeating: nil, count: c.count)
        guard c.count > p else { return out }
        var g = 0.0, l = 0.0
        for i in 1...p {
            let d = c[i] - c[i - 1]
            if d >= 0 { g += d } else { l -= d }
        }
        g /= Double(p); l /= Double(p)
        func value(_ g: Double, _ l: Double) -> Double { 100 - 100 / (1 + (l == 0 ? 100 : g / l)) }
        out[p] = value(g, l)
        if c.count > p + 1 {
            for i in (p + 1)..<c.count {
                let d = c[i] - c[i - 1]
                let up = d > 0 ? d : 0, dn = d < 0 ? -d : 0
                g = (g * Double(p - 1) + up) / Double(p)
                l = (l * Double(p - 1) + dn) / Double(p)
                out[i] = value(g, l)
            }
        }
        return out
    }

    struct MACD { let line: [Double]; let signal: [Double]; let hist: [Double] }

    static func macd(_ c: [Double]) -> MACD {
        let e12 = ema(c, 12), e26 = ema(c, 26)
        let m = zip(e12, e26).map { $0 - $1 }
        let s = ema(m, 9)
        return MACD(line: m, signal: s, hist: zip(m, s).map { $0 - $1 })
    }

    /// ATR kiểu Wilder trên nến (cao/thấp/đóng cửa).
    static func atr(_ d: [Candle], _ p: Int = 14) -> [Double?] {
        var out = [Double?](repeating: nil, count: d.count)
        guard d.count >= p else { return out }
        let tr: [Double] = d.indices.map { i in
            let x = d[i]
            if i == 0 { return x.high - x.low }
            let pc = d[i - 1].close
            return max(x.high - x.low, abs(x.high - pc), abs(x.low - pc))
        }
        var a = tr[0..<p].reduce(0, +) / Double(p)
        out[p - 1] = a
        if d.count > p {
            for i in p..<d.count {
                a = (a * Double(p - 1) + tr[i]) / Double(p)
                out[i] = a
            }
        }
        return out
    }

    struct Band { let mid: Double; let upper: Double; let lower: Double }

    /// Dải Bollinger tại vị trí i.
    static func bollinger(_ c: [Double], at i: Int, _ p: Int = 20, _ k: Double = 2) -> Band? {
        guard i >= p - 1, i < c.count else { return nil }
        let s = c[(i - p + 1)...i]
        let m = s.reduce(0, +) / Double(p)
        let sd = (s.reduce(0) { $0 + ($1 - m) * ($1 - m) } / Double(p)).squareRoot()
        return Band(mid: m, upper: m + k * sd, lower: m - k * sd)
    }
}
