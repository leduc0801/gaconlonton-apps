// Thú Cười Kart Racing — mô phỏng cuộc đua (không phụ thuộc đồ hoạ).
// Toạ độ đường: s = quãng đường dọc tâm (cộng dồn qua các vòng), x = lệch ngang (âm = trái).
import Foundation
import simd

let ROAD_W: Float = 9
let LANES: [Float] = [-6, 0, 6]
let FENCE: Float = ROAD_W + 4

struct RacerDef { let key, name, en, skill: String; let speed, accel, grip: Float; var heavy = false; var price = 0; var drift: Float = 1; let model: String; let color: UInt32 }
struct KartDef { let key, name: String; var price = 0; let model: String; let color: UInt32 }
struct ItemDef { let key, name: String }
struct TrackDef { let key, name: String; let pts: [SIMD2<Float>] }

let RACERS: [RacerDef] = [
  RacerDef(key: "cat", name: "Mèo Cam", en: "Mango", skill: "Vào cua gắt", speed: 0.7, accel: 0.9, grip: 1.0, heavy: false, price: 0, drift: 1.0, model: "cat", color: 0xFFA65A),
  RacerDef(key: "dog", name: "Cún Vàng", en: "Buddy", skill: "Cân bằng", speed: 0.8, accel: 0.8, grip: 0.85, heavy: false, price: 0, drift: 1.0, model: "dog", color: 0xF2C27A),
  RacerDef(key: "bunny", name: "Thỏ Hồng", en: "Bunbun", skill: "Tăng tốc nhanh", speed: 0.75, accel: 0.95, grip: 0.9, heavy: false, price: 0, drift: 1.0, model: "bunny", color: 0xFF9EC0),
  RacerDef(key: "bear", name: "Gấu Nâu", en: "Bobo", skill: "Nặng, khó bị đẩy", speed: 0.85, accel: 0.7, grip: 0.85, heavy: true, price: 0, drift: 1.0, model: "bear", color: 0xB97A4E),
  RacerDef(key: "panda", name: "Gấu Trúc", en: "Pando", skill: "Trượt dài", speed: 0.8, accel: 0.8, grip: 0.9, heavy: false, price: 0, drift: 1.2, model: "panda", color: 0x2B2B38),
  RacerDef(key: "pig", name: "Heo Ủn", en: "Oinky", skill: "Nặng, khó bị đẩy", speed: 0.85, accel: 0.75, grip: 0.8, heavy: true, price: 0, drift: 1.0, model: "pig", color: 0xFFB3C7),
  RacerDef(key: "fox", name: "Cáo Cam", en: "Foxy", skill: "Tốc độ cao", speed: 0.95, accel: 0.65, grip: 0.8, heavy: false, price: 0, drift: 1.0, model: "fox", color: 0xFF7A33),
  RacerDef(key: "chick", name: "Gà Con", en: "Peep", skill: "Tăng tốc nhanh", speed: 0.7, accel: 1.0, grip: 0.9, heavy: false, price: 0, drift: 1.0, model: "chick", color: 0xFFE14B),
  RacerDef(key: "penguin", name: "Cánh Cụt", en: "Pingu", skill: "Trượt dài", speed: 0.8, accel: 0.8, grip: 0.85, heavy: false, price: 0, drift: 1.3, model: "penguin", color: 0x34405E),
  RacerDef(key: "frog", name: "Ếch Xanh", en: "Hoppy", skill: "Vào cua gắt", speed: 0.75, accel: 0.85, grip: 1.0, heavy: false, price: 150, drift: 1.0, model: "frog", color: 0x74D66A),
  RacerDef(key: "mouse", name: "Chuột Xám", en: "Squeak", skill: "Tăng tốc nhanh", speed: 0.72, accel: 1.0, grip: 0.95, heavy: false, price: 150, drift: 1.0, model: "mouse", color: 0xC9CCD9),
  RacerDef(key: "tiger", name: "Hổ Con", en: "Stripes", skill: "Tốc độ cao", speed: 1.0, accel: 0.6, grip: 0.75, heavy: false, price: 250, drift: 1.0, model: "tiger", color: 0xFFAE33),
  RacerDef(key: "duck", name: "Vịt Bông", en: "Quacky", skill: "Trượt dài", speed: 0.8, accel: 0.85, grip: 0.85, heavy: false, price: 250, drift: 1.3, model: "duck", color: 0x3CA0FF),
  RacerDef(key: "monkey", name: "Khỉ Con", en: "Momo", skill: "Vào cua gắt", speed: 0.8, accel: 0.85, grip: 1.0, heavy: false, price: 300, drift: 1.1, model: "monkey", color: 0xA86A45),
  RacerDef(key: "sheep", name: "Cừu Bông", en: "Fluffy", skill: "Nặng, khó bị đẩy", speed: 0.88, accel: 0.7, grip: 0.85, heavy: true, price: 350, drift: 1.0, model: "sheep", color: 0xF0F0F0),
]
let KARTS: [KartDef] = [
  KartDef(key: "tim", name: "Kart Tím", model: "kart_e", color: 0x9B8CFF),
  KartDef(key: "hong", name: "Kart Hồng", model: "kart_b", color: 0xFF8CB4),
  KartDef(key: "vang", name: "Kart Vàng", price: 200, model: "kart_c", color: 0xFFC83C),
  KartDef(key: "bacha", name: "Kart Bạc Hà", price: 250, model: "kart_d", color: 0x50D2AA),
  KartDef(key: "dao", name: "Kart Đào", price: 350, model: "kart_a", color: 0xFFB48C),
]
enum Item: String, CaseIterable { case turbo, balloon, jelly, shield, rain, spring, magnet, giant, snail, confetti, ice, fire, thunder, freeze, rocket, tornado, bomb, ghost, rainbow, bees
  var name: String {
    switch self {
    case .turbo: return "Cà rốt Turbo"
    case .balloon: return "Bóng nước"
    case .jelly: return "Kẹo dẻo dính"
    case .shield: return "Khiên bong bóng"
    case .rain: return "Mây mưa"
    case .spring: return "Lò xo nhảy"
    case .magnet: return "Nam châm kẹo"
    case .giant: return "Bánh phồng to"
    case .snail: return "Ốc sên chậm"
    case .confetti: return "Pháo giấy"
    case .ice: return "Băng giá"
    case .fire: return "Cầu lửa"
    case .thunder: return "Sấm sét"
    case .freeze: return "Đồng hồ ngưng"
    case .rocket: return "Tên lửa sao"
    case .tornado: return "Lốc xoáy"
    case .bomb: return "Bom kẹo"
    case .ghost: return "Áo tàng hình"
    case .rainbow: return "Cầu vồng thần"
    case .bees: return "Đàn ong"
    }
  }
}
let TRACKS: [TrackDef] = [
  TrackDef(key: "keo", name: "Đồi Kẹo", pts: [[0, 0], [90, -6], [150, 30], [160, 100], [110, 150], [40, 140], [10, 190], [-60, 200], [-120, 150], [-110, 70], [-60, 20]]),
  TrackDef(key: "bien", name: "Biển Kem", pts: [[0, 0], [110, 0], [190, 40], [200, 120], [140, 160], [70, 120], [20, 150], [-60, 170], [-130, 120], [-120, 40], [-60, 0]]),
  TrackDef(key: "tuyet", name: "Đường Tuyết", pts: [[0, 0], [100, 0], [175, 45], [180, 125], [120, 175], [40, 165], [0, 115], [-70, 150], [-140, 110], [-145, 35], [-75, -15]]),
  TrackDef(key: "hoa", name: "Vườn Hoa", pts: [[0, 0], [80, -30], [160, -10], [205, 60], [155, 110], [175, 180], [95, 215], [25, 170], [-45, 205], [-120, 160], [-115, 75], [-60, 25]]),
  TrackDef(key: "nam", name: "Rừng Nấm", pts: [[0, 0], [70, -20], [130, 10], [120, 80], [170, 130], [130, 200], [40, 190], [0, 130], [-70, 150], [-130, 100], [-100, 20], [-50, -10]]),
]
func racerDef(_ k: String) -> RacerDef { RACERS.first { $0.key == k } ?? RACERS[0] }
func kartDef(_ k: String) -> KartDef { KARTS.first { $0.key == k } ?? KARTS[0] }
func trackDef(_ k: String) -> TrackDef { TRACKS.first { $0.key == k } ?? TRACKS[0] }
/// điểm kiểu F1 cho 6 xe
let POINTS = [25, 18, 15, 12, 10, 8]
struct CupDef { let key, name: String; let tracks: [String] }
let CUPS: [CupDef] = [
  CupDef(key: "keo", name: "Cúp Kẹo Ngọt", tracks: ["keo", "hoa", "bien"]),
  CupDef(key: "tuyet", name: "Cúp Băng Tuyết", tracks: ["tuyet", "nam", "keo", "bien"]),
  CupDef(key: "sao", name: "Cúp Siêu Sao", tracks: ["keo", "bien", "tuyet", "hoa", "nam"]),
]
func starsFor(_ place: Int) -> Int { [60, 40, 30, 20, 15, 10][max(0, min(5, place - 1))] }

// ---------- đường đua ----------
final class Track {
  let def: TrackDef; let L: Float; let N: Int; let step: Float
  let S: [SIMD2<Float>], tan: [SIMD2<Float>], nor: [SIMD2<Float>], kap: [Float]
  init(_ def: TrackDef, scale: Float = 1.25) {
    self.def = def
    let P = def.pts.map { $0 * scale }, n = P.count
    var raw: [SIMD2<Float>] = []
    for i in 0..<n {
      let p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n]
      for k in 0..<60 { let t = Float(k) / 60, t2 = t * t, t3 = t2 * t
        let c0: SIMD2<Float> = 2 * p1
        let c1: SIMD2<Float> = p2 - p0
        let c2a: SIMD2<Float> = 2 * p0 - 5 * p1
        let c2: SIMD2<Float> = c2a + 4 * p2 - p3
        let c3a: SIMD2<Float> = 3 * p1 - p0
        let c3: SIMD2<Float> = c3a - 3 * p2 + p3
        let sum: SIMD2<Float> = c0 + c1 * t + c2 * t2 + c3 * t3
        raw.append(0.5 * sum) }
    }
    var cum: [Float] = [0]
    for i in 1...raw.count { cum.append(cum[i - 1] + simd_distance(raw[i - 1], raw[i % raw.count])) }
    let L = cum[raw.count], N = Int((L / 1.5).rounded())
    var S: [SIMD2<Float>] = []; var j = 0
    for i in 0..<N {
      let d = Float(i) * L / Float(N)
      while cum[j + 1] < d { j += 1 }
      let a = raw[j], b = raw[(j + 1) % raw.count], den = cum[j + 1] - cum[j]
      let t = (d - cum[j]) / (den == 0 ? 1 : den)
      S.append(a + (b - a) * t)
    }
    let step = L / Float(N)
    var tan: [SIMD2<Float>] = [], nor: [SIMD2<Float>] = [], kap: [Float] = []
    for i in 0..<N { let t = simd_normalize(S[(i + 1) % N] - S[(i - 1 + N) % N]); tan.append(t); nor.append([-t.y, t.x]) }
    for i in 0..<N { let a = tan[(i - 2 + N) % N], b = tan[(i + 2) % N]; kap.append((a.x * b.y - a.y * b.x) / (4 * step)) }
    var ks: [Float] = []
    for i in 0..<N { var s: Float = 0; for d in -4...4 { s += kap[(i + d + N) % N] }; ks.append(s / 9) }
    self.L = L; self.N = N; self.step = step; self.S = S; self.tan = tan; self.nor = nor; self.kap = ks
  }
  struct Sample { let p, t, n: SIMD2<Float>; let k: Float }
  func sample(_ s: Float) -> Sample {
    let u = (s.truncatingRemainder(dividingBy: L) + L).truncatingRemainder(dividingBy: L) / step
    let i = Int(u) % N, j = (i + 1) % N, t = u - Float(Int(u))
    return Sample(p: S[i] + (S[j] - S[i]) * t, t: tan[i] + (tan[j] - tan[i]) * t, n: nor[i] + (nor[j] - nor[i]) * t, k: kap[i] + (kap[j] - kap[i]) * t)
  }
  func worldPos(_ s: Float, _ x: Float) -> SIMD2<Float> { let q = sample(s); return q.p + q.n * x }
}

// ---------- cuộc đua ----------
let VMAX: Float = 38, CENT: Float = 0.34, STEER: Float = 17

struct RNG { var s: UInt64 = 1
  mutating func next() -> Float { s = (s &* 16807) % 2147483647; return Float(Double(s - 1) / 2147483646) } }

struct RaceEvent { let type: String; let id: Int; var item: Item? = nil; var level = 0; var place = 0; var by = -1; var target = -1; var lap = 0; var start = false }

final class Kart {
  let id: Int; let racer: String; let kart: String; let human: Bool
  var s: Float, x: Float, v: Float = 0, steer: Float = 0, yaw: Float = 0
  var item: Item? = nil
  var boostT: Float = 0, spinT: Float = 0, slowT: Float = 0, rainT: Float = 0, jumpT: Float = 0, magT: Float = 0, bigT: Float = 0, snailT: Float = 0, confT: Float = 0
  var shield = false
  var frozenT: Float = 0, tinyT: Float = 0, stopT: Float = 0, rocketT: Float = 0, invisT: Float = 0, rainbowT: Float = 0
  var drift: Float = 0, driftT: Float = 0, charge: Float = 0, level = 0
  var finished = false, finishTime: Float = 0, lap = -99
  var aiLane: Float, aiLaneT: Float = 0, aiSkill: Float, aiUseT: Float
  init(id: Int, racer: String, kart: String, human: Bool, s: Float, x: Float, skill: Float, useT: Float) {
    self.id = id; self.racer = racer; self.kart = kart; self.human = human; self.s = s; self.x = x; aiLane = x; aiSkill = skill; aiUseT = useT
  }
}
struct Shot { var s, x, v, life: Float; let owner: Int; var kind = 0 }
struct Hazard { var s, x, life: Float; let owner: Int }
struct Cloud { let target: Int; var t: Float }
struct SnailShot { let target, owner: Int; var t: Float; var done = false; var kind = 0 }
struct Bubble { let s, x: Float; var t: Float }
enum RaceState { case count, race, done, over }
struct Input { var steer: Float = 0; var item = false; var tap = false }

final class Race {
  let tr: Track; let laps: Int
  var karts: [Kart] = []; var bubbles: [Bubble] = []
  var hazards: [Hazard] = [], shots: [Shot] = [], clouds: [Cloud] = [], snails: [SnailShot] = []
  var time: Float = -3.2; var state: RaceState = .count; var events: [RaceEvent] = []
  var finishOrder: [Int] = []; var playerId = 0; var startBoostWindow = false; var doneAt: Float = 0
  var rng = RNG()
  var player: Kart { karts[playerId] }

  init(track: String, racer: String, kart: String, laps: Int = 3, seed: UInt64 = UInt64(Date().timeIntervalSince1970) % 100000, grid fixed: [String]? = nil) {
    tr = Track(trackDef(track)); self.laps = laps; rng.s = seed % 2147483646 + 1
    var others = RACERS.map(\.key).filter { $0 != racer }
    for i in stride(from: others.count - 1, to: 0, by: -1) { let j = Int(rng.next() * Float(i + 1)) % (i + 1); others.swapAt(i, j) }
    let grid = fixed ?? Array(([racer] + others).prefix(6))
    let order = Array(grid.dropFirst()) + [grid[0]]
    for (i, r) in order.enumerated() {
      let isP = r == racer
      let k = Kart(id: i, racer: r, kart: isP ? kart : KARTS[(i + 2) % KARTS.count].key, human: isP,
                   s: -6 - Float(i / 3) * 7 - Float(i % 3) * 0.8, x: LANES[i % 3], skill: 0.9 + rng.next() * 0.1, useT: 1 + rng.next() * 2)
      karts.append(k); if isP { playerId = i }
    }
    for q in 0..<4 { let s0 = tr.L * (Float(q) + 0.45) / 4; for x in LANES { bubbles.append(Bubble(s: s0, x: x, t: 0)) } }
  }

  func rank() -> [Kart] {
    karts.sorted { a, b in
      if a.finished && b.finished { return a.finishTime < b.finishTime }
      if a.finished != b.finished { return a.finished }
      return a.s > b.s
    }
  }
  private func emit(_ k: Kart?, _ type: String, _ f: (inout RaceEvent) -> Void = { _ in }) { var e = RaceEvent(type: type, id: k?.id ?? -1); f(&e); events.append(e) }

  private func rollItem(_ k: Kart) -> Item {
    let r = rank(); let back = Float(r.firstIndex { $0 === k } ?? 0) / Float(karts.count - 1)
    let ai: Float = k.human ? 1 : 0.35
    var pool: [(Item, Float)] = [(.turbo, 2 + back * 2), (.balloon, 2.2), (.jelly, 1.6 - back), (.shield, 1.1), (.rain, back * 1.8), (.spring, 1.2), (.magnet, 0.5 + back * 1.6), (.giant, back * 1.6), (.snail, 0.5 + back * 1.1), (.confetti, 1.0)]
    pool += [(.ice, 1.3), (.fire, 1.6), (.thunder, (0.2 + back * 1.2) * ai), (.freeze, (0.2 + back * 1.0) * ai), (.rocket, back * 1.6), (.tornado, 1.0), (.bomb, 1.3), (.ghost, 0.9), (.rainbow, 0.4 + back), (.bees, 0.5 + back)]
    let sum = pool.reduce(0) { $0 + max(0, $1.1) }; var x = rng.next() * sum
    for (it, w) in pool { x -= max(0, w); if x <= 0 { return it } }
    return .turbo
  }

  @discardableResult func hit(_ k: Kart, _ kind: String) -> Bool {
    if k.bigT > 0 && kind != "rain" { emit(k, "boing"); return false }
    if k.jumpT > 0 && kind != "rain" && kind != "snail" { emit(k, "dodge"); return false }
    if k.rocketT > 0 || k.invisT > 0 || k.rainbowT > 0 { emit(k, "dodge"); return false }
    if k.shield { k.shield = false; emit(k, "boing"); return false }
    switch kind {
    case "balloon": k.spinT = 1.3; k.drift = 0; k.charge = 0; emit(k, "splash")
    case "jelly": k.slowT = 1.6; emit(k, "stuck")
    case "rain": k.rainT = 3; emit(k, "rain")
    case "snail": k.snailT = 3; emit(k, "snailed")
    case "confetti": k.confT = 1.8; emit(k, "confused")
    case "squash": k.spinT = 0.7; emit(k, "squashed")
    case "fire": k.spinT = 1.4; k.drift = 0; k.charge = 0; emit(k, "burnt")
    case "ice": k.frozenT = 1.6; k.drift = 0; k.charge = 0; emit(k, "frozen")
    case "zap": k.tinyT = 3; k.spinT = max(k.spinT, 0.5); k.drift = 0; emit(k, "zapped")
    case "stop": k.stopT = 2.2; k.drift = 0; k.charge = 0; emit(k, "stopped")
    case "whirl": k.spinT = 1.1; k.drift = 0; emit(k, "whirled")
    case "blast": k.spinT = 1.2; k.drift = 0; emit(k, "blasted")
    case "bees": k.slowT = 1.0; k.spinT = 0.8; emit(k, "stung")
    default: break
    }
    return true
  }

  func useItem(_ k: Kart) {
    guard let it = k.item, !k.finished else { return }
    k.item = nil
    switch it {
    case .turbo: k.boostT = max(k.boostT, 1.3); emit(k, "turbo")
    case .shield: k.shield = true; emit(k, "shield")
    case .balloon: shots.append(Shot(s: k.s + 2.5, x: k.x, v: max(k.v, 10) + 30, life: 2.6, owner: k.id)); emit(k, "throw")
    case .jelly: hazards.append(Hazard(s: k.s - 3, x: k.x, life: 30, owner: k.id)); emit(k, "drop")
    case .rain:
      let r = rank().filter { !$0.finished }
      if let tg = (r.first === k ? (r.count > 1 ? r[1] : nil) : r.first) { clouds.append(Cloud(target: tg.id, t: 0)); emit(k, "rainCast") { $0.target = tg.id }; if hit(tg, "rain") { emit(tg, "achoo") } }
    case .spring: k.jumpT = 1.1; k.boostT = max(k.boostT, 0.5); emit(k, "spring")
    case .magnet: k.magT = 2.6; emit(k, "magnet")
    case .giant: k.bigT = 5; emit(k, "giant")
    case .snail:
      let r = rank().filter { !$0.finished }
      if let i = r.firstIndex(where: { $0 === k }) {
        let tg: Kart? = i > 0 ? r[i - 1] : (r.count > 1 ? r[1] : nil)
        if let tg { snails.append(SnailShot(target: tg.id, owner: k.id, t: 0)); emit(k, "throwsnail") { $0.target = tg.id } }
      }
    case .confetti:
      emit(k, "confetti")
      for o in karts where o !== k && !o.finished && o.s - k.s > -4 && o.s - k.s < 32 { hit(o, "confetti") }
    case .ice:
      if let tg = nearestAhead(k) ?? rank().first(where: { $0 !== k && !$0.finished }) { emit(k, "throwice") { $0.target = tg.id }; hit(tg, "ice") }
    case .fire: shots.append(Shot(s: k.s + 2.5, x: k.x, v: max(k.v, 10) + 45, life: 2.2, owner: k.id, kind: 1)); emit(k, "fireball")
    case .thunder: emit(k, "thunder"); for o in karts where o !== k && !o.finished { hit(o, "zap") }
    case .freeze: emit(k, "timestop"); for o in karts where o !== k && !o.finished { hit(o, "stop") }
    case .rocket: k.rocketT = 2.8; k.boostT = max(k.boostT, 2.8); emit(k, "rocket")
    case .tornado: emit(k, "tornado"); for o in karts where o !== k && !o.finished && o.s - k.s > -6 && o.s - k.s < 45 { hit(o, "whirl") }
    case .bomb:
      emit(k, "bomb"); let bs = k.s + 22
      for o in karts where o !== k && !o.finished && abs(o.s - bs) < 10 { hit(o, "blast") }
    case .ghost:
      k.invisT = 3.2; emit(k, "ghost")
      if let v = karts.filter({ $0 !== k && $0.item != nil && $0.s > k.s }).min(by: { $0.s < $1.s }) { let got = v.item; k.item = got; v.item = nil; emit(k, "steal") { $0.target = v.id; $0.item = got } }
    case .rainbow: k.rainbowT = 4; emit(k, "rainbow")
    case .bees:
      let r = rank().filter { !$0.finished && $0 !== k }
      if let tg = r.first { snails.append(SnailShot(target: tg.id, owner: k.id, t: 0, kind: 1)); emit(k, "bees") { $0.target = tg.id } }
    }
  }

  private func nearestAhead(_ k: Kart) -> Kart? { karts.filter { $0 !== k && $0.s > k.s && $0.s - k.s < 45 }.min { $0.s < $1.s } }

  private func aiThink(_ k: Kart, _ dt: Float) {
    k.aiLaneT -= dt
    if k.aiLaneT <= 0 { k.aiLane = LANES[Int(rng.next() * 3) % 3]; k.aiLaneT = 2 + rng.next() * 3 }
    var tx = k.aiLane
    if k.item == nil {
      let ks = k.s.truncatingRemainder(dividingBy: tr.L)
      if let b = bubbles.filter({ $0.t <= 0 && (($0.s - ks + tr.L).truncatingRemainder(dividingBy: tr.L)) < 35 }).min(by: { abs($0.x - k.x) < abs($1.x - k.x) }) { tx = b.x }
    }
    for h in hazards {
      let ds = ((h.s - k.s).truncatingRemainder(dividingBy: tr.L) + tr.L).truncatingRemainder(dividingBy: tr.L)
      if ds < 20 && abs(h.x - tx) < 3 { tx = h.x > 0 ? h.x - 6 : h.x + 6 }
    }
    if k.magT > 0, let a = nearestAhead(k) { tx = a.x }
    let q = tr.sample(k.s + 6), comp = q.k * k.v * k.v * CENT / STEER
    let wob: Float = k.confT > 0 ? sin(time * 9 + Float(k.id)) * 0.7 : 0
    k.steer = max(-1, min(1, (tx - k.x) * 0.22 + comp + wob))
    k.aiUseT -= dt
    if k.item != nil && k.aiUseT <= 0 {
      k.aiUseT = 0.8 + rng.next() * 2
      let ahead = karts.contains { $0 !== k && !$0.finished && $0.s - k.s > 3 && $0.s - k.s < 30 && abs($0.x - k.x) < 3 }
      let behind = karts.contains { $0 !== k && k.s - $0.s > 2 && k.s - $0.s < 15 }
      let anyAhead = karts.contains { $0 !== k && $0.s - k.s > 2 && $0.s - k.s < 30 }
      if k.item == .balloon && !ahead && rng.next() < 0.6 { return }
      if k.item == .jelly && !behind && rng.next() < 0.6 { return }
      if (k.item == .magnet || k.item == .confetti) && !anyAhead && rng.next() < 0.7 { return }
      useItem(k)
    }
  }

  func step(_ dt: Float, _ input: inout Input) {
    events.removeAll(keepingCapacity: true)
    time += dt
    if state == .count {
      if input.tap && time > -0.55 && time < 0 { startBoostWindow = true }
      if input.tap && time <= -0.55 { startBoostWindow = false }
      input.tap = false
      if time >= 0 {
        state = .race
        if startBoostWindow { player.boostT = 1.2; emit(player, "turbo") { $0.start = true } }
        for k in karts where !k.human && rng.next() < 0.4 { k.boostT = 0.8 }
        emit(nil, "go")
      }
      return
    }
    for k in karts {
      let st = racerDef(k.racer)
      if k.human && !k.finished {
        let wob: Float = k.confT > 0 ? sin(time * 9) * 0.35 : 0
        k.steer = k.frozenT > 0 || k.stopT > 0 ? 0 : max(-1, min(1, input.steer + wob))
        if input.item { useItem(k) }
      } else { aiThink(k, dt) }
      var vmax = VMAX * (0.86 + 0.14 * st.speed)
      if !k.human && !k.finished {
        let gap = k.s - player.s
        vmax *= k.aiSkill * (gap > 30 ? 0.93 : gap < -30 ? 1.08 : 1)
      }
      if k.boostT > 0 { vmax *= 1.45 }
      if k.slowT > 0 { vmax *= 0.35 }
      if k.rainT > 0 { vmax *= 0.75 }
      if k.snailT > 0 { vmax *= 0.62 }
      if k.confT > 0 { vmax *= 0.88 }
      if k.magT > 0 { vmax *= 1.3 }
      if k.bigT > 0 { vmax *= 1.08 }
      if k.tinyT > 0 { vmax *= 0.7 }
      if k.rocketT > 0 { vmax *= 1.15 }
      if k.rainbowT > 0 { vmax *= 1.22 }
      if k.jumpT > 0 { vmax *= 1.12 }
      let off = abs(k.x) > ROAD_W + 0.3 && k.jumpT <= 0
      if off { vmax *= 0.6 }
      if k.frozenT > 0 || k.stopT > 0 { k.v *= pow(0.01, dt) }
      else if k.spinT > 0 { k.v *= pow(0.25, dt) }
      else {
        let acc = (20 + 12 * st.accel) * (k.boostT > 0 ? 2 : 1)
        let d = vmax - k.v
        k.v += (d > 0 ? 1 : -1) * min(abs(d), (k.v > vmax ? 30 : acc) * dt)
      }
      let q = tr.sample(k.s)
      let ctrl: Float = k.spinT > 0 || k.frozenT > 0 || k.stopT > 0 ? 0 : 1
      if k.rocketT > 0 { k.steer = max(-1, min(1, -k.x * 0.2 + q.k * k.v * k.v * CENT / STEER)); k.drift = 0 }
      let grip = 0.75 + 0.35 * st.grip
      var lat = k.steer * STEER * grip * min(1, k.v / 10) * ctrl
      if k.drift != 0 {
        lat = (k.steer * 0.7 + k.drift * 0.55) * STEER * grip * 1.1
        k.charge += dt * st.drift * (abs(k.steer) > 0.5 ? 1.2 : 0.7)
        let lv = k.charge > 2.4 ? 3 : k.charge > 1.4 ? 2 : k.charge > 0.6 ? 1 : 0
        if lv != k.level { k.level = lv; emit(k, "drift") { $0.level = lv } }
        if abs(k.steer) < 0.25 || k.spinT > 0 || k.v < 8 {
          if k.level > 0 && k.spinT <= 0 { k.boostT = max(k.boostT, [0, 0.6, 1, 1.5][k.level]); let l = k.level; emit(k, "miniturbo") { $0.level = l } }
          k.drift = 0; k.charge = 0; k.level = 0
        }
      } else {
        if abs(k.steer) > 0.75 && k.v > 14 && ctrl > 0 { k.driftT += dt; if k.driftT > 0.22 { k.drift = k.steer > 0 ? 1 : -1; k.charge = 0; emit(k, "driftstart") } }
        else { k.driftT = 0 }
      }
      if k.magT > 0 && k.human, let a = nearestAhead(k) { k.x += max(-6, min(6, (a.x - k.x) * 2)) * dt }
      k.x += (lat - q.k * k.v * k.v * CENT) * dt
      if k.x > FENCE { k.x = FENCE; k.v *= 0.97 }
      if k.x < -FENCE { k.x = -FENCE; k.v *= 0.97 }
      k.yaw = (k.drift != 0 ? k.drift * 0.5 : k.steer * 0.18) + (k.spinT > 0 ? (1.3 - k.spinT) * 9 : 0)
      k.s += k.v * dt
      k.boostT = max(0, k.boostT - dt); k.spinT = max(0, k.spinT - dt); k.slowT = max(0, k.slowT - dt); k.rainT = max(0, k.rainT - dt)
      k.jumpT = max(0, k.jumpT - dt); k.magT = max(0, k.magT - dt); k.bigT = max(0, k.bigT - dt); k.snailT = max(0, k.snailT - dt); k.confT = max(0, k.confT - dt)
      k.frozenT = max(0, k.frozenT - dt); k.tinyT = max(0, k.tinyT - dt); k.stopT = max(0, k.stopT - dt); k.rocketT = max(0, k.rocketT - dt); k.invisT = max(0, k.invisT - dt); k.rainbowT = max(0, k.rainbowT - dt)
      if !k.finished && k.s >= Float(laps) * tr.L {
        k.finished = true; k.finishTime = time; finishOrder.append(k.id); let p = finishOrder.count
        emit(k, "finish") { $0.place = p }
      }
      let lap = Int(floor(k.s / tr.L))
      if lap != k.lap { if k.lap != -99 && lap > 0 && lap < laps { emit(k, "lap") { $0.lap = lap + 1 } }; k.lap = lap }
    }
    // va chạm giữa xe
    for i in 0..<karts.count { for j in (i + 1)..<karts.count {
      let a = karts[i], b = karts[j], ds = b.s - a.s, dx = b.x - a.x
      if abs(ds) < 2.6 && abs(dx) < 2.2 {
        let push = (2.2 - abs(dx)) * 0.5 * (dx >= 0 ? 1 : -1)
        let wa: Float = racerDef(a.racer).heavy ? 0.3 : 0.5, wb: Float = racerDef(b.racer).heavy ? 0.3 : 0.5
        a.x -= push * wa * 2 * (wa / (wa + wb)) * 2; b.x += push * wb * 2 * (wb / (wa + wb)) * 2
        if abs(ds) < 1.6 { if ds > 0 { a.v *= 0.985 } else { b.v *= 0.985 } }
        if a.bigT > 0 && b.bigT <= 0 && b.spinT <= 0 { hit(b, "squash") }
        if b.bigT > 0 && a.bigT <= 0 && a.spinT <= 0 { hit(a, "squash") }
        if a.human || b.human { emit(a.human ? a : b, "bump") }
      }
    } }
    // bong bóng vật phẩm
    for bi in bubbles.indices {
      bubbles[bi].t = max(0, bubbles[bi].t - dt)
      if bubbles[bi].t > 0 { continue }
      for k in karts {
        let ds = ((k.s - bubbles[bi].s).truncatingRemainder(dividingBy: tr.L) + tr.L).truncatingRemainder(dividingBy: tr.L)
        if (ds < 1.8 || ds > tr.L - 1.8) && abs(k.x - bubbles[bi].x) < 2.4 {
          bubbles[bi].t = 3
          emit(k, "pop")
          if k.item == nil && !k.finished { let it = rollItem(k); k.item = it; emit(k, "pickup") { $0.item = it } }
          break
        }
      }
    }
    // bóng nước bay
    for si in shots.indices {
      shots[si].s += shots[si].v * dt; shots[si].life -= dt
      for k in karts {
        if k.id == shots[si].owner && shots[si].life > 2.3 { continue }
        if abs(k.s - shots[si].s) < 2 && abs(k.x - shots[si].x) < 2.2 && shots[si].life > 0 {
          shots[si].life = 0; if hit(k, shots[si].kind == 1 ? "fire" : "balloon") { let o = shots[si].owner; emit(k, "ouch") { $0.by = o } }
        }
      }
    }
    shots.removeAll { $0.life <= 0 }
    for hi in hazards.indices {
      hazards[hi].life -= dt
      for k in karts {
        let ds = ((k.s - hazards[hi].s).truncatingRemainder(dividingBy: tr.L) + tr.L).truncatingRemainder(dividingBy: tr.L)
        if (ds < 1.6 || ds > tr.L - 1.6) && abs(k.x - hazards[hi].x) < 2.2 && k.slowT <= 0 && hazards[hi].life > 0 {
          if k.id == hazards[hi].owner && hazards[hi].life > 29 { continue }
          hazards[hi].life = 0; hit(k, "jelly")
        }
      }
    }
    hazards.removeAll { $0.life <= 0 }
    for i in snails.indices { snails[i].t += dt; if !snails[i].done && snails[i].t > (snails[i].kind == 1 ? 0.7 : 0.9) { snails[i].done = true; hit(karts[snails[i].target], snails[i].kind == 1 ? "bees" : "snail") } }
    snails.removeAll { $0.t >= 4 }
    for i in clouds.indices { clouds[i].t += dt }
    clouds.removeAll { $0.t >= 3 }
    if player.finished && state == .race { state = .done; doneAt = time }
    if state == .done && (finishOrder.count == karts.count || time - doneAt > 8) { state = .over }
    input.item = false
  }

  struct Result { let id: Int; let racer: String; let human: Bool; let place: Int; let time: Float? }
  func results() -> [Result] { rank().enumerated().map { Result(id: $1.id, racer: $1.racer, human: $1.human, place: $0 + 1, time: $1.finished ? $1.finishTime : nil) } }
}
