import AVFoundation

/// Tiny synthesized sound effects (no audio files shipped).
final class Sfx {
    enum Kind: Int, CaseIterable { case flap, coin, point, hit, fall, click }

    var on = true
    private var players: [[AVAudioPlayer]] = []
    private var nextIndex: [Int] = []
    private static let SR = 22050

    init() {
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.ambient, mode: .default, options: [.mixWithOthers])
        try? session.setActive(true)
        for kind in Kind.allCases {
            let data = Sfx.wav(Sfx.pcm(kind))
            let vol: Float = kind == .flap ? 0.55 : (kind == .hit ? 0.9 : 0.7)
            var arr: [AVAudioPlayer] = []
            for _ in 0..<3 {
                if let p = try? AVAudioPlayer(data: data) {
                    p.volume = vol
                    p.prepareToPlay()
                    arr.append(p)
                }
            }
            players.append(arr)
            nextIndex.append(0)
        }
    }

    func play(_ k: Kind) {
        guard on else { return }
        let arr = players[k.rawValue]
        guard !arr.isEmpty else { return }
        let p = arr[nextIndex[k.rawValue] % arr.count]
        nextIndex[k.rawValue] += 1
        p.currentTime = 0
        p.play()
    }

    // MARK: synthesis

    private static func clip(_ v: Double) -> Int16 { Int16(max(-1, min(1, v)) * 32000) }

    private struct Noise {
        var r: SeededRandom
        init(_ seed: UInt64) { r = SeededRandom(seed) }
        mutating func next() -> Double { Double(r.next() >> 11) / Double(UInt64(1) << 53) }
    }

    private static func pcm(_ k: Kind) -> [Int16] {
        let sr = Double(SR)
        func buf(_ sec: Double) -> [Int16] { [Int16](repeating: 0, count: Int(sr * sec)) }
        switch k {
        case .flap:
            var b = buf(0.11); var r = Noise(3); var lp = 0.0, ph = 0.0
            for i in 0..<b.count {
                let t = Double(i) / Double(b.count)
                let env = sin(Double.pi * t) * (1 - t)
                lp += (r.next() * 2 - 1 - lp) * 0.18
                ph += 2 * Double.pi * (380 + 520 * t) / sr
                b[i] = clip((lp * 0.9 + sin(ph) * 0.25) * env)
            }
            return b
        case .coin:
            var b = buf(0.26); var ph = 0.0
            for i in 0..<b.count {
                let tt = Double(i) / sr
                let f = tt < 0.07 ? 988.0 : 1319.0
                ph += 2 * Double.pi * f / sr
                let env = exp(-tt * (tt < 0.07 ? 6 : 11))
                b[i] = clip((sin(ph) + 0.3 * sin(2 * ph)) * 0.45 * env)
            }
            return b
        case .point:
            var b = buf(0.12); var ph = 0.0
            for i in 0..<b.count {
                let tt = Double(i) / sr
                ph += 2 * Double.pi * (660 + 600 * tt / 0.12) / sr
                b[i] = clip(sin(ph) * 0.35 * exp(-tt * 18))
            }
            return b
        case .hit:
            var b = buf(0.32); var r = Noise(7); var lp = 0.0, ph = 0.0
            for i in 0..<b.count {
                let tt = Double(i) / sr
                lp += (r.next() * 2 - 1 - lp) * 0.12
                ph += 2 * Double.pi * (140 - 80 * tt) / sr
                b[i] = clip((lp * 1.4 + sin(ph) * 0.8) * exp(-tt * 12))
            }
            return b
        case .fall:
            var b = buf(0.45); var ph = 0.0
            for i in 0..<b.count {
                let t = Double(i) / Double(b.count)
                ph += 2 * Double.pi * (700 - 520 * t) / sr
                b[i] = clip(sin(ph) * 0.3 * (1 - t))
            }
            return b
        case .click:
            var b = buf(0.05); var ph = 0.0
            for i in 0..<b.count {
                let tt = Double(i) / sr
                ph += 2 * Double.pi * 1100 / sr
                b[i] = clip(sin(ph) * 0.35 * exp(-tt * 70))
            }
            return b
        }
    }

    private static func wav(_ pcm: [Int16]) -> Data {
        var o = Data()
        func str(_ s: String) { o.append(contentsOf: Array(s.utf8)) }
        func le32(_ v: UInt32) { for i in 0..<4 { o.append(UInt8((v >> (8 * UInt32(i))) & 0xFF)) } }
        func le16(_ v: UInt16) { o.append(UInt8(v & 0xFF)); o.append(UInt8(v >> 8)) }
        let dataLen = UInt32(pcm.count * 2)
        str("RIFF"); le32(36 + dataLen); str("WAVE")
        str("fmt "); le32(16); le16(1); le16(1)
        le32(UInt32(SR)); le32(UInt32(SR * 2)); le16(2); le16(16)
        str("data"); le32(dataLen)
        for s in pcm { le16(UInt16(bitPattern: s)) }
        return o
    }
}
