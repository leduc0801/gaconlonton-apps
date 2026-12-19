import Foundation

/// Dữ liệu mô phỏng (gắn nhãn rõ) — để xem thử khi chưa có mạng.
enum DemoData {
    static func generate(days: Int = 30, seed: UInt64 = 20261219) -> [Candle] {
        var rng = SplitMix64(seed: seed)
        func rnd() -> Double { Double(rng.next() % 1_000_000) / 1_000_000 }
        var out: [Candle] = []
        var p = 1300.0
        let cal = Market.calendar
        let today = cal.startOfDay(for: Date())
        var day = days
        while day > 0 {
            guard let base = cal.date(byAdding: .day, value: -day, to: today) else { break }
            day -= 1
            let wd = cal.component(.weekday, from: base)
            if wd == 1 || wd == 7 { continue }
            let drift = (rnd() - 0.5) * 0.04
            for mins in 0..<240 {
                let hm = mins < 150 ? 540 + mins : 780 + (mins - 150)
                guard let t = cal.date(byAdding: .minute, value: hm, to: base) else { continue }
                let vol = 0.7 + rnd() * 0.8
                let dp = (rnd() - 0.5) * 1.8 * vol + drift
                let o = p, c = p + dp
                let h = max(o, c) + rnd() * 0.6, l = min(o, c) - rnd() * 0.6
                out.append(Candle(time: t, open: (o * 10).rounded() / 10, high: (h * 10).rounded() / 10,
                                  low: (l * 10).rounded() / 10, close: (c * 10).rounded() / 10,
                                  volume: (200 + rnd() * 1500 * vol).rounded()))
                p = c
            }
        }
        return out
    }
}

struct SplitMix64 {
    private var state: UInt64
    init(seed: UInt64) { state = seed }
    mutating func next() -> UInt64 {
        state &+= 0x9E3779B97F4A7C15
        var z = state
        z = (z ^ (z >> 30)) &* 0xBF58476D1CE4E5B9
        z = (z ^ (z >> 27)) &* 0x94D049BB133111EB
        return z ^ (z >> 31)
    }
}
