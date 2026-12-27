// Thú Cười Kart Racing — app iOS (SwiftUI + SceneKit). Đồ hoạ 3D native, không dùng web.
import SwiftUI
import UIKit
import SceneKit
import AVFoundation
import CoreMotion

final class AppDelegate: NSObject, UIApplicationDelegate {
  static var mask: UIInterfaceOrientationMask = .portrait
  func application(_ application: UIApplication, supportedInterfaceOrientationsFor window: UIWindow?) -> UIInterfaceOrientationMask { AppDelegate.mask }
}
enum Orient {
  /// màn đua nằm ngang (cầm như vô lăng), các màn khác dựng đứng
  static func set(landscape: Bool) {
    AppDelegate.mask = landscape ? .landscape : .portrait
    guard let ws = UIApplication.shared.connectedScenes.compactMap({ $0 as? UIWindowScene }).first else { return }
    ws.windows.first?.rootViewController?.setNeedsUpdateOfSupportedInterfaceOrientations()
    ws.requestGeometryUpdate(.iOS(interfaceOrientations: landscape ? .landscape : .portrait)) { _ in }
  }
}

@main
struct ThuCuoiApp: App {
  @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate
  @StateObject private var g = Game()
  var body: some Scene { WindowGroup { RootView().environmentObject(g).statusBarHidden(true).persistentSystemOverlays(.hidden) } }
}

// ---------- lưu tiến độ ----------
struct Save: Codable {
  var stars = 0, cups = 0
  var racers = RACERS.filter { $0.price == 0 }.map(\.key), karts = ["tim", "hong"]
  var racer = "cat", kart = "tim", track = "keo", laps = 3
  var best: [String: Float] = [:]
  var sound = true
  var tiltOn: Bool? = nil
  var nightOn: Bool? = nil
  var night: Bool { get { nightOn ?? false } set { nightOn = newValue } }
  var tilt: Bool { get { tiltOn ?? true } set { tiltOn = newValue } }
  static func load() -> Save { (UserDefaults.standard.data(forKey: "tck-save2")).flatMap { try? JSONDecoder().decode(Save.self, from: $0) } ?? Save() }
  func store() { if let d = try? JSONEncoder().encode(self) { UserDefaults.standard.set(d, forKey: "tck-save2") } }
}

struct Pop: Identifiable { let id = UUID(); let text: String; let pos: CGPoint; let big: Bool; let color: Color }
struct MapDot { let p: CGPoint; let color: UInt32; let me: Bool; var racer = "" }
struct HUD { var place = 6, count = 6, lap = 1, laps = 3, time: Float = 0, item: Item? = nil, driftLevel = 0, speed: Float = 0, countdown = "", boost = false, dots: [MapDot] = [] }

final class Game: NSObject, ObservableObject, SCNSceneRendererDelegate {
  enum Screen { case home, pick, tracks, race, result }
  @Published var screen: Screen = .home 
  var uiOrient = 0 // 0 dọc, 1 ngang (nút home bên phải), 2 ngang (nút home bên trái)
  private var tiltBase: Float? = nil
  @Published var save = Save.load()
  @Published var hud = HUD()
  @Published var pops: [Pop] = []
  @Published var banner = ""
  @Published var paused = false
  @Published var results: [Race.Result] = []
  @Published var earned = 0
  @Published var cupRound = -1 // -1: đua lẻ
  @Published var cupPoints: [String: Int] = [:]
  @Published var cup: CupDef? = nil
  var cupGrid: [String]? = nil
  @Published var lastPoints: [String: Int] = [:]
  @Published var confettiScreen = 0
  @Published var bare = false
  let world = GameWorld()
  weak var view: SCNView?
  private(set) var race: Race?
  var steerL = false, steerR = false, itemTap = false, startTap = false
  @Published var mapPath: [CGPoint] = []
  @Published var mapCut: [CGPoint] = []
  /// ai vừa bắn trúng mình: mặt + lời báo
  @Published var hitBy: (racer: String, text: String)? = nil
  private var mapBox = (x: Float(0), y: Float(0), k: Float(1))
  let motion = CMMotionManager()
  private var tiltX: Float = 0
  private var last: TimeInterval = 0, slowT: Float = 0, hudT: Float = 0
  let demo = ProcessInfo.processInfo.environment["THUCUOI_DEMO"] ?? ""
  let sfx = Sfx()
  let lock = NSLock()
  private func withWorld(_ f: () -> Void) { lock.lock(); f(); lock.unlock() }

  override init() {
    super.init()
    if motion.isDeviceMotionAvailable { motion.deviceMotionUpdateInterval = 1.0 / 60; motion.startDeviceMotionUpdates() }
    world.showroom(racer: save.racer, kart: save.kart, track: save.track)
    if demo.hasPrefix("race") || demo.hasPrefix("item") {
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { self.startRace(track: self.demoTrack) }
    } else if demo == "pick" { screen = .pick } else if demo == "tracks" { screen = .tracks }
    else if demo == "critters" { world.lineup(); bare = true }
  }
  private var demoTrack: String { for t in ["bien", "nam", "tuyet", "hoa"] where demo.contains(t) { return t }; return "keo" }

  // ---------- điều khiển màn ----------
  func go(_ s: Screen) {
    if s == .home || s == .pick || s == .tracks { if world.mode != 0 { withWorld { world.showroom(racer: save.racer, kart: save.kart, track: save.track) } } }
    screen = s
  }
  func pickRacer(_ k: String) { save.racer = k; save.store(); showroom() }
  func showroom() { withWorld { world.showroom(racer: save.racer, kart: save.kart, track: save.track) } }
  func pickKart(_ k: String) { save.kart = k; save.store(); showroom() }
  func buy(racer k: String) { let p = racerDef(k).price; if save.stars >= p { save.stars -= p; save.racers.append(k); pickRacer(k); sfx.play(.win) } }
  func buy(kart k: String) { let p = kartDef(k).price; if save.stars >= p { save.stars -= p; save.karts.append(k); pickKart(k); sfx.play(.win) } }

  func startRace(track: String) {
    save.track = track; save.store()
    let r = Race(track: track, racer: save.racer, kart: save.kart, laps: demo.isEmpty ? save.laps : (demo.contains("lap1") ? 1 : 3), grid: cupRound >= 0 ? cupGrid : nil)
    if cupRound >= 0 && cupGrid == nil { cupGrid = r.karts.sorted { $0.id < $1.id }.map(\.racer) }
    world.night = demo.isEmpty ? save.night : demo.contains("night"); tiltBase = nil
    withWorld { race = r; world.build(r) }; makeMap(r.tr); hud = HUD(); hud.laps = r.laps; pops = []; banner = ""; paused = false
    screen = .race; last = 0; lastCount = 99
  }
  func startCup(_ c: CupDef = CUPS[0]) { cup = c; cupRound = 0; cupPoints = [:]; cupGrid = nil; startRace(track: c.tracks[0]) }
  func nextCup() { guard let c = cup else { return }; cupRound += 1; if cupRound < c.tracks.count { startRace(track: c.tracks[cupRound]) } else { cupRound = -1; cup = nil; go(.home) } }
  var cupStandings: [(racer: String, pts: Int)] { cupPoints.map { ($0.key, $0.value) }.sorted { $0.pts > $1.pts } }
  var cupLast: Bool { (cup?.tracks.count ?? 0) - 1 == cupRound }
  func quitRace() { withWorld { race = nil }; cupRound = -1; go(.home) }

  // ---------- vòng lặp (luồng vẽ của SceneKit) ----------
  private var lastCount = 99
  func renderer(_ renderer: SCNSceneRenderer, updateAtTime time: TimeInterval) {
    var dt = Float(last == 0 ? 1.0 / 60 : time - last); last = time; dt = min(dt, 0.05)
    // tự hạ chất lượng khi máy không giữ nổi ~45 hình/giây
    if dt > 1.0 / 42 { slowT += dt } else { slowT = max(0, slowT - dt * 0.5) }
    if slowT > 2.5 && world.quality > 0 { world.setQuality(world.quality - 1); slowT = 0 }
    lock.lock(); defer { lock.unlock() }
    guard let r = race, world.mode == 1 else { world.update(dt, events: []); return }
    var evs: [RaceEvent] = []
    if !paused && r.state != .over {
      var input = Input()
      input.steer = (steerR ? 1 : 0) - (steerL ? 1 : 0)
      if input.steer == 0, let gm = motion.deviceMotion {
        // xoay máy như vô lăng; lúc đếm ngược tự lấy tư thế đang cầm làm vị trí cân bằng
        let raw: Float = uiOrient == 1 ? -Float(gm.gravity.y) : uiOrient == 2 ? Float(gm.gravity.y) : Float(gm.gravity.x)
        if r.state == .count || tiltBase == nil { tiltBase = (tiltBase ?? raw) + (raw - (tiltBase ?? raw)) * min(1, dt * 3) }
        let gx = raw - (tiltBase ?? 0); tiltX += (gx - tiltX) * min(1, dt * 14)
        let a = abs(tiltX) < 0.04 ? 0 : (abs(tiltX) - 0.04) * 2.6
        input.steer = max(-1, min(1, tiltX < 0 ? -a : a))
      }
      input.item = itemTap; input.tap = startTap; itemTap = false; startTap = false
      if !demo.isEmpty { autopilot(r, &input) }
      let n = max(1, Int(ceil(dt / (1.0 / 60) - 0.0001))), h = dt / Float(n)
      for _ in 0..<n { r.step(h, &input); evs += r.events }
      world.update(dt, events: evs)
    } else if r.state == .over { world.update(dt, events: []) }
    hudT += dt
    let st = r.state
    let snapshot = makeHUD(r)
    DispatchQueue.main.async {
      // màn đua luôn vẽ xoay ngang trong app (không phụ thuộc xoay màn hình của máy)
      let land = self.screen == .race || self.screen == .result; self.uiOrient = land ? 1 : 0; self.world.wide = land
      self.onEvents(evs, r)
      if self.hudT > 0.06 { self.hud = snapshot; self.hudT = 0 }
      if st == .over && self.screen == .race { self.finishRace() }
    }
  }
  private func autopilot(_ r: Race, _ input: inout Input) {
    guard r.state == .race || r.state == .count else { return }
    let P = r.player, q = r.tr.sample(P.s + 6)
    input.steer = max(-1, min(1, -P.x * 0.2 + q.k * P.v * P.v * CENT / STEER))
    // ảnh kiểm tra: giữ xe đứng yên trong đường tắt / trước biển báo
    if demo.contains("cutview") && r.tr.hasCut { P.cutU = 0.35; P.cutBase = r.tr.cutS0; P.s = r.tr.cutS0 + 0.35 * r.tr.cutArc; P.x = 0; P.v = 0; return }
    if demo.contains("cutsign") && r.tr.hasCut { P.cutU = -1; P.s = r.tr.cutS0 - 48; P.x = r.tr.cutSide * 4; P.v = 0; return }
    if demo.contains("cut") && r.tr.hasCut {
      if r.state == .count { P.s = r.tr.cutS0 - 85; P.x = 0 }
      if Int(r.time * 60) % 30 == 0 { print("TCK t=\(r.time) ahead=\(r.tr.cutS0 - P.s) x=\(P.x) cutU=\(P.cutU) v=\(P.v)") }
      let ahead = r.tr.cutS0 - P.s
      if P.cutU >= 0 { input.steer = max(-1, min(1, -P.x * 0.3)) }
      else if ahead > -2 && ahead < 42 { input.steer = max(-1, min(1, (r.tr.cutSide * (ROAD_W + 3) - P.x) * 0.3 + q.k * P.v * P.v * CENT / STEER)) }
    }
    if demo.hasPrefix("item:"), let it = Item(rawValue: String(demo.dropFirst(5).prefix { $0 != ":" })) {
      if r.time > 2.0 && P.item == nil && Int(r.time * 10) % 40 == 0 { P.item = it }
      if P.item != nil && r.time > 2.2 { input.item = true }
    } else if P.item != nil && Float.random(in: 0...1) < 0.02 { input.item = true }
  }
  private func mapPt(_ w: SIMD2<Float>) -> CGPoint { CGPoint(x: CGFloat((w.x - mapBox.x) * mapBox.k), y: CGFloat((w.y - mapBox.y) * mapBox.k)) }
  private func makeMap(_ tr: Track) {
    let xs = tr.S.map(\.x), ys = tr.S.map(\.y)
    let x0 = xs.min()!, x1 = xs.max()!, y0 = ys.min()!, y1 = ys.max()!, k = 1 / max(x1 - x0, y1 - y0)
    mapBox = (x0 - (max(x1 - x0, y1 - y0) - (x1 - x0)) / 2, y0 - (max(x1 - x0, y1 - y0) - (y1 - y0)) / 2, k)
    mapPath = stride(from: 0, to: tr.N, by: 4).map { mapPt(tr.S[$0]) }
    mapCut = tr.hasCut ? [mapPt(tr.cutA), mapPt(tr.cutB)] : []
  }
  func toggleTilt() { save.tilt.toggle(); save.store() }
  private func makeHUD(_ r: Race) -> HUD {
    var h = HUD(); let P = r.player
    h.place = (r.rank().firstIndex { $0 === P } ?? 0) + 1; h.count = r.karts.count
    h.lap = min(r.laps, max(1, Int(floor(P.s / r.tr.L)) + 1)); h.laps = r.laps
    h.time = max(0, P.finished ? P.finishTime : r.time); h.item = P.item; h.driftLevel = P.drift != 0 ? P.level : 0
    h.speed = P.v; h.boost = P.boostT > 0 || P.magT > 0
    if r.state == .count { let c = Int(ceil(-r.time)); h.countdown = c >= 1 && c <= 3 ? String(c) : "" }
    h.dots = r.karts.map { k in let w = r.pos(k); return MapDot(p: mapPt(w), color: racerDef(k.racer).color, me: k === P, racer: k.racer) }.sorted { !$0.me && $1.me }
    return h
  }

  // ---------- sự kiện → chữ nảy, âm thanh, rung ----------
  private func pop(_ text: String, at id: Int, dy: CGFloat = -30, big: Bool = false, color: Color = .white) {
    guard let v = view, let p = world.project(id, in: v) else { return }
    let item = Pop(text: text, pos: CGPoint(x: p.x, y: p.y + dy), big: big, color: color)
    pops.append(item); DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { self.pops.removeAll { $0.id == item.id } }
  }
  private var hitSeq = 0
  private func showHitBy(_ racer: String, _ text: String) {
    hitSeq += 1; let cur = hitSeq; hitBy = (racer, text)
    DispatchQueue.main.asyncAfter(deadline: .now() + 2.2) { if self.hitSeq == cur { self.hitBy = nil } }
  }
  private func say(_ t: String, _ ms: Double = 1.2) { banner = t; let cur = t; DispatchQueue.main.asyncAfter(deadline: .now() + ms) { if self.banner == cur { self.banner = "" } } }
  private func onEvents(_ evs: [RaceEvent], _ r: Race) {
    if r.state == .count { let c = Int(ceil(-r.time)); if c != lastCount && c >= 1 && c <= 3 { lastCount = c; sfx.play(.beep) } }
    for e in evs {
      let me = e.id == r.playerId
      switch e.type {
      case "go": sfx.play(.go); haptic(.heavy)
      case "shortcut": if !demo.isEmpty { print("TCK shortcut enter id=\(e.id) me=\(me) t=\(r.time)") }; if me { pop(L("ĐƯỜNG TẮT!", "SHORTCUT!"), at: e.id, dy: -50, big: true, color: Color(hex: 0xFFC83C)); haptic(.medium) }
      case "hitby":
        guard e.by >= 0, e.by < r.karts.count else { break }
        let who = racerDef(r.karts[e.by].racer).name, it = e.item?.name ?? ""
        if me {
          let t = it.isEmpty ? L("\(who) chơi khăm bạn!", "\(who) pranked you!") : L("\(who) dùng \(it) với bạn!", "\(who) used \(it) on you!")
          showHitBy(r.karts[e.by].racer, t)
        } else if e.by == r.playerId {
          showHitBy(r.karts[e.id].racer, L("Bạn hạ \(racerDef(r.karts[e.id].racer).name)!", "You got \(racerDef(r.karts[e.id].racer).name)!"))
        }
      case "pickup": if me { sfx.play(.pick); haptic(.light) }
      case "turbo": if me { pop(e.start ? L("XUẤT PHÁT ĐẸP!", "GREAT START!") : L("VÈOOO!", "ZOOOM!"), at: e.id, big: true, color: Color(hex: 0xFFB43C)); sfx.play(.boost); haptic(.medium) }
      case "miniturbo": if me { pop(e.level == 3 ? L("SIÊU VÈO!", "SUPER ZOOM!") : L("VÈO!", "ZOOM!"), at: e.id, big: e.level == 3, color: e.level == 3 ? Color(hex: 0xC46BFF) : Color(hex: 0xFF9A2E)); sfx.play(.boost); haptic(.medium) }
      case "splash": pop(L("ỐI!", "SPLASH!"), at: e.id, big: true, color: Color(hex: 0x4AA8FF)); if me { sfx.play(.hit); haptic(.heavy) }
      case "stuck": pop(L("Dính rồi!", "Stuck!"), at: e.id, color: Color(hex: 0x3CD070)); if me { sfx.play(.hit); haptic(.heavy) }
      case "achoo": pop(L("Hắt xì!", "Achoo!"), at: e.id, color: Color(hex: 0x8E97BE))
      case "boing": pop("BOING!", at: e.id, big: true, color: Color(hex: 0x8FD8FF)); sfx.play(.boing)
      case "spring": if me { pop(L("BẬT NHẢY!", "JUMP!"), at: e.id, dy: -50, big: true, color: .white); sfx.play(.spring); haptic(.medium) }
      case "magnet": if me { say(L("Nam châm hút về phía trước!", "Magnet pulls you forward!")); sfx.play(.magnet) }
      case "giant": if me { pop(L("TO TƯỚNG!", "GIANT!"), at: e.id, dy: -60, big: true, color: Color(hex: 0xFFD21E)); sfx.play(.giant); haptic(.heavy) }
      case "throwsnail": if me, e.target >= 0 { say(L("Ốc sên bò tới \(racerDef(r.karts[e.target].racer).name)!", "Snail heading for \(racerDef(r.karts[e.target].racer).name)!")); sfx.play(.snail) }
      case "snailed": pop(L("Chậm như ốc!", "Slow as a snail!"), at: e.id, color: Color(hex: 0xA0F0A0))
      case "confetti": sfx.play(.confetti); if me { say(L("Bùm! Pháo giấy!", "Boom! Confetti!"), 0.9) }
      case "confused": if me { confettiScreen += 1; haptic(.light) } else { pop(L("Ơ ơ?", "Huh?"), at: e.id) }
      case "squashed": pop(L("BẸP!", "SQUASH!"), at: e.id, big: true, color: Color(hex: 0xFFE14B)); if me { sfx.play(.hit); haptic(.heavy) }
      case "dodge": pop(L("Hụt rồi!", "Missed!"), at: e.id)
      case "ouch": if e.by == r.playerId && !me { say(L("Trúng rồi! Haha", "Got 'em! Haha"), 0.9) }
      case "lap": if me { say(e.lap == r.laps ? L("Vòng cuối!", "Final lap!") : L("Vòng \(e.lap)/\(r.laps)", "Lap \(e.lap)/\(r.laps)")); sfx.play(.lap) }
      case "finish": if me { say(e.place == 1 ? L("VỀ NHẤT! YEAH!", "FIRST PLACE! YEAH!") : L("Về đích!", "Finished!"), 1.6); sfx.play(.win); haptic(.heavy) }
      case "drift": if me && e.level > 0 { sfx.play(.beep) }
      case "bump": if me { haptic(.light) }
      case "throwice": if me, e.target >= 0 { say(L("Đóng băng \(racerDef(r.karts[e.target].racer).name)!", "Freezing \(racerDef(r.karts[e.target].racer).name)!")) }
      case "frozen": pop(L("ĐÓNG BĂNG!", "FROZEN!"), at: e.id, big: true, color: Color(hex: 0x8FD8FF)); if me { sfx.play(.hit); haptic(.heavy) }
      case "fireball": if me { sfx.play(.boost) }
      case "burnt": pop(L("NÓNG QUÁ!", "TOO HOT!"), at: e.id, big: true, color: Color(hex: 0xFF6A2E)); if me { sfx.play(.hit); haptic(.heavy) }
      case "thunder": say(me ? L("SẤM SÉT! Cả đoàn bé tí!", "THUNDER! Everyone shrinks!") : L("Sấm sét!", "Thunder!"), 1.4); sfx.play(.giant); haptic(.heavy)
      case "zapped": pop(L("Bé tí!", "Tiny!"), at: e.id, color: Color(hex: 0xFFE14B))
      case "timestop": say(me ? L("NGƯNG ĐỌNG! Chỉ mình bạn chạy!", "TIME STOP! Only you can move!") : L("Ơ, đứng hình rồi!", "Uh oh, frozen in time!"), 1.6); sfx.play(.magnet); haptic(.heavy)
      case "stopped": pop(L("Đứng hình!", "Frozen!"), at: e.id, color: Color(hex: 0xC9A8FF))
      case "rocket": if me { pop(L("TÊN LỬA!", "ROCKET!"), at: e.id, dy: -50, big: true, color: Color(hex: 0xFF4F8B)); sfx.play(.boost); haptic(.heavy) }
      case "tornado": if me { say(L("Lốc xoáy cuốn phía trước!", "Tornado hits the leaders!")); sfx.play(.confetti) }
      case "whirled": pop(L("Xoay xoay!", "Spin spin!"), at: e.id, color: Color(hex: 0xB0B8D8))
      case "bomb": sfx.play(.confetti); haptic(.medium)
      case "blasted": pop(L("BÙM!", "BOOM!"), at: e.id, big: true, color: Color(hex: 0xFF7A33))
      case "ghost": if me { pop(L("TÀNG HÌNH!", "INVISIBLE!"), at: e.id, dy: -50, color: .white); sfx.play(.magnet) }
      case "steal": if me, let it = e.item { say(L("Lấy được \(it.name)!", "Stole \(it.name)!")) }
      case "rainbow": if me { pop(L("CẦU VỒNG!", "RAINBOW!"), at: e.id, dy: -50, big: true, color: Color(hex: 0xFF8FC0)); sfx.play(.win); haptic(.medium) }
      case "bees": if me, e.target >= 0 { say(L("Đàn ong bay tới \(racerDef(r.karts[e.target].racer).name)!", "Bees heading for \(racerDef(r.karts[e.target].racer).name)!")); sfx.play(.snail) }
      case "stung": pop(L("Ối ong!", "Bees!"), at: e.id, color: Color(hex: 0xFFC800)); if me { haptic(.heavy) }
      default: break
      }
    }
    sfx.engine(speed: r.player.v, boost: r.player.boostT > 0, on: screen == .race && !paused && r.state != .over)
  }
  private func haptic(_ s: UIImpactFeedbackGenerator.FeedbackStyle) { UIImpactFeedbackGenerator(style: s).impactOccurred() }

  private func finishRace() {
    guard let r = race else { return }
    results = r.results()
    let me = results.first { $0.human }!
    earned = starsFor(me.place)
    if let t = me.time { let k = r.tr.def.key; if save.best[k] == nil || t < save.best[k]! { save.best[k] = t } }
    if cupRound >= 0 {
      lastPoints = [:]
      for (i, x) in results.enumerated() { let p = POINTS[min(i, POINTS.count - 1)]; cupPoints[x.racer, default: 0] += p; lastPoints[x.racer] = p }
      if cupLast, let top = cupStandings.first?.racer {
        if top == save.racer { save.cups += 1; earned += 150; confettiScreen += 1 }
      }
    }
    save.stars += earned; save.store()
    screen = .result
  }
}

extension Color { init(hex: UInt32) { self.init(red: Double((hex >> 16) & 255) / 255, green: Double((hex >> 8) & 255) / 255, blue: Double(hex & 255) / 255) } }

// ---------- âm thanh tổng hợp (không cần file) ----------
final class Sfx {
  enum S: CaseIterable { case beep, go, pick, boost, hit, boing, lap, win, spring, magnet, giant, snail, confetti }
  private let eng = AVAudioEngine()
  private let players: [AVAudioPlayerNode] = (0..<6).map { _ in AVAudioPlayerNode() }
  private let hum = AVAudioPlayerNode(), vari = AVAudioUnitVarispeed()
  private var bufs: [S: AVAudioPCMBuffer] = [:]; private var idx = 0; private var ok = false; private var humOn = false
  private let fmt = AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 1)!
  init() {
    try? AVAudioSession.sharedInstance().setCategory(.ambient, options: [.mixWithOthers])
    for p in players { eng.attach(p); eng.connect(p, to: eng.mainMixerNode, format: fmt) }
    eng.attach(hum); eng.attach(vari); eng.connect(hum, to: vari, format: fmt); eng.connect(vari, to: eng.mainMixerNode, format: fmt)
    let spec: [S: (Float, Float, Float, Int)] = [.beep: (520, 520, 0.12, 1), .go: (780, 1040, 0.3, 1), .pick: (660, 1320, 0.18, 2), .boost: (180, 620, 0.4, 3), .hit: (420, 110, 0.35, 2),
      .boing: (300, 760, 0.28, 0), .lap: (880, 1320, 0.3, 2), .win: (523, 1046, 0.7, 2), .spring: (260, 1300, 0.35, 0), .magnet: (400, 820, 0.4, 1), .giant: (110, 330, 0.55, 2), .snail: (720, 280, 0.5, 0), .confetti: (900, 1900, 0.3, 2)]
    for (k, v) in spec { bufs[k] = tone(v.0, v.1, v.2, v.3) }
    do { try eng.start(); ok = true } catch { ok = false }
    if ok, let b = humBuf() { hum.scheduleBuffer(b, at: nil, options: .loops); hum.volume = 0 }
  }
  private func tone(_ f0: Float, _ f1: Float, _ dur: Float, _ wave: Int) -> AVAudioPCMBuffer? {
    let n = AVAudioFrameCount(44100 * dur); guard let b = AVAudioPCMBuffer(pcmFormat: fmt, frameCapacity: n) else { return nil }
    b.frameLength = n; let d = b.floatChannelData![0]; var ph: Float = 0
    for i in 0..<Int(n) { let t = Float(i) / Float(n), f = f0 * pow(f1 / f0, t); ph += 2 * .pi * f / 44100
      var s: Float
      switch wave {
      case 0: s = sin(ph)
      case 1: s = sin(ph) > 0 ? 0.5 : -0.5
      case 2: s = asin(sin(ph)) * 0.9
      default: s = (ph.truncatingRemainder(dividingBy: 2 * Float.pi) / Float.pi - 1) * 0.6
      }
      let env: Float = min(1, Float(i) / 200) * pow(1 - t, 1.6) * 0.32
      d[i] = s * env }
    return b
  }
  private func humBuf() -> AVAudioPCMBuffer? {
    let n: AVAudioFrameCount = 44100; guard let b = AVAudioPCMBuffer(pcmFormat: fmt, frameCapacity: n) else { return nil }
    b.frameLength = n; let d = b.floatChannelData![0]
    for i in 0..<Int(n) { let t = Float(i) / 44100; d[i] = (sin(2 * .pi * 90 * t) * 0.5 + sin(2 * .pi * 180 * t) * 0.25 + sin(2 * .pi * 270 * t) * 0.12) * 0.25 }
    return b
  }
  var enabled = true
  func play(_ s: S) {
    guard ok, enabled, let b = bufs[s] else { return }
    let p = players[idx % players.count]; idx += 1
    p.stop(); p.scheduleBuffer(b, at: nil); p.play()
  }
  func engine(speed: Float, boost: Bool, on: Bool) {
    guard ok else { return }
    if on && enabled { if !humOn { hum.play(); humOn = true }; hum.volume = 0.18; vari.rate = 0.7 + speed / 38 * (boost ? 1.1 : 0.8) }
    else if humOn { hum.volume = 0; hum.pause(); humOn = false }
  }
}
