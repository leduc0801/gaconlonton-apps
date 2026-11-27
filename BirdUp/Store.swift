import Foundation

/// Local save: best score, coins, stats, top 5 (UserDefaults).
final class Store {
    private let d = UserDefaults.standard
    private func key(_ k: String) -> String { "birdup." + k }

    func int(_ k: String) -> Int { d.integer(forKey: key(k)) }
    func set(_ k: String, _ v: Int) { d.set(v, forKey: key(k)) }

    var best: Int { int("best") }
    var coins: Int { int("coins") }

    var sound: Bool {
        get { (d.object(forKey: key("sound")) as? Bool) ?? true }
        set { d.set(newValue, forKey: key("sound")) }
    }

    /// Records a finished run. Returns true when it is a new best.
    func recordRun(score: Int, coinsGot: Int, flaps: Int) -> Bool {
        set("coins", coins + coinsGot)
        set("games", int("games") + 1)
        set("totalScore", int("totalScore") + score)
        set("flaps", int("flaps") + flaps)
        set("totalCoins", int("totalCoins") + coinsGot)
        let isBest = score > best
        if isBest { set("best", score) }
        if score > 0 {
            var list = top()
            let f = DateFormatter()
            f.locale = Locale(identifier: "en_US_POSIX")
            f.dateFormat = "dd/MM/yyyy"
            list.append((score: score, date: f.string(from: Date())))
            list.sort { $0.score > $1.score }
            let str = list.prefix(5).map { "\($0.score),\($0.date)" }.joined(separator: ";")
            d.set(str, forKey: key("top"))
        }
        return isBest
    }

    func top() -> [(score: Int, date: String)] {
        guard let str = d.string(forKey: key("top")), !str.isEmpty else { return [] }
        var out: [(score: Int, date: String)] = []
        for e in str.split(separator: ";") {
            let p = e.split(separator: ",")
            if p.count == 2, let v = Int(p[0]) { out.append((score: v, date: String(p[1]))) }
        }
        return out
    }
}
