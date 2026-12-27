// Giao diện: trang chính, chọn tay đua/xe, chọn đường, HUD khi đua, kết quả.
import SwiftUI
import SceneKit

struct SceneHost: UIViewRepresentable {
  @EnvironmentObject var g: Game
  func makeUIView(context: Context) -> SCNView {
    let v = SCNView(frame: .zero, options: [SCNView.Option.preferredRenderingAPI.rawValue: SCNRenderingAPI.metal.rawValue])
    v.scene = g.world.scene; v.pointOfView = g.world.eye; v.delegate = g
    v.antialiasingMode = .multisampling4X; v.isPlaying = true; v.rendersContinuously = true
    v.preferredFramesPerSecond = 60; v.backgroundColor = .black; v.isJitteringEnabled = false
    g.view = v
    return v
  }
  func updateUIView(_ v: SCNView, context: Context) {}
}

struct RootView: View {
  @EnvironmentObject var g: Game
  var body: some View {
    ZStack {
      if g.screen == .race || g.screen == .result {
        // màn đua: app tự xoay ngang 90° (cầm máy như vô lăng), máy có xoay thế nào cũng không đổi
        GeometryReader { geo in
          ZStack {
            SceneHost()
            Group { if g.screen == .race { RaceHUD() } else { ZStack { RaceHUD().allowsHitTesting(false); ResultView() } } }
              .padding(.horizontal, 34).padding(.vertical, 6)
          }
          .frame(width: geo.size.height, height: geo.size.width)
          .rotationEffect(.degrees(90))
          .position(x: geo.size.width / 2, y: geo.size.height / 2)
        }.ignoresSafeArea()
      } else {
        SceneHost().ignoresSafeArea()
        if g.bare { EmptyView() } else {
        switch g.screen {
        case .home: HomeView()
        case .pick: PickView()
        case .tracks: TracksView()
        default: EmptyView()
        }
        }
      }
    }
    .font(.system(.body, design: .rounded))
  }
}

// ----- kiểu dáng -----
struct Big: ViewModifier { let size: CGFloat; let color: Color
  func body(content: Content) -> some View {
    content.font(.system(size: size, weight: .black, design: .rounded)).foregroundStyle(color)
      .shadow(color: Color(hex: 0x24164A), radius: 0, x: 2, y: 2).shadow(color: Color(hex: 0x24164A), radius: 0, x: -2, y: -2)
      .shadow(color: Color(hex: 0x24164A), radius: 0, x: 2, y: -2).shadow(color: Color(hex: 0x24164A), radius: 0, x: -2, y: 2)
      .shadow(color: .black.opacity(0.35), radius: 6, y: 4)
  } }
extension View { func big(_ s: CGFloat, _ c: Color = .white) -> some View { modifier(Big(size: s, color: c)) } }

struct Pill: View { let icon: String; let text: String; let tint: Color
  var body: some View { HStack(spacing: 6) { Image(systemName: icon).foregroundStyle(tint); Text(text).fontWeight(.heavy) }
    .padding(.horizontal, 12).padding(.vertical, 7).background(.white, in: Capsule()).shadow(color: .black.opacity(0.15), radius: 8, y: 4).foregroundStyle(Color(hex: 0x1C285A)) } }

struct ChunkyButton: ButtonStyle { var bg: Color = Color(hex: 0xFFD21E); var shade: Color = Color(hex: 0xE1A500); var fg: Color = Color(hex: 0x1C285A)
  func makeBody(configuration: Configuration) -> some View {
    configuration.label.font(.system(size: 20, weight: .black, design: .rounded)).foregroundStyle(fg).frame(maxWidth: .infinity).frame(minHeight: 58)
      .background(RoundedRectangle(cornerRadius: 22).fill(bg).shadow(color: shade, radius: 0, y: configuration.isPressed ? 2 : 6))
      .offset(y: configuration.isPressed ? 4 : 0)
  } }

struct Card: View { let icon: String; let title: String; let sub: String; let tint: Color; let action: () -> Void
  var body: some View {
    Button(action: action) {
      HStack(spacing: 10) {
        Image(systemName: icon).font(.system(size: 20, weight: .bold)).foregroundStyle(.white).frame(width: 42, height: 42).background(tint, in: Circle())
        VStack(alignment: .leading, spacing: 1) { Text(title).font(.system(size: 16, weight: .heavy, design: .rounded)); Text(sub).font(.system(size: 12, weight: .semibold, design: .rounded)).opacity(0.6) }
        Spacer(minLength: 0)
      }.foregroundStyle(Color(hex: 0x1C285A)).padding(12).frame(maxWidth: .infinity, minHeight: 70).background(.white, in: RoundedRectangle(cornerRadius: 20)).shadow(color: .black.opacity(0.12), radius: 10, y: 5)
    }.buttonStyle(.plain)
  } }

// ----- trang chính -----
struct HomeView: View {
  @EnvironmentObject var g: Game
  @State private var cups = false
  var body: some View {
    VStack(spacing: 10) {
      VStack(spacing: 2) {
        Text(L("Thú Cười", "Giggle Paws")).big(40, Color(hex: 0xFFD21E))
        Text("KART RACING").big(26, .white)
      }.padding(.top, 8)
      HStack { Pill(icon: "star.fill", text: "\(g.save.stars)", tint: Color(hex: 0xFFC800)); Pill(icon: "trophy.fill", text: L("Cúp \(g.save.cups)", "Cups \(g.save.cups)"), tint: Color(hex: 0xFF8C1A)) }
      Spacer()
      Text("\(racerDef(g.save.racer).name) · \(kartDef(g.save.kart).name)").font(.system(size: 15, weight: .heavy, design: .rounded)).foregroundStyle(Color(hex: 0x1C285A))
        .padding(.horizontal, 14).padding(.vertical, 7).background(.white.opacity(0.92), in: Capsule())
      Button { g.startRace(track: g.save.track) } label: { Label(L("Đua nhanh · \(trackDef(g.save.track).name)", "Quick race · \(trackDef(g.save.track).name)"), systemImage: "play.fill") }.buttonStyle(ChunkyButton())
      LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
        Card(icon: "trophy.fill", title: L("Giải Cúp", "Cup Races"), sub: L("3–5 chặng, tính điểm", "3–5 races, points"), tint: Color(hex: 0xFF8C1A)) { cups = true }
        Card(icon: "car.fill", title: L("Tay đua & xe", "Racers & karts"), sub: L("Chọn bạn thú", "Pick an animal"), tint: Color(hex: 0xFF4F8B)) { g.go(.pick) }
        Card(icon: "flag.checkered", title: L("Đường đua", "Tracks"), sub: L("Chọn đường, số vòng", "Track and laps"), tint: Color(hex: 0x6A5CFF)) { g.go(.tracks) }
        Card(icon: g.save.sound ? "speaker.wave.2.fill" : "speaker.slash.fill", title: L("Âm thanh", "Sound"), sub: g.save.sound ? L("Đang bật", "On") : L("Đang tắt", "Off"), tint: Color(hex: 0x2ED673)) { g.save.sound.toggle(); g.sfx.enabled = g.save.sound; g.save.store() }
      }
    }.padding(.horizontal, 18).padding(.bottom, 12)
    .overlay { if cups { CupPicker(close: { cups = false }) } }
  }
}

/// chọn giải: mỗi giải 3–5 chặng, cộng điểm kiểu F1 để tìm nhà vô địch
struct CupPicker: View { @EnvironmentObject var g: Game; let close: () -> Void
  var body: some View {
    ZStack { Color.black.opacity(0.45).ignoresSafeArea().onTapGesture { close() }
      VStack(spacing: 10) {
        Text(L("Chọn giải đua", "Choose a cup")).big(28, Color(hex: 0xFFD21E))
        ForEach(CUPS, id: \.key) { c in
          Button { close(); g.startCup(c) } label: {
            HStack { Image(systemName: "trophy.fill").font(.title2).foregroundStyle(Color(hex: 0xFF8C1A))
              VStack(alignment: .leading, spacing: 2) { Text(c.name).font(.system(size: 18, weight: .heavy, design: .rounded))
                Text(L("\(c.tracks.count) chặng: ", "\(c.tracks.count) races: ") + c.tracks.map { trackDef($0).name }.joined(separator: ", ")).font(.system(size: 12, weight: .bold, design: .rounded)).opacity(0.65).lineLimit(2) }
              Spacer(); Image(systemName: "chevron.right") }
            .foregroundStyle(Color(hex: 0x1C285A)).padding(12).background(.white, in: RoundedRectangle(cornerRadius: 18))
          }.buttonStyle(.plain)
        }
        Text(L("Nhất 25 · Nhì 18 · Ba 15 · Tư 12 · Năm 10 · Sáu 8 điểm", "1st 25 · 2nd 18 · 3rd 15 · 4th 12 · 5th 10 · 6th 8 pts")).font(.system(size: 13, weight: .heavy, design: .rounded)).foregroundStyle(.white)
        Button { close() } label: { Text(L("Đóng", "Close")) }.buttonStyle(ChunkyButton(bg: .white, shade: Color(hex: 0xC8D2E6)))
      }.padding(20)
    }
  }
}

// ----- chọn tay đua / xe -----
struct PickView: View {
  @EnvironmentObject var g: Game
  @State private var tab = 0
  var body: some View {
    VStack(spacing: 10) {
      HStack { BackBtn(); Spacer(); Pill(icon: "star.fill", text: "\(g.save.stars)", tint: Color(hex: 0xFFC800)) }
      Spacer()
      Picker("", selection: $tab) { Text(L("Bạn thú", "Animals")).tag(0); Text(L("Xe kart", "Karts")).tag(1) }.pickerStyle(.segmented).padding(4).background(.white, in: RoundedRectangle(cornerRadius: 12))
      ScrollView(.horizontal, showsIndicators: false) {
        HStack(spacing: 10) {
          if tab == 0 { ForEach(RACERS, id: \.key) { r in opt(name: r.name, sub: r.skill, color: Color(hex: r.color), pic: Sprites.fan(r.model), owned: g.save.racers.contains(r.key), price: r.price, on: g.save.racer == r.key) {
            g.save.racers.contains(r.key) ? g.pickRacer(r.key) : g.buy(racer: r.key) } } }
          else { ForEach(KARTS, id: \.key) { k in opt(name: k.name, sub: "Go-kart", color: Color(hex: k.color), pic: Sprites.racerFront(g.save.racer, k.key), owned: g.save.karts.contains(k.key), price: k.price, on: g.save.kart == k.key) {
            g.save.karts.contains(k.key) ? g.pickKart(k.key) : g.buy(kart: k.key) } } }
        }.padding(.vertical, 6)
      }
      Button { g.go(.home) } label: { Text(L("Xong", "Done")) }.buttonStyle(ChunkyButton())
    }.padding(.horizontal, 16).padding(.bottom, 12)
  }
  func opt(name: String, sub: String, color: Color, pic: UIImage? = nil, owned: Bool, price: Int, on: Bool, action: @escaping () -> Void) -> some View {
    Button(action: action) {
      VStack(spacing: 4) {
        if let pic { Image(uiImage: pic).resizable().frame(width: 52, height: 52).opacity(owned ? 1 : 0.55) } else { Circle().fill(color).frame(width: 28, height: 28).overlay(Circle().stroke(.white, lineWidth: 3)).shadow(radius: 2) }
        Text(name).font(.system(size: 14, weight: .heavy, design: .rounded)).lineLimit(1)
        Text(owned ? (on ? L("Đang chọn", "Selected") : sub) : L("\(price) sao", "\(price) stars")).font(.system(size: 11, weight: .bold, design: .rounded)).opacity(0.65)
      }.foregroundStyle(Color(hex: 0x1C285A)).frame(width: 108, height: 124)
        .background(RoundedRectangle(cornerRadius: 18).fill(.white)).overlay(RoundedRectangle(cornerRadius: 18).stroke(on ? Color(hex: 0x6A5CFF) : .clear, lineWidth: 4))
        .overlay(alignment: .topTrailing) { if !owned { Image(systemName: "lock.fill").padding(8).foregroundStyle(.gray) } }
    }.buttonStyle(.plain)
  }
}
struct BackBtn: View { @EnvironmentObject var g: Game
  var body: some View { Button { g.go(.home) } label: { Image(systemName: "chevron.left").font(.system(size: 18, weight: .heavy)).foregroundStyle(Color(hex: 0x1E78FF)).frame(width: 44, height: 44).background(.white, in: Circle()).shadow(color: .black.opacity(0.15), radius: 6, y: 3) }.buttonStyle(.plain) } }

// ----- chọn đường -----
struct TracksView: View {
  @EnvironmentObject var g: Game
  var body: some View {
    VStack(spacing: 10) {
      HStack { BackBtn(); Spacer(); Text(L("Chọn đường đua", "Choose a track")).big(22) ; Spacer(); Color.clear.frame(width: 44, height: 44) }
      Spacer()
      ForEach(TRACKS, id: \.key) { t in
        Button { g.save.track = t.key; g.save.store(); g.showroom() } label: {
          HStack { VStack(alignment: .leading) { Text(t.name).font(.system(size: 18, weight: .heavy, design: .rounded))
            Text(g.save.best[t.key].map { L("Kỷ lục \(fmt($0))", "Best \(fmt($0))") } ?? L("Chưa có kỷ lục", "No record yet")).font(.system(size: 12, weight: .bold, design: .rounded)).opacity(0.6) }
            Spacer(); if g.save.track == t.key { Image(systemName: "checkmark.circle.fill").font(.title2).foregroundStyle(Color(hex: 0x2ED673)) } }
          .foregroundStyle(Color(hex: 0x1C285A)).padding(.horizontal, 14).padding(.vertical, 9).background(.white, in: RoundedRectangle(cornerRadius: 18))
        }.buttonStyle(.plain)
      }
      HStack { Text(L("Trời", "Time")).font(.system(size: 16, weight: .heavy, design: .rounded)).foregroundStyle(.white).shadow(radius: 3)
        Picker("", selection: Binding(get: { g.save.night }, set: { g.save.night = $0; g.save.store() })) { Text(L("Ban ngày", "Day")).tag(false); Text(L("Ban đêm", "Night")).tag(true) }.pickerStyle(.segmented).background(.white, in: RoundedRectangle(cornerRadius: 8)) }
      HStack { Text(L("Số vòng", "Laps")).font(.system(size: 16, weight: .heavy, design: .rounded)).foregroundStyle(.white).shadow(radius: 3)
        Picker("", selection: Binding(get: { g.save.laps }, set: { g.save.laps = $0; g.save.store() })) { ForEach(1...3, id: \.self) { Text("\($0)").tag($0) } }.pickerStyle(.segmented).background(.white, in: RoundedRectangle(cornerRadius: 8)) }
      Button { g.startRace(track: g.save.track) } label: { Label(L("Bắt đầu đua", "Start race"), systemImage: "play.fill") }.buttonStyle(ChunkyButton())
    }.padding(.horizontal, 16).padding(.bottom, 12)
  }
}
func fmt(_ t: Float) -> String { let m = Int(t) / 60, s = t - Float(m * 60); return String(format: "%d:%04.1f", m, s) }

// ----- HUD khi đua -----
struct RaceHUD: View {
  @EnvironmentObject var g: Game
  @State private var conf = false
  var body: some View {
    GeometryReader { geo in
      ZStack {
        ForEach(g.pops) { p in PopText(p: p) }
        VStack {
          HStack(alignment: .top) {
            Button { g.paused = true } label: { Image(systemName: "pause.fill").font(.system(size: 18, weight: .heavy)).foregroundStyle(Color(hex: 0x1C285A)).frame(width: 46, height: 46).background(.white, in: Circle()) }.buttonStyle(.plain)
            HStack(alignment: .firstTextBaseline, spacing: 0) { Text("\(g.hud.place)").big(40, g.hud.place == 1 ? Color(hex: 0xFFD21E) : .white); Text("/\(g.hud.count)").big(18) }
            Spacer()
            MiniMap(path: g.mapPath, cut: g.mapCut, dots: g.hud.dots).frame(width: 120, height: 120)
            Spacer()
            VStack(alignment: .trailing, spacing: 0) { if let c = g.cup { Text(L("CHẶNG \(g.cupRound + 1)/\(c.tracks.count)", "RACE \(g.cupRound + 1)/\(c.tracks.count)")).big(14, Color(hex: 0xFFD21E)) }; Text(L("VÒNG \(g.hud.lap)/\(g.hud.laps)", "LAP \(g.hud.lap)/\(g.hud.laps)")).big(18); Text(fmt(g.hud.time)).big(16, Color(hex: 0xBFE6FF)) }
          }.padding(.horizontal, 14).padding(.top, 6)
          if !g.banner.isEmpty { Text(g.banner).big(26, Color(hex: 0xFFE14B)).padding(.top, 8).transition(.scale.combined(with: .opacity)) }
          if let hb = g.hitBy {
            HStack(spacing: 8) {
              Image(uiImage: Sprites.face(hb.racer)).resizable().frame(width: 44, height: 44).background(Circle().fill(.white))
              Text(hb.text).font(.system(size: 17, weight: .heavy, design: .rounded)).foregroundStyle(Color(hex: 0x1C285A))
            }.padding(.leading, 6).padding(.trailing, 14).padding(.vertical, 5)
            .background(Capsule().fill(.white.opacity(0.92))).overlay(Capsule().stroke(Color(hex: 0xFF5C8A), lineWidth: 3))
            .padding(.top, 6).transition(.move(edge: .top).combined(with: .opacity))
          }
          Spacer()
          if g.hud.driftLevel > 0 { Text(L("TRƯỢT CẤP \(g.hud.driftLevel)", "DRIFT LV \(g.hud.driftLevel)")).big(20, [Color.white, Color(hex: 0x4FB4FF), Color(hex: 0xFF9A2E), Color(hex: 0xC46BFF)][g.hud.driftLevel]).padding(.bottom, 6) }
          // điều khiển
          HStack(alignment: .bottom, spacing: 12) {
            Spacer()
            Button { g.itemTap = true; g.startTap = true } label: {
              ZStack { Circle().fill(.white.opacity(g.hud.item == nil ? 0.35 : 0.95)).frame(width: 92, height: 92).overlay(Circle().stroke(Color(hex: 0xFFD21E), lineWidth: g.hud.item == nil ? 0 : 5))
                if let it = g.hud.item { ItemIcon(item: it).frame(width: 58, height: 58) } else { Image(systemName: "questionmark").font(.system(size: 30, weight: .black)).foregroundStyle(.white) } }
            }.buttonStyle(.plain)
          }.padding(.horizontal, 16).padding(.bottom, 18)
        }
        if !g.hud.countdown.isEmpty { Text(g.hud.countdown).big(120, Color(hex: 0xFFD21E)).id(g.hud.countdown).transition(.scale(scale: 2).combined(with: .opacity)) }
        if g.paused { PauseView() }
        ConfettiOverlay(trigger: g.confettiScreen)
      }.frame(width: geo.size.width, height: geo.size.height)
    }
    .animation(.spring(response: 0.3, dampingFraction: 0.5), value: g.hud.countdown)
    .animation(.spring(response: 0.3, dampingFraction: 0.55), value: g.banner)
    .animation(.spring(response: 0.35, dampingFraction: 0.7), value: g.hitBy?.text)
  }
}
struct PopText: View { let p: Pop; @State private var on = false
  var body: some View { Text(p.text).big(p.big ? 40 : 26, p.color).rotationEffect(.degrees(on ? -6 : 8)).scaleEffect(on ? 1 : 0.2).opacity(on ? 1 : 0)
    .offset(y: on ? -36 : 0).position(p.pos).onAppear { withAnimation(.spring(response: 0.35, dampingFraction: 0.45)) { on = true } } } }

struct MiniMap: View { let path: [CGPoint]; var cut: [CGPoint] = []; let dots: [MapDot]
  var body: some View {
    Canvas { c, sz in
      let pad: CGFloat = 12, w = sz.width - pad * 2
      func m(_ p: CGPoint) -> CGPoint { CGPoint(x: pad + p.x * w, y: pad + p.y * w) }
      var line = Path(); if let f = path.first { line.move(to: m(f)); for p in path.dropFirst() { line.addLine(to: m(p)) }; line.closeSubpath() }
      c.stroke(line, with: .color(.white), style: StrokeStyle(lineWidth: 9, lineCap: .round, lineJoin: .round))
      c.stroke(line, with: .color(Color(hex: 0xC6BCF2)), style: StrokeStyle(lineWidth: 5, lineCap: .round, lineJoin: .round))
      if cut.count == 2 { var cp = Path(); cp.move(to: m(cut[0])); cp.addLine(to: m(cut[1])); c.stroke(cp, with: .color(Color(hex: 0xE2A45F)), style: StrokeStyle(lineWidth: 3, lineCap: .round, dash: [3, 3])) }
      if let f = path.first { let q = m(f); c.fill(Path(ellipseIn: CGRect(x: q.x - 4, y: q.y - 4, width: 8, height: 8)), with: .color(Color(hex: 0x1C285A))) }
      // mỗi tay đua là mặt bạn thú nhỏ, có viền màu riêng; người chơi to hơn
      for d in dots { let q = m(d.p), r: CGFloat = d.me ? 11 : 8
        let e = Path(ellipseIn: CGRect(x: q.x - r, y: q.y - r, width: r * 2, height: r * 2))
        c.fill(e, with: .color(.white)); c.stroke(e, with: .color(d.me ? Color(hex: 0x1C285A) : Color(hex: d.color)), lineWidth: d.me ? 2.5 : 2)
        if !d.racer.isEmpty { c.draw(Image(uiImage: Sprites.face(d.racer)), in: CGRect(x: q.x - r * 1.25, y: q.y - r * 1.35, width: r * 2.5, height: r * 2.5)) } }
    }
    .background(RoundedRectangle(cornerRadius: 22).fill(.white.opacity(0.55)))
    .overlay(RoundedRectangle(cornerRadius: 22).stroke(.white, lineWidth: 2))
    .allowsHitTesting(false)
  } }

struct HoldPad: View { let icon: String; let change: (Bool) -> Void; @State private var down = false
  var body: some View {
    Image(systemName: icon).font(.system(size: 34, weight: .black)).foregroundStyle(down ? Color(hex: 0x6A5CFF) : .white)
      .frame(width: 84, height: 84).background(Circle().fill(.white.opacity(down ? 0.95 : 0.3))).overlay(Circle().stroke(.white, lineWidth: 3))
      .gesture(DragGesture(minimumDistance: 0).onChanged { _ in if !down { down = true; change(true) } }.onEnded { _ in down = false; change(false) })
  } }

struct ItemIcon: View { let item: Item
  var body: some View {
    let (sym, col): (String, UInt32) = {
      switch item {
      case .turbo: return ("flame.fill", 0xFF8C1A)
      case .balloon: return ("drop.fill", 0x3C9CFF)
      case .jelly: return ("circle.hexagongrid.fill", 0x3CD070)
      case .shield: return ("shield.lefthalf.filled", 0x5AAAFF)
      case .rain: return ("cloud.rain.fill", 0x7A86B4)
      case .spring: return ("arrow.up.and.down.and.sparkles", 0xFF4F8B)
      case .magnet: return ("magnet", 0xFF4646)
      case .giant: return ("arrow.up.left.and.arrow.down.right", 0xFFB400)
      case .snail: return ("tortoise.fill", 0x2ED673)
      case .confetti: return ("party.popper.fill", 0x9B5CFF)
      case .ice: return ("snowflake", 0x5AB4FF)
      case .fire: return ("flame.circle.fill", 0xFF5A2E)
      case .thunder: return ("bolt.fill", 0xFFC800)
      case .freeze: return ("clock.fill", 0x9B5CFF)
      case .rocket: return ("paperplane.fill", 0xFF4F8B)
      case .tornado: return ("tornado", 0x7A86B4)
      case .bomb: return ("burst.fill", 0xFF7A33)
      case .ghost: return ("eye.slash.fill", 0x8E97BE)
      case .rainbow: return ("rainbow", 0xFF8FC0)
      case .bees: return ("ladybug.fill", 0xFFB400)
      }
    }()
    Image(systemName: sym).resizable().scaledToFit().foregroundStyle(Color(hex: col)).shadow(color: .black.opacity(0.2), radius: 2, y: 2)
  } }

struct PauseView: View { @EnvironmentObject var g: Game
  var body: some View { ZStack { Color.black.opacity(0.45).ignoresSafeArea()
    VStack(spacing: 12) { Text(L("Tạm dừng", "Paused")).big(34)
      Button { g.paused = false } label: { Label(L("Đua tiếp", "Resume"), systemImage: "play.fill") }.buttonStyle(ChunkyButton())
      Button { g.startRace(track: g.race?.tr.def.key ?? "keo") } label: { Label(L("Đua lại", "Race again"), systemImage: "arrow.counterclockwise") }.buttonStyle(ChunkyButton(bg: .white, shade: Color(hex: 0xC8D2E6)))
      Button { g.quitRace() } label: { Label(L("Về trang chính", "Home"), systemImage: "house.fill") }.buttonStyle(ChunkyButton(bg: .white, shade: Color(hex: 0xC8D2E6)))
    }.padding(24) } } }

struct ConfettiOverlay: View { let trigger: Int; @State private var bits: [(UUID, CGFloat, Color, Double)] = []
  var body: some View {
    GeometryReader { geo in ZStack { ForEach(bits, id: \.0) { b in Bit(x: b.1 * geo.size.width, h: geo.size.height, color: b.2, delay: b.3) } } }
      .allowsHitTesting(false)
      .onChange(of: trigger) { _ in
        let cols = [Color(hex: 0xFF4F8B), Color(hex: 0xFFD21E), Color(hex: 0x3CC8FF), Color(hex: 0x2ED673), Color(hex: 0x9B5CFF)]
        bits = (0..<46).map { i in (UUID(), CGFloat.random(in: 0...1), cols[i % cols.count], Double.random(in: 0...0.4)) }
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.4) { bits = [] }
      }
  } }
struct Bit: View { let x, h: CGFloat; let color: Color; let delay: Double; @State private var fall = false
  var body: some View { RoundedRectangle(cornerRadius: 2).fill(color).frame(width: 10, height: 15).rotationEffect(.degrees(fall ? 540 : 0))
    .position(x: x, y: fall ? h + 20 : -20).onAppear { withAnimation(.easeIn(duration: 1.6).delay(delay)) { fall = true } } } }

// ----- kết quả -----
struct ResultView: View {
  @EnvironmentObject var g: Game
  var body: some View {
    GeometryReader { geo in
      ZStack { Color.black.opacity(0.4).ignoresSafeArea()
        if geo.size.width > geo.size.height {
          // màn ngang: bảng xếp hạng bên trái, nút bên phải
          HStack(alignment: .center, spacing: 18) {
            VStack(spacing: 8) { title; table }.frame(maxWidth: 380)
            VStack(spacing: 10) { Pill(icon: "star.fill", text: L("+\(g.earned) sao", "+\(g.earned) stars"), tint: Color(hex: 0xFFC800)); buttons }.frame(maxWidth: 260)
          }.padding(.horizontal, 24).padding(.vertical, 10)
        } else {
          VStack(spacing: 10) { title; table; Pill(icon: "star.fill", text: L("+\(g.earned) sao", "+\(g.earned) stars"), tint: Color(hex: 0xFFC800)); buttons }.padding(20)
        }
      }.frame(width: geo.size.width, height: geo.size.height)
    }
  }
  private var me: Race.Result? { g.results.first { $0.human } }
  /// trong giải: xếp theo tổng điểm; đua lẻ: theo thứ tự về đích
  private var rows: [Race.Result] { g.cupRound >= 0 ? g.results.sorted { (g.cupPoints[$0.racer] ?? 0) > (g.cupPoints[$1.racer] ?? 0) } : g.results }
  private var champ: String? { g.cupLast ? g.cupStandings.first?.racer : nil }
  private var title: some View { Group { if let c = champ { Text(c == g.save.racer ? L("BẠN VÔ ĐỊCH!", "YOU'RE THE CHAMPION!") : L("Vô địch: \(racerDef(c).name)", "Champion: \(racerDef(c).name)")).big(30, Color(hex: 0xFFD21E)) } else { Text(me?.place == 1 ? L("VỀ NHẤT!", "1ST PLACE!") : L("Về thứ \(me?.place ?? 0)", "Finished #\(me?.place ?? 0)")).big(34, Color(hex: 0xFFD21E)) } } }
  private var table: some View {
    VStack(spacing: 2) {
      ForEach(Array(rows.enumerated()), id: \.element.id) { i, r in
        HStack { Text("\(g.cupRound >= 0 ? i + 1 : r.place)").font(.system(size: 15, weight: .black, design: .rounded)).frame(width: 24)
          Image(uiImage: Sprites.fan(racerDef(r.racer).model)).resizable().frame(width: 26, height: 26)
          Text(racerDef(r.racer).name).fontWeight(r.human ? .black : .semibold); Spacer()
          if g.cupRound >= 0 { Text("+\(g.lastPoints[r.racer] ?? 0)").font(.system(size: 13, weight: .heavy, design: .rounded)).foregroundStyle(Color(hex: 0x2ED673)); Text(L("\(g.cupPoints[r.racer] ?? 0) đ", "\(g.cupPoints[r.racer] ?? 0) pts")).fontWeight(.black).monospacedDigit().frame(width: 54, alignment: .trailing) } else { Text(r.time.map(fmt) ?? "—").monospacedDigit() } }
          .font(.system(size: 15, design: .rounded))
          .padding(.horizontal, 12).padding(.vertical, 3).background(r.human ? Color(hex: 0xFFF3B0) : .clear, in: RoundedRectangle(cornerRadius: 10))
      }
    }.foregroundStyle(Color(hex: 0x1C285A)).padding(8).background(.white, in: RoundedRectangle(cornerRadius: 20))
  }
  @ViewBuilder private var buttons: some View {
    if g.cupRound >= 0 {
      Button { g.nextCup() } label: { Text(g.cupRound < TRACKS.count - 1 ? L("Đường tiếp theo", "Next race") : L("Xong giải cúp", "Finish cup")) }.buttonStyle(ChunkyButton())
    } else {
      Button { g.startRace(track: g.race?.tr.def.key ?? "keo") } label: { Label(L("Đua lại", "Race again"), systemImage: "arrow.counterclockwise") }.buttonStyle(ChunkyButton())
    }
    Button { g.quitRace() } label: { Label(L("Về trang chính", "Home"), systemImage: "house.fill") }.buttonStyle(ChunkyButton(bg: .white, shade: Color(hex: 0xC8D2E6)))
  }
}
