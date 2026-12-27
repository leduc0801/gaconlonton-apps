// Hình 2D vẽ bằng code, cùng phong cách icon: mảng màu phẳng, viền tím đậm, mắt long lanh, má hồng.
// Dùng làm "giấy dán" (billboard) trong cảnh 3D: thú + xe, khán giả, cây kẹo, bánh, nấm...
import UIKit
import SceneKit

enum Sprites {
  static let INK = Art.c(0x3C2850)
  static let LW: CGFloat = 7
  private static var cache: [String: UIImage] = [:]
  private static let lock = NSLock()
  static func cached(_ key: String, _ make: () -> UIImage) -> UIImage {
    lock.lock(); defer { lock.unlock() }
    if let i = cache[key] { return i }
    let i = make(); cache[key] = i; return i
  }

  // ---------- nét vẽ ----------
  static func ell(_ g: CGContext, _ r: CGRect, _ fill: UIColor, ink: Bool = true, lw: CGFloat = LW) {
    fill.setFill(); g.fillEllipse(in: r)
    if ink { INK.setStroke(); g.setLineWidth(lw); g.strokeEllipse(in: r) }
  }
  static func ell(_ g: CGContext, _ cx: CGFloat, _ cy: CGFloat, _ rx: CGFloat, _ ry: CGFloat, _ fill: UIColor, ink: Bool = true, lw: CGFloat = LW) {
    ell(g, CGRect(x: cx - rx, y: cy - ry, width: rx * 2, height: ry * 2), fill, ink: ink, lw: lw)
  }
  static func poly(_ g: CGContext, _ pts: [CGPoint], _ fill: UIColor, ink: Bool = true, lw: CGFloat = LW) {
    let p = UIBezierPath(); p.move(to: pts[0]); for q in pts.dropFirst() { p.addLine(to: q) }; p.close()
    p.lineJoinStyle = .round; fill.setFill(); p.fill(); if ink { INK.setStroke(); p.lineWidth = lw; p.stroke() }
  }
  static func rr(_ g: CGContext, _ r: CGRect, _ rad: CGFloat, _ fill: UIColor, ink: Bool = true, lw: CGFloat = LW) {
    let p = UIBezierPath(roundedRect: r, cornerRadius: rad); fill.setFill(); p.fill(); if ink { INK.setStroke(); p.lineWidth = lw; p.stroke() }
  }
  static func line(_ g: CGContext, _ pts: [CGPoint], _ col: UIColor, _ w: CGFloat) {
    let p = UIBezierPath(); p.move(to: pts[0]); for q in pts.dropFirst() { p.addLine(to: q) }
    p.lineCapStyle = .round; p.lineJoinStyle = .round; p.lineWidth = w; col.setStroke(); p.stroke()
  }
  /// nét có viền: vẽ nét mực dày rồi nét màu mảnh hơn lên trên
  static func tube(_ g: CGContext, _ pts: [CGPoint], _ col: UIColor, _ w: CGFloat) { line(g, pts, INK, w + LW * 2); line(g, pts, col, w) }
  static func star(_ g: CGContext, _ cx: CGFloat, _ cy: CGFloat, _ r: CGFloat, _ col: UIColor, ink: Bool = true) {
    var pts: [CGPoint] = []
    for i in 0..<10 { let a = -CGFloat.pi / 2 + CGFloat(i) * .pi / 5, q = i % 2 == 0 ? r : r * 0.48; pts.append(CGPoint(x: cx + cos(a) * q, y: cy + sin(a) * q)) }
    poly(g, pts, col, ink: ink, lw: 5)
  }
  static func c(_ h: UInt32) -> UIColor { Art.c(h) }
  static func darker(_ h: UInt32, _ k: CGFloat = 0.82) -> UIColor {
    UIColor(red: CGFloat((h >> 16) & 255) / 255 * k, green: CGFloat((h >> 8) & 255) / 255 * k, blue: CGFloat(h & 255) / 255 * k, alpha: 1)
  }

  // ---------- thú ----------
  /// tai vẽ quanh tâm đầu (cx, cy), bán kính đầu R; front = nhìn mặt trước (có lòng tai)
  static func ears(_ g: CGContext, _ d: CritterDef, _ cx: CGFloat, _ cy: CGFloat, _ R: CGFloat, front: Bool) {
    let body = c(d.body), earC = c(d.ear == d.body ? d.accent : d.ear)
    for sd in [CGFloat(-1), 1] {
      switch d.ears {
      case .pointy:
        poly(g, [CGPoint(x: cx + sd * R * 0.95, y: cy - R * 0.2), CGPoint(x: cx + sd * R * 0.98, y: cy - R * 1.38), CGPoint(x: cx + sd * R * 0.2, y: cy - R * 0.86)], body)
        if front { poly(g, [CGPoint(x: cx + sd * R * 0.82, y: cy - R * 0.4), CGPoint(x: cx + sd * R * 0.86, y: cy - R * 1.12), CGPoint(x: cx + sd * R * 0.4, y: cy - R * 0.8)], earC, ink: false) }
        else if d.ear == 0x3A2A2A { poly(g, [CGPoint(x: cx + sd * R * 0.97, y: cy - R * 1.0), CGPoint(x: cx + sd * R * 0.98, y: cy - R * 1.38), CGPoint(x: cx + sd * R * 0.72, y: cy - R * 1.18)], earC, ink: false) }
      case .round, .bigRound:
        let r = R * (d.ears == .bigRound ? 0.48 : 0.4)
        ell(g, cx + sd * R * 0.78, cy - R * 0.78, r, r, earC)
        if front && d.pattern != .panda { ell(g, cx + sd * R * 0.78, cy - R * 0.78, r * 0.55, r * 0.55, c(d.belly), ink: false) }
      case .mouse:
        ell(g, cx + sd * R * 0.9, cy - R * 0.7, R * 0.55, R * 0.55, body)
        if front { ell(g, cx + sd * R * 0.9, cy - R * 0.7, R * 0.34, R * 0.34, earC, ink: false) }
      case .long:
        ell(g, cx + sd * R * 0.38, cy - R * 1.55, R * 0.27, R * 0.8, body)
        if front { ell(g, cx + sd * R * 0.38, cy - R * 1.5, R * 0.13, R * 0.6, earC, ink: false) }
      case .floppy:
        ell(g, cx + sd * R * 1.0, cy - R * 0.05, R * 0.3, R * 0.6, c(d.ear))
      case .pig:
        poly(g, [CGPoint(x: cx + sd * R * 0.85, y: cy - R * 0.45), CGPoint(x: cx + sd * R * 1.05, y: cy - R * 1.15), CGPoint(x: cx + sd * R * 0.3, y: cy - R * 0.85)], c(d.body))
        if front { poly(g, [CGPoint(x: cx + sd * R * 0.8, y: cy - R * 0.6), CGPoint(x: cx + sd * R * 0.93, y: cy - R * 0.98), CGPoint(x: cx + sd * R * 0.5, y: cy - R * 0.8)], earC, ink: false) }
      case .side:
        ell(g, cx + sd * R * 1.05, cy + R * 0.05, R * 0.3, R * 0.34, body)
        if front { ell(g, cx + sd * R * 1.05, cy + R * 0.05, R * 0.17, R * 0.2, c(d.ear), ink: false) }
      case .none:
        if d.pattern == .frog { ell(g, cx + sd * R * 0.5, cy - R * 0.72, R * 0.42, R * 0.4, body) }
      }
    }
    if d.pattern == .chick { for k in -1...1 { tube(g, [CGPoint(x: cx + CGFloat(k) * 8, y: cy - R * 0.92), CGPoint(x: cx + CGFloat(k) * 16, y: cy - R * 1.3)], c(d.ear), 6) } }
  }

  /// đầu nhìn từ sau
  static func headBack(_ g: CGContext, _ d: CritterDef, _ cx: CGFloat, _ cy: CGFloat, _ R: CGFloat) {
    ears(g, d, cx, cy, R, front: false)
    let col = d.pattern == .sheep ? UIColor.white : c(d.body)
    ell(g, cx, cy, R * (d.pattern == .frog ? 1.15 : 1.05), R * 0.95, col)
    if d.pattern == .sheep { for (x, y) in [(-0.6, -0.55), (0.0, -0.75), (0.6, -0.55), (-0.85, 0.05), (0.85, 0.05)] as [(CGFloat, CGFloat)] { ell(g, cx + x * R, cy + y * R, R * 0.36, R * 0.32, .white) }
      ell(g, cx, cy, R * 0.98, R * 0.88, .white, ink: false) }
    if d.pattern == .tiger { for k in -1...1 { line(g, [CGPoint(x: cx + CGFloat(k) * R * 0.38, y: cy - R * 0.9), CGPoint(x: cx + CGFloat(k) * R * 0.3, y: cy - R * 0.45)], c(d.accent), 9) } }
    if d.body == 0xFFA65A || d.body == 0xFF7A33 { for k in -1...1 { line(g, [CGPoint(x: cx + CGFloat(k) * R * 0.3, y: cy - R * 0.92), CGPoint(x: cx + CGFloat(k) * R * 0.24, y: cy - R * 0.6)], darker(d.body), 8) } }
    if let b = d.bow { bow(g, cx + R * 0.55, cy - R * 0.72, R * 0.32, c(b)) }
  }

  static func bow(_ g: CGContext, _ x: CGFloat, _ y: CGFloat, _ s: CGFloat, _ col: UIColor) {
    poly(g, [CGPoint(x: x, y: y), CGPoint(x: x - s * 1.2, y: y - s * 0.7), CGPoint(x: x - s * 1.2, y: y + s * 0.7)], col, lw: 5)
    poly(g, [CGPoint(x: x, y: y), CGPoint(x: x + s * 1.2, y: y - s * 0.7), CGPoint(x: x + s * 1.2, y: y + s * 0.7)], col, lw: 5)
    ell(g, x, y, s * 0.35, s * 0.35, col, lw: 5)
  }

  /// đầu nhìn mặt trước: mắt to long lanh, má hồng, mõm theo loài
  static func headFront(_ g: CGContext, _ d: CritterDef, _ cx: CGFloat, _ cy: CGFloat, _ R: CGFloat, happy: Bool = true) {
    ears(g, d, cx, cy, R, front: true)
    ell(g, cx, cy, R * (d.pattern == .frog ? 1.15 : 1.05), R * 0.95, c(d.body))
    // mảng mặt
    if d.snout == .monkey { ell(g, cx, cy + R * 0.18, R * 0.78, R * 0.62, c(d.belly), ink: false) }
    if d.pattern == .penguin { ell(g, cx, cy + R * 0.12, R * 0.8, R * 0.72, .white, ink: false) }
    if d.pattern == .sheep { ell(g, cx, cy + R * 0.12, R * 0.78, R * 0.7, c(d.body), ink: false)
      for (x, y) in [(-0.55, -0.7), (0.0, -0.85), (0.55, -0.7), (-0.9, -0.25), (0.9, -0.25)] as [(CGFloat, CGFloat)] { ell(g, cx + x * R, cy + y * R, R * 0.34, R * 0.3, .white) } }
    if d.pattern == .tiger { for k in -1...1 { line(g, [CGPoint(x: cx + CGFloat(k) * R * 0.3, y: cy - R * 0.9), CGPoint(x: cx + CGFloat(k) * R * 0.22, y: cy - R * 0.55)], c(d.accent), 8) } }
    if d.body == 0xFFA65A { for k in -1...1 { line(g, [CGPoint(x: cx + CGFloat(k) * R * 0.28, y: cy - R * 0.92), CGPoint(x: cx + CGFloat(k) * R * 0.22, y: cy - R * 0.64)], darker(d.body), 7) } }
    // mắt
    let ey = d.pattern == .frog ? cy - R * 0.68 : cy + R * 0.02, ex = d.pattern == .frog ? R * 0.5 : R * 0.42
    for sd in [CGFloat(-1), 1] {
      if d.pattern == .panda { ell(g, cx + sd * ex, ey + R * 0.04, R * 0.26, R * 0.32, c(d.accent), ink: false) }
      if d.pattern == .frog { ell(g, cx + sd * ex, ey, R * 0.3, R * 0.3, .white, ink: false) }
      ell(g, cx + sd * ex, ey, R * 0.16, R * 0.21, INK, ink: false)
      ell(g, cx + sd * ex - R * 0.05, ey - R * 0.08, R * 0.07, R * 0.07, .white, ink: false)
      ell(g, cx + sd * ex + R * 0.06, ey + R * 0.09, R * 0.035, R * 0.035, .white, ink: false)
      ell(g, cx + sd * R * 0.7, cy + R * 0.32, R * 0.17, R * 0.1, UIColor(red: 1, green: 0.47, blue: 0.6, alpha: 0.75), ink: false)
    }
    // mõm
    let my = cy + R * 0.32
    func smile(_ y: CGFloat, _ w: CGFloat) {
      let p = UIBezierPath(); p.move(to: CGPoint(x: cx - w, y: y)); p.addQuadCurve(to: CGPoint(x: cx, y: y + w * 0.4), controlPoint: CGPoint(x: cx - w * 0.5, y: y + w * 0.7))
      p.addQuadCurve(to: CGPoint(x: cx + w, y: y), controlPoint: CGPoint(x: cx + w * 0.5, y: y + w * 0.7)); p.lineWidth = 5; p.lineCapStyle = .round; INK.setStroke(); p.stroke()
    }
    switch d.snout {
    case .cat:
      poly(g, [CGPoint(x: cx - 8, y: my - 6), CGPoint(x: cx + 8, y: my - 6), CGPoint(x: cx, y: my + 3)], c(0xFF7AA8), lw: 3); smile(my + 4, R * 0.18)
      for sd in [CGFloat(-1), 1] { for k in [-1.0, 1.0] as [CGFloat] { line(g, [CGPoint(x: cx + sd * R * 0.45, y: my + k * 4), CGPoint(x: cx + sd * R * 0.95, y: my - 2 + k * 10)], INK, 3) } }
    case .nose: ell(g, cx, my - 2, R * 0.08, R * 0.06, d.accent == 0xFFFFFF ? INK : c(d.accent), ink: false); smile(my + 3, R * 0.16)
    case .muzzle: ell(g, cx, my + 4, R * 0.32, R * 0.22, c(d.belly), lw: 4); ell(g, cx, my - 4, R * 0.1, R * 0.07, INK, ink: false); smile(my + 6, R * 0.14)
    case .pig: ell(g, cx, my + 2, R * 0.26, R * 0.18, c(d.accent), lw: 4); for sd in [CGFloat(-1), 1] { ell(g, cx + sd * R * 0.09, my + 2, R * 0.04, R * 0.07, darker(d.accent, 0.5), ink: false) }
    case .beak: poly(g, [CGPoint(x: cx - R * 0.16, y: my - 6), CGPoint(x: cx + R * 0.16, y: my - 6), CGPoint(x: cx, y: my + R * 0.18)], c(d.accent), lw: 4)
    case .duck: ell(g, cx, my + 2, R * 0.3, R * 0.13, c(d.accent), lw: 4)
    case .monkey: ell(g, cx, my - 4, R * 0.07, R * 0.05, INK, ink: false); smile(my + 4, R * 0.18)
    case .none: smile(my - 4, R * 0.3)
    }
    if let b = d.bow { bow(g, cx + R * 0.6, cy - R * 0.72, R * 0.3, c(b)) }
  }

  static func tail(_ g: CGContext, _ d: CritterDef, _ x: CGFloat, _ y: CGFloat, _ k: CGFloat) {
    switch d.ears {
    case .pointy where d.snout == .cat || d.ear == 0x3A2A2A:
      tube(g, [CGPoint(x: x, y: y), CGPoint(x: x + 24 * k, y: y - 30), CGPoint(x: x + 34 * k, y: y - 62)], c(d.body), 16)
      if d.ear == 0x3A2A2A { ell(g, x + 34 * k, y - 66, 10, 10, .white) }
    case .round where d.pattern == .tiger: tube(g, [CGPoint(x: x, y: y), CGPoint(x: x + 22 * k, y: y - 28), CGPoint(x: x + 30 * k, y: y - 58)], c(d.body), 14)
    case .side, .mouse: tube(g, [CGPoint(x: x, y: y), CGPoint(x: x + 30 * k, y: y - 20), CGPoint(x: x + 26 * k, y: y - 50), CGPoint(x: x + 10 * k, y: y - 56)], c(d.ears == .mouse ? d.ear : d.body), 8)
    default: break
    }
  }

  // ---------- thú + xe ----------
  /// nhìn từ sau (khi đua). lean: -1 trái, 0 thẳng, 1 phải
  static func racerBack(_ racer: String, _ kart: String, lean: Int) -> UIImage {
    cached("rb-\(racer)-\(kart)-\(lean)") {
      let d = CRITTERS[racerDef(racer).model] ?? CRITTERS["cat"]!, kc = kartDef(kart).color
      return Art.img(256, 256) { g, _ in
        let l = CGFloat(lean)
        for sd in [CGFloat(-1), 1] { rr(g, CGRect(x: 128 + sd * 86 - 24 - l * 4, y: 178, width: 48, height: 70), 16, c(0x4A3C5A)); rr(g, CGRect(x: 128 + sd * 86 - 10 - l * 4, y: 200, width: 20, height: 26), 6, c(0xB7B4C8), ink: false) }
        tail(g, d, 160 + l * 6, 168, 1)
        ell(g, 128 + l * 6, 150, 50, 40, c(d.pattern == .sheep ? 0xFFFFFF : d.body))
        rr(g, CGRect(x: 52, y: 150, width: 152, height: 82), 24, c(kc))
        rr(g, CGRect(x: 74, y: 196, width: 108, height: 18), 9, darker(kc), ink: false)
        for sd in [CGFloat(-1), 1] { ell(g, 128 + sd * 34, 236, 11, 9, c(0xB7B4C8), lw: 5) }
        g.saveGState(); g.translateBy(x: 128 + l * 8, y: 140); g.rotate(by: l * 0.12); g.translateBy(x: -128, y: -140)
        headBack(g, d, 128, 92, 58)
        // khăn quàng đỏ bay
        rr(g, CGRect(x: 86, y: 136, width: 84, height: 18), 9, c(0xFF3B5C), lw: 5)
        poly(g, [CGPoint(x: 160, y: 140), CGPoint(x: 206 - l * 10, y: 120), CGPoint(x: 198 - l * 10, y: 138), CGPoint(x: 212 - l * 10, y: 150), CGPoint(x: 164, y: 152)], c(0xFF3B5C), lw: 5)
        g.restoreGState()
      }
    }
  }
  /// nhìn mặt trước (trang chính, về đích)
  static func racerFront(_ racer: String, _ kart: String) -> UIImage {
    cached("rf-\(racer)-\(kart)") {
      let d = CRITTERS[racerDef(racer).model] ?? CRITTERS["cat"]!, kc = kartDef(kart).color
      return Art.img(256, 256) { g, _ in
        for sd in [CGFloat(-1), 1] { rr(g, CGRect(x: 128 + sd * 92 - 24, y: 172, width: 48, height: 74), 16, c(0x4A3C5A)); rr(g, CGRect(x: 128 + sd * 92 - 10, y: 196, width: 20, height: 28), 6, c(0xB7B4C8), ink: false) }
        ell(g, 128, 156, 52, 40, c(d.body))
        ell(g, 128, 160, 30, 24, c(d.belly), ink: false)
        headFront(g, d, 128, 96, 60)
        poly(g, [CGPoint(x: 56, y: 170), CGPoint(x: 200, y: 170), CGPoint(x: 214, y: 210), CGPoint(x: 204, y: 240), CGPoint(x: 52, y: 240), CGPoint(x: 42, y: 210)], c(kc))
        rr(g, CGRect(x: 78, y: 214, width: 100, height: 16), 8, darker(kc), ink: false)
        ell(g, 128, 220, 16, 14, .white, lw: 5); star(g, 128, 220, 10, c(0xFFC814), ink: false)
        let p = UIBezierPath(arcCenter: CGPoint(x: 128, y: 190), radius: 30, startAngle: .pi * 1.1, endAngle: .pi * 1.9, clockwise: true)
        p.lineWidth = 12; INK.setStroke(); p.stroke(); p.lineWidth = 6; c(0xFFD21E).setStroke(); p.stroke()
        for sd in [CGFloat(-1), 1] { ell(g, 128 + sd * 32, 172, 13, 11, c(d.body), lw: 5) }
      }
    }
  }
  /// khán giả đứng giơ tay cổ vũ
  static func fan(_ key: String) -> UIImage {
    cached("fan-\(key)") {
      let d = CRITTERS[key] ?? CRITTERS["cat"]!
      return Art.img(256, 256) { g, _ in
        for sd in [CGFloat(-1), 1] { tube(g, [CGPoint(x: 128 + sd * 38, y: 176), CGPoint(x: 128 + sd * 66, y: 132)], c(d.body), 16); ell(g, 128 + sd * 68, 128, 12, 12, c(d.body), lw: 5) }
        ell(g, 128, 200, 50, 50, c(d.pattern == .sheep ? 0xFFFFFF : d.body))
        ell(g, 128, 210, 28, 30, c(d.belly), ink: false)
        for sd in [CGFloat(-1), 1] { ell(g, 128 + sd * 24, 246, 16, 9, c(d.body), lw: 5) }
        headFront(g, d, 128, 112, 58)
      }
    }
  }

  /// mặt bạn thú (bản đồ nhỏ, thông báo bị bắn)
  static func face(_ racer: String) -> UIImage {
    cached("face-\(racer)") {
      let d = CRITTERS[racerDef(racer).model] ?? CRITTERS["cat"]!
      return Art.img(160, 160) { g, _ in headFront(g, d, 80, 92, 56) }
    }
  }
  /// biển gỗ chỉ đường tắt
  static func cutSign(_ side: Float) -> UIImage {
    cached("cutsign-\(side)") {
      Art.img(256, 256) { g, _ in
        // tấm phẳng hiển thị ngược trái phải nên vẽ lật sẵn để chữ đọc xuôi
        g.translateBy(x: 256, y: 0); g.scaleBy(x: -1, y: 1)
        rr(g, CGRect(x: 118, y: 120, width: 20, height: 132), 6, c(0x9C6B42))
        rr(g, CGRect(x: 18, y: 26, width: 220, height: 104), 22, c(0xFFC83C))
        let dir: CGFloat = side > 0 ? 1 : -1
        let cx: CGFloat = 128, cy: CGFloat = 60
        poly(g, [CGPoint(x: cx - 70 * dir, y: cy - 12), CGPoint(x: cx + 20 * dir, y: cy - 12), CGPoint(x: cx + 20 * dir, y: cy - 30), CGPoint(x: cx + 74 * dir, y: cy), CGPoint(x: cx + 20 * dir, y: cy + 30), CGPoint(x: cx + 20 * dir, y: cy + 12), CGPoint(x: cx - 70 * dir, y: cy + 12)], c(0xFF5C8A), lw: 5)
        let txt = L("ĐƯỜNG TẮT", "SHORTCUT") as NSString
        let at: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 30, weight: .black), .foregroundColor: INK]
        let sz = txt.size(withAttributes: at); txt.draw(at: CGPoint(x: 128 - sz.width / 2, y: 92), withAttributes: at)
      }
    }
  }

  // ---------- cảnh vật ----------
  static func lollipop(_ col: UInt32) -> UIImage {
    cached("lolli-\(col)") { Art.img(256, 256) { g, _ in
      rr(g, CGRect(x: 120, y: 120, width: 16, height: 130), 8, .white)
      ell(g, 128, 84, 76, 76, c(col))
      let p = UIBezierPath(); for i in 0..<120 { let a = CGFloat(i) * 0.16, r = CGFloat(i) * 0.6; let pt = CGPoint(x: 128 + cos(a) * r, y: 84 + sin(a) * r); i == 0 ? p.move(to: pt) : p.addLine(to: pt) }
      p.lineWidth = 9; UIColor(white: 1, alpha: 0.75).setStroke(); p.stroke()
      ell(g, 98, 54, 12, 9, .white, ink: false)
    } }
  }
  static func roundTree(_ col: UInt32) -> UIImage {
    cached("tree-\(col)") { Art.img(256, 256) { g, _ in
      rr(g, CGRect(x: 112, y: 150, width: 32, height: 100), 12, c(0xB07A4F))
      for (x, y, r) in [(80.0, 110.0, 56.0), (176.0, 110.0, 56.0), (128.0, 70.0, 66.0), (128.0, 128.0, 60.0)] as [(CGFloat, CGFloat, CGFloat)] { ell(g, x, y, r, r, c(col)) }
      for (x, y, r) in [(80.0, 110.0, 50.0), (176.0, 110.0, 50.0), (128.0, 70.0, 60.0), (128.0, 128.0, 54.0)] as [(CGFloat, CGFloat, CGFloat)] { ell(g, x, y, r, r, c(col), ink: false) }
      for (x, y) in [(96.0, 70.0), (160.0, 96.0), (120.0, 130.0)] as [(CGFloat, CGFloat)] { ell(g, x, y, 9, 9, c(0xFF5C8A), lw: 4) }
    } }
  }
  static func pine(_ col: UInt32) -> UIImage {
    cached("pine-\(col)") { Art.img(256, 256) { g, _ in
      rr(g, CGRect(x: 114, y: 200, width: 28, height: 50), 8, c(0xB07A4F))
      for (k, w) in [(0, 108.0), (1, 86.0), (2, 62.0)] as [(Int, CGFloat)] { let y = 210 - CGFloat(k) * 56
        poly(g, [CGPoint(x: 128 - w, y: y), CGPoint(x: 128 + w, y: y), CGPoint(x: 128, y: y - 92)], c(col)) }
      star(g, 128, 30, 18, c(0xFFD21E))
    } }
  }
  static let palm: UIImage = Art.img(256, 256) { g, _ in
    tube(g, [CGPoint(x: 120, y: 250), CGPoint(x: 126, y: 170), CGPoint(x: 140, y: 90)], c(0xC9925A), 20)
    for (a, l) in [(-2.7, 96.0), (-2.0, 90.0), (-1.1, 90.0), (-0.4, 96.0), (-1.57, 80.0)] as [(CGFloat, CGFloat)] {
      let e = CGPoint(x: 140 + cos(a) * l, y: 88 + sin(a) * l * 0.7 + 20)
      poly(g, [CGPoint(x: 140, y: 84), CGPoint(x: (140 + e.x) / 2 + sin(a) * 16, y: (84 + e.y) / 2 - 18), e, CGPoint(x: (140 + e.x) / 2 - sin(a) * 6, y: (84 + e.y) / 2 + 8)], c(0x54C96A), lw: 6) }
    for x in [128.0, 150.0] as [CGFloat] { ell(g, x, 96, 12, 12, c(0x8A5A34), lw: 5) }
  }
  static let cupcake: UIImage = Art.img(256, 256) { g, _ in
    poly(g, [CGPoint(x: 64, y: 140), CGPoint(x: 192, y: 140), CGPoint(x: 174, y: 248), CGPoint(x: 82, y: 248)], c(0xFFA8C8))
    for x in stride(from: CGFloat(92), through: 164, by: 24) { line(g, [CGPoint(x: x, y: 150), CGPoint(x: x + 2, y: 238)], c(0xFF86B0), 6) }
    for (x, y, r) in [(90.0, 130.0, 40.0), (166.0, 130.0, 40.0), (128.0, 104.0, 50.0)] as [(CGFloat, CGFloat, CGFloat)] { ell(g, x, y, r, r * 0.8, c(0xFFF3FA)) }
    ell(g, 128, 118, 58, 32, c(0xFFF3FA), ink: false)
    for (x, y, col) in [(100.0, 104.0, 0x6EC2FF), (150.0, 112.0, 0xFFD21E), (126.0, 130.0, 0x7EE08A), (160.0, 96.0, 0xB99BFF)] as [(CGFloat, CGFloat, UInt32)] { rr(g, CGRect(x: x - 7, y: y - 3, width: 14, height: 6), 3, c(col), ink: false) }
    ell(g, 128, 56, 18, 18, c(0xFF3B5C))
  }
  static let donut: UIImage = Art.img(256, 256) { g, _ in
    ell(g, 128, 148, 104, 98, c(0xE8B070))
    ell(g, 128, 140, 92, 82, c(0xFF8FC0), ink: false)
    for a in stride(from: CGFloat(0), to: 6.28, by: 0.5) { let x = 128 + cos(a) * 64, y = 140 + sin(a) * 56
      rr(g, CGRect(x: x - 8, y: y - 3, width: 16, height: 6), 3, c([0xFFFFFF, 0xFFD21E, 0x6EC2FF, 0x7EE08A][Int(a * 2) % 4]), ink: false) }
    ell(g, 128, 148, 32, 30, c(0xC6E8FF))
  }
  static let iceCream: UIImage = Art.img(256, 256) { g, _ in
    poly(g, [CGPoint(x: 82, y: 130), CGPoint(x: 174, y: 130), CGPoint(x: 128, y: 250)], c(0xF2B66C))
    for k in 0..<3 { line(g, [CGPoint(x: 96 + CGFloat(k) * 22, y: 136), CGPoint(x: 120 + CGFloat(k) * 12, y: 210)], c(0xD08F4A), 4) }
    ell(g, 128, 112, 58, 46, c(0x9BE0C0)); ell(g, 128, 66, 46, 40, c(0xFFB3CF)); ell(g, 128, 26, 16, 16, c(0xFF3B5C))
  }
  static let mushroom: UIImage = Art.img(256, 256) { g, _ in
    rr(g, CGRect(x: 92, y: 120, width: 72, height: 128), 30, c(0xFFF1DE))
    let p = UIBezierPath(); p.move(to: CGPoint(x: 18, y: 140)); p.addCurve(to: CGPoint(x: 238, y: 140), controlPoint1: CGPoint(x: 18, y: 10), controlPoint2: CGPoint(x: 238, y: 10)); p.close()
    c(0xFF5C6E).setFill(); p.fill(); INK.setStroke(); p.lineWidth = LW; p.stroke()
    for (x, y, r) in [(80.0, 90.0, 18.0), (138.0, 62.0, 22.0), (190.0, 100.0, 16.0), (128.0, 116.0, 12.0)] as [(CGFloat, CGFloat, CGFloat)] { ell(g, x, y, r, r, .white, ink: false) }
    for sd in [CGFloat(-1), 1] { ell(g, 128 + sd * 16, 182, 6, 9, INK, ink: false) }
    ell(g, 108, 196, 9, 6, UIColor(red: 1, green: 0.5, blue: 0.6, alpha: 0.7), ink: false); ell(g, 148, 196, 9, 6, UIColor(red: 1, green: 0.5, blue: 0.6, alpha: 0.7), ink: false)
  }
  static let flower: UIImage = Art.img(256, 256) { g, _ in
    tube(g, [CGPoint(x: 128, y: 250), CGPoint(x: 128, y: 120)], c(0x5BC86A), 10)
    ell(g, 96, 200, 28, 14, c(0x5BC86A)); ell(g, 160, 180, 28, 14, c(0x5BC86A))
    for k in 0..<6 { let a = CGFloat(k) * .pi / 3; ell(g, 128 + cos(a) * 38, 92 + sin(a) * 38, 30, 30, c(0xFF8FB6)) }
    ell(g, 128, 92, 30, 30, c(0xFFD21E))
    for sd in [CGFloat(-1), 1] { ell(g, 128 + sd * 10, 88, 4, 6, INK, ink: false) }
  }
  static let bush: UIImage = Art.img(256, 256) { g, _ in
    for (x, y, r) in [(70.0, 200.0, 54.0), (186.0, 200.0, 54.0), (128.0, 168.0, 64.0)] as [(CGFloat, CGFloat, CGFloat)] { ell(g, x, y, r, r, c(0x6CD47A)) }
    for (x, y, r) in [(70.0, 200.0, 48.0), (186.0, 200.0, 48.0), (128.0, 168.0, 58.0)] as [(CGFloat, CGFloat, CGFloat)] { ell(g, x, y, r, r, c(0x6CD47A), ink: false) }
    rr(g, CGRect(x: 20, y: 214, width: 216, height: 36), 16, c(0x6CD47A), ink: false)
    for (x, y) in [(90.0, 170.0), (160.0, 150.0), (190.0, 200.0)] as [(CGFloat, CGFloat)] { ell(g, x, y, 8, 8, .white, lw: 4) }
  }
  static let pumpkin: UIImage = Art.img(256, 256) { g, _ in
    rr(g, CGRect(x: 118, y: 60, width: 20, height: 40), 6, c(0x5BC86A))
    for x in [70.0, 186.0, 104.0, 152.0, 128.0] as [CGFloat] { ell(g, x, 170, 60, 76, c(0xFF9A3C)) }
    for sd in [CGFloat(-1), 1] { poly(g, [CGPoint(x: 128 + sd * 40, y: 150), CGPoint(x: 128 + sd * 20, y: 150), CGPoint(x: 128 + sd * 30, y: 132)], INK, ink: false) }
    let p = UIBezierPath(); p.move(to: CGPoint(x: 92, y: 190)); p.addQuadCurve(to: CGPoint(x: 164, y: 190), controlPoint: CGPoint(x: 128, y: 226)); p.lineWidth = 7; INK.setStroke(); p.stroke()
  }
  static let watermelon: UIImage = Art.img(256, 256) { g, _ in
    let p = UIBezierPath(); p.move(to: CGPoint(x: 20, y: 120)); p.addArc(withCenter: CGPoint(x: 128, y: 120), radius: 108, startAngle: .pi, endAngle: 0, clockwise: false); p.close()
    c(0x5BC86A).setFill(); p.fill(); INK.setStroke(); p.lineWidth = LW; p.stroke()
    let q = UIBezierPath(); q.move(to: CGPoint(x: 36, y: 124)); q.addArc(withCenter: CGPoint(x: 128, y: 124), radius: 92, startAngle: .pi, endAngle: 0, clockwise: false); q.close()
    c(0xFF5C7A).setFill(); q.fill()
    for (x, y) in [(90.0, 150.0), (128.0, 170.0), (166.0, 150.0), (110.0, 190.0), (146.0, 190.0)] as [(CGFloat, CGFloat)] { ell(g, x, y, 5, 8, INK, ink: false) }
  }
  static let carrot: UIImage = Art.img(256, 256) { g, _ in
    for a in [-0.5, 0.0, 0.5] as [CGFloat] { ell(g, 128 + sin(a) * 30, 70 - cos(a) * 20, 16, 40, c(0x5BC86A)) }
    poly(g, [CGPoint(x: 80, y: 96), CGPoint(x: 176, y: 96), CGPoint(x: 128, y: 250)], c(0xFF8A2E))
    for y in [130.0, 170.0, 205.0] as [CGFloat] { line(g, [CGPoint(x: 112, y: y), CGPoint(x: 136, y: y)], INK, 4) }
  }
  static let rock: UIImage = Art.img(256, 256) { g, _ in
    poly(g, [CGPoint(x: 30, y: 248), CGPoint(x: 52, y: 150), CGPoint(x: 110, y: 110), CGPoint(x: 180, y: 120), CGPoint(x: 226, y: 180), CGPoint(x: 230, y: 248)], c(0xC8C4DE))
    ell(g, 100, 160, 22, 12, UIColor(white: 1, alpha: 0.6), ink: false)
  }
  static func balloonBunch() -> UIImage { cached("bb") { Art.img(256, 256) { g, _ in
    for (x, col) in [(70.0, 0xFF5C8A), (128.0, 0xFFD21E), (186.0, 0x6EC2FF)] as [(CGFloat, UInt32)] { line(g, [CGPoint(x: x, y: 120), CGPoint(x: 128, y: 250)], INK, 3); ell(g, x, 80, 40, 50, c(col)); ell(g, x - 14, 62, 8, 12, .white, ink: false) }
  } } }
  /// bong bóng vật phẩm: tròn xanh trong, ngôi sao ở giữa
  static let snowman: UIImage = Art.img(256, 256) { g, _ in
    ell(g, 128, 196, 64, 56, .white); ell(g, 128, 112, 48, 44, .white)
    rr(g, CGRect(x: 84, y: 138, width: 88, height: 18), 9, c(0xFF3B5C), lw: 5)
    rr(g, CGRect(x: 98, y: 40, width: 60, height: 40), 6, c(0x3C3A6A)); rr(g, CGRect(x: 84, y: 72, width: 88, height: 12), 6, c(0x3C3A6A))
    for sd in [CGFloat(-1), 1] { ell(g, 128 + sd * 16, 104, 6, 8, INK, ink: false); ell(g, 128 + sd * 30, 122, 9, 6, UIColor(red: 1, green: 0.5, blue: 0.6, alpha: 0.7), ink: false)
      tube(g, [CGPoint(x: 128 + sd * 56, y: 180), CGPoint(x: 128 + sd * 100, y: 150)], c(0x9A6A44), 6) }
    poly(g, [CGPoint(x: 124, y: 114), CGPoint(x: 124, y: 126), CGPoint(x: 156, y: 122)], c(0xFF8A2E), lw: 4)
    for y in [184.0, 208.0] as [CGFloat] { ell(g, 128, y, 6, 6, INK, ink: false) }
  }
  static let snowPine: UIImage = Art.img(256, 256) { g, _ in
    rr(g, CGRect(x: 114, y: 200, width: 28, height: 50), 8, c(0xB07A4F))
    for (k, w) in [(0, 108.0), (1, 86.0), (2, 62.0)] as [(Int, CGFloat)] { let y = 210 - CGFloat(k) * 56
      poly(g, [CGPoint(x: 128 - w, y: y), CGPoint(x: 128 + w, y: y), CGPoint(x: 128, y: y - 92)], c(0x4FB28A))
      poly(g, [CGPoint(x: 128 - w * 0.45, y: y - 52), CGPoint(x: 128 + w * 0.45, y: y - 52), CGPoint(x: 128, y: y - 92)], .white, ink: false) }
    star(g, 128, 30, 18, c(0xFFD21E))
  }
  static func gift(_ col: UInt32, _ rib: UInt32) -> UIImage { cached("gift-\(col)") { Art.img(256, 256) { g, _ in
    rr(g, CGRect(x: 44, y: 110, width: 168, height: 140), 14, c(col)); rr(g, CGRect(x: 34, y: 86, width: 188, height: 40), 12, c(col))
    rr(g, CGRect(x: 114, y: 86, width: 28, height: 164), 4, c(rib), lw: 5)
    ell(g, 100, 70, 30, 20, c(rib), lw: 5); ell(g, 156, 70, 30, 20, c(rib), lw: 5); ell(g, 128, 80, 12, 12, c(rib), lw: 5)
  } } }
  static let candyCane: UIImage = Art.img(256, 256) { g, _ in
    tube(g, [CGPoint(x: 150, y: 250), CGPoint(x: 150, y: 70), CGPoint(x: 130, y: 36), CGPoint(x: 96, y: 36), CGPoint(x: 80, y: 64)], .white, 28)
    for y in stride(from: CGFloat(80), through: 240, by: 36) { line(g, [CGPoint(x: 137, y: y + 10), CGPoint(x: 163, y: y - 6)], c(0xFF3B5C), 10) }
  }
  static let sunflower: UIImage = Art.img(256, 256) { g, _ in
    tube(g, [CGPoint(x: 128, y: 250), CGPoint(x: 128, y: 110)], c(0x5BC86A), 12)
    ell(g, 92, 196, 32, 14, c(0x5BC86A)); ell(g, 164, 172, 32, 14, c(0x5BC86A))
    for k in 0..<12 { let a = CGFloat(k) * .pi / 6; ell(g, 128 + cos(a) * 46, 84 + sin(a) * 46, 20, 20, c(0xFFC83C)) }
    ell(g, 128, 84, 38, 38, c(0x9A5A2E))
    for sd in [CGFloat(-1), 1] { ell(g, 128 + sd * 12, 78, 5, 7, INK, ink: false) }
    let p = UIBezierPath(); p.move(to: CGPoint(x: 116, y: 94)); p.addQuadCurve(to: CGPoint(x: 140, y: 94), controlPoint: CGPoint(x: 128, y: 106)); p.lineWidth = 5; INK.setStroke(); p.stroke()
  }
  static func tulip(_ col: UInt32) -> UIImage { cached("tulip-\(col)") { Art.img(256, 256) { g, _ in
    tube(g, [CGPoint(x: 128, y: 250), CGPoint(x: 128, y: 120)], c(0x5BC86A), 10)
    ell(g, 100, 200, 30, 12, c(0x5BC86A))
    poly(g, [CGPoint(x: 82, y: 70), CGPoint(x: 104, y: 92), CGPoint(x: 128, y: 56), CGPoint(x: 152, y: 92), CGPoint(x: 174, y: 70), CGPoint(x: 168, y: 120), CGPoint(x: 128, y: 146), CGPoint(x: 88, y: 120)], c(col))
  } } }
  static let moon: UIImage = Art.img(256, 256) { g, _ in
    ell(g, 128, 128, 90, 90, c(0xFFF2B0), lw: 8)
    for (x, y, r) in [(92.0, 96.0, 14.0), (170.0, 150.0, 18.0), (110.0, 176.0, 10.0)] as [(CGFloat, CGFloat, CGFloat)] { ell(g, x, y, r, r, c(0xF2DE8E), ink: false) }
    for sd in [CGFloat(-1), 1] { let p = UIBezierPath(); p.move(to: CGPoint(x: 128 + sd * 30 - 12, y: 120)); p.addQuadCurve(to: CGPoint(x: 128 + sd * 30 + 12, y: 120), controlPoint: CGPoint(x: 128 + sd * 30, y: 132)); p.lineWidth = 6; INK.setStroke(); p.stroke()
      ell(g, 128 + sd * 50, 146, 14, 9, UIColor(red: 1, green: 0.5, blue: 0.6, alpha: 0.7), ink: false) }
    let m = UIBezierPath(); m.move(to: CGPoint(x: 116, y: 152)); m.addQuadCurve(to: CGPoint(x: 140, y: 152), controlPoint: CGPoint(x: 128, y: 164)); m.lineWidth = 6; INK.setStroke(); m.stroke()
  }
  static let glowDot: UIImage = Art.img(64, 64) { g, _ in
    let grad = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: [UIColor.white.cgColor, UIColor(white: 1, alpha: 0.5).cgColor, UIColor(white: 1, alpha: 0).cgColor] as CFArray, locations: [0, 0.35, 1])!
    g.drawRadialGradient(grad, startCenter: CGPoint(x: 32, y: 32), startRadius: 0, endCenter: CGPoint(x: 32, y: 32), endRadius: 32, options: [])
  }
  static let itemBubble: UIImage = Art.img(256, 256) { g, _ in
    ell(g, 128, 128, 110, 110, UIColor(red: 0.75, green: 0.9, blue: 1, alpha: 0.85))
    star(g, 128, 132, 58, c(0xFFD21E))
    ell(g, 84, 78, 24, 14, .white, ink: false)
  }
  static let blob: UIImage = Art.img(128, 64) { g, _ in UIColor(red: 0.24, green: 0.16, blue: 0.4, alpha: 0.22).setFill(); g.fillEllipse(in: CGRect(x: 4, y: 4, width: 120, height: 56)) }

  // ---------- vật liệu ----------
  /// vật liệu phẳng: không đổ sáng, cắt nền trong suốt sạch sẽ
  static func mat(_ img: UIImage) -> SCNMaterial {
    let m = SCNMaterial(); m.lightingModel = .constant; m.diffuse.contents = img; m.isDoubleSided = true
    m.shaderModifiers = [.fragment: "if (_output.color.a < 0.5) discard_fragment();"]
    m.writesToDepthBuffer = true; return m
  }
  static func plane(_ img: UIImage, h: CGFloat, w: CGFloat? = nil) -> SCNNode {
    let p = SCNPlane(width: w ?? h, height: h); p.materials = [mat(img)]
    let n = SCNNode(geometry: p); n.pivot = SCNMatrix4MakeTranslation(0, -Float(h) / 2, 0); n.castsShadow = false; return n
  }
}
