// Ảnh sinh bằng code: bầu trời, cỏ, mặt đường, hạt hiệu ứng, biểu tượng vật phẩm.
import UIKit
import SceneKit

enum Art {
  static func img(_ w: Int, _ h: Int, opaque: Bool = false, _ draw: (CGContext, CGSize) -> Void) -> UIImage {
    let f = UIGraphicsImageRendererFormat(); f.scale = 1; f.opaque = opaque; f.preferredRange = .standard
    return UIGraphicsImageRenderer(size: CGSize(width: w, height: h), format: f).image { draw($0.cgContext, CGSize(width: w, height: h)) }
  }
  static func c(_ hex: UInt32, _ a: CGFloat = 1) -> UIColor { UIColor(red: CGFloat((hex >> 16) & 255) / 255, green: CGFloat((hex >> 8) & 255) / 255, blue: CGFloat(hex & 255) / 255, alpha: a) }

  struct Theme { let skyTop, skyMid, skyBot, grass1, grass2, road, roadLine, curbA, curbB, hill, fog: UInt32 }
  static let themes: [String: Theme] = [
    "keo": Theme(skyTop: 0x2F8CFF, skyMid: 0x7CC4FF, skyBot: 0xE4F6FF, grass1: 0x6FD96A, grass2: 0x5CC95A, road: 0xA293E0, roadLine: 0xFFFFFF, curbA: 0xFF3D7F, curbB: 0xFFFFFF, hill: 0x58C86E, fog: 0xD8F0FF),
    "bien": Theme(skyTop: 0x1E9BFF, skyMid: 0x6CD0FF, skyBot: 0xF0FBFF, grass1: 0xFFE39A, grass2: 0xF7D47E, road: 0x8AA2E8, roadLine: 0xFFFFFF, curbA: 0x1E90FF, curbB: 0xFFFFFF, hill: 0x3CC8D2, fog: 0xE6F8FF),
    "nam": Theme(skyTop: 0x6A5CFF, skyMid: 0xA79BFF, skyBot: 0xFFE6F4, grass1: 0x55BE6E, grass2: 0x46AE60, road: 0xB8927C, roadLine: 0xFFF4D6, curbA: 0xFF3C50, curbB: 0xFFF4D6, hill: 0x3E9E62, fog: 0xF0E2FF),
  ]

  /// Bầu trời dạng equirectangular: dải màu + quầng mặt trời
  static func sky(_ t: Theme) -> UIImage {
    img(1024, 512, opaque: true) { g, s in
      let cs = CGColorSpaceCreateDeviceRGB()
      let grad = CGGradient(colorsSpace: cs, colors: [c(t.skyTop).cgColor, c(t.skyMid).cgColor, c(t.skyBot).cgColor, c(t.fog).cgColor, c(t.grass2).cgColor] as CFArray, locations: [0, 0.32, 0.49, 0.5, 1])!
      g.drawLinearGradient(grad, start: .zero, end: CGPoint(x: 0, y: s.height), options: [])
      let sun = CGPoint(x: s.width * 0.62, y: s.height * 0.22)
      let sg = CGGradient(colorsSpace: cs, colors: [UIColor(white: 1, alpha: 1).cgColor, c(0xFFF4C8, 0.55).cgColor, c(0xFFF4C8, 0).cgColor] as CFArray, locations: [0, 0.12, 1])!
      g.drawRadialGradient(sg, startCenter: sun, startRadius: 0, endCenter: sun, endRadius: 120, options: [])
    }
  }
  static func grass(_ t: Theme) -> UIImage {
    img(256, 256, opaque: true) { g, s in
      c(t.grass1).setFill(); g.fill(CGRect(origin: .zero, size: s))
      c(t.grass2).setFill(); g.fill(CGRect(x: 0, y: 0, width: 256, height: 128))
      var r = SystemRandomNumberGenerator()
      for _ in 0..<900 { let x = CGFloat.random(in: 0..<256, using: &r), y = CGFloat.random(in: 0..<256, using: &r)
        UIColor(white: Bool.random() ? 1 : 0, alpha: 0.05).setFill(); g.fillEllipse(in: CGRect(x: x, y: y, width: 3, height: 3)) }
    }
  }
  static func road(_ t: Theme) -> UIImage {
    img(256, 512, opaque: true) { g, s in
      c(t.road).setFill(); g.fill(CGRect(origin: .zero, size: s))
      var r = SystemRandomNumberGenerator()
      for _ in 0..<5000 { let x = CGFloat.random(in: 0..<256, using: &r), y = CGFloat.random(in: 0..<512, using: &r)
        UIColor(white: Bool.random(using: &r) ? 1 : 0, alpha: CGFloat.random(in: 0.03...0.09, using: &r)).setFill(); g.fill(CGRect(x: x, y: y, width: 2, height: 2)) }
      // vạch làn đứt khúc (3 làn) + vạch mép
      c(t.roadLine, 0.95).setFill()
      for lx in [256.0 / 3, 512.0 / 3] { g.fill(CGRect(x: lx - 3, y: 40, width: 6, height: 200)); g.fill(CGRect(x: lx - 3, y: 296, width: 6, height: 200)) }
      g.fill(CGRect(x: 6, y: 0, width: 5, height: 512)); g.fill(CGRect(x: 245, y: 0, width: 5, height: 512))
    }
  }
  static func curb(_ t: Theme) -> UIImage {
    img(64, 128, opaque: true) { g, _ in c(t.curbA).setFill(); g.fill(CGRect(x: 0, y: 0, width: 64, height: 64)); c(t.curbB).setFill(); g.fill(CGRect(x: 0, y: 64, width: 64, height: 64)) }
  }
  static let checker: UIImage = img(256, 64, opaque: true) { g, _ in
    UIColor.white.setFill(); g.fill(CGRect(x: 0, y: 0, width: 256, height: 64)); UIColor(white: 0.12, alpha: 1).setFill()
    for i in 0..<16 { for j in 0..<4 where (i + j) % 2 == 0 { g.fill(CGRect(x: i * 16, y: j * 16, width: 16, height: 16)) } }
  }
  // ----- hạt -----
  static let dot: UIImage = img(64, 64) { g, s in
    let grad = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: [UIColor.white.cgColor, UIColor(white: 1, alpha: 0.6).cgColor, UIColor(white: 1, alpha: 0).cgColor] as CFArray, locations: [0, 0.35, 1])!
    g.drawRadialGradient(grad, startCenter: CGPoint(x: 32, y: 32), startRadius: 0, endCenter: CGPoint(x: 32, y: 32), endRadius: 32, options: [])
  }
  static let spark: UIImage = img(32, 128) { g, s in
    let grad = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: [UIColor.white.cgColor, UIColor(white: 1, alpha: 0).cgColor] as CFArray, locations: [0, 1])!
    g.saveGState(); g.addEllipse(in: CGRect(x: 8, y: 0, width: 16, height: 128)); g.clip()
    g.drawRadialGradient(grad, startCenter: CGPoint(x: 16, y: 64), startRadius: 0, endCenter: CGPoint(x: 16, y: 64), endRadius: 64, options: []); g.restoreGState()
  }
  static let smoke: UIImage = img(64, 64) { g, _ in
    for (x, y, r) in [(32.0, 34.0, 22.0), (20.0, 30.0, 14.0), (44.0, 28.0, 15.0), (32.0, 22.0, 14.0)] {
      let grad = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: [UIColor(white: 1, alpha: 0.9).cgColor, UIColor(white: 1, alpha: 0).cgColor] as CFArray, locations: [0.3, 1])!
      g.drawRadialGradient(grad, startCenter: CGPoint(x: x, y: y), startRadius: 0, endCenter: CGPoint(x: x, y: y), endRadius: r, options: [])
    }
  }
  static let star: UIImage = img(64, 64) { g, _ in
    let p = UIBezierPath(); for i in 0..<10 { let a = CGFloat(i) * .pi / 5 - .pi / 2, r: CGFloat = i % 2 == 0 ? 30 : 13
      let pt = CGPoint(x: 32 + cos(a) * r, y: 32 + sin(a) * r); i == 0 ? p.move(to: pt) : p.addLine(to: pt) }
    p.close(); UIColor.white.setFill(); p.fill()
  }
  static let heart: UIImage = img(64, 64) { g, _ in
    let p = UIBezierPath(); p.move(to: CGPoint(x: 32, y: 56)); p.addCurve(to: CGPoint(x: 4, y: 22), controlPoint1: CGPoint(x: 18, y: 44), controlPoint2: CGPoint(x: 4, y: 36))
    p.addArc(withCenter: CGPoint(x: 18, y: 20), radius: 14, startAngle: .pi, endAngle: 0, clockwise: true)
    p.addArc(withCenter: CGPoint(x: 46, y: 20), radius: 14, startAngle: .pi, endAngle: 0, clockwise: true)
    p.addCurve(to: CGPoint(x: 32, y: 56), controlPoint1: CGPoint(x: 60, y: 36), controlPoint2: CGPoint(x: 46, y: 44)); UIColor.white.setFill(); p.fill()
  }
  static let square: UIImage = img(16, 24) { g, _ in UIColor.white.setFill(); g.fill(CGRect(x: 0, y: 0, width: 16, height: 24)) }
  static let ring: UIImage = img(128, 128) { g, _ in
    g.setStrokeColor(UIColor.white.cgColor); g.setLineWidth(10); g.strokeEllipse(in: CGRect(x: 8, y: 8, width: 112, height: 112))
  }
  static let cloud: UIImage = img(256, 128) { g, _ in
    for (x, y, r) in [(70.0, 80.0, 44.0), (120.0, 60.0, 56.0), (175.0, 78.0, 46.0), (128.0, 92.0, 40.0), (205.0, 92.0, 28.0), (45.0, 96.0, 26.0)] {
      let grad = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: [UIColor.white.cgColor, UIColor(white: 1, alpha: 0.95).cgColor, UIColor(white: 1, alpha: 0).cgColor] as CFArray, locations: [0, 0.7, 1])!
      g.drawRadialGradient(grad, startCenter: CGPoint(x: x, y: y), startRadius: 0, endCenter: CGPoint(x: x, y: y), endRadius: r, options: [])
    }
  }
  static let drop: UIImage = img(32, 48) { g, _ in
    let p = UIBezierPath(); p.move(to: CGPoint(x: 16, y: 2)); p.addCurve(to: CGPoint(x: 16, y: 46), controlPoint1: CGPoint(x: -6, y: 34), controlPoint2: CGPoint(x: 2, y: 46))
    p.addCurve(to: CGPoint(x: 16, y: 2), controlPoint1: CGPoint(x: 30, y: 46), controlPoint2: CGPoint(x: 38, y: 34)); UIColor.white.setFill(); p.fill()
  }
}

// ----- hiệu ứng hạt -----
enum FX {
  static func fade(_ ps: SCNParticleSystem, _ size: [CGFloat]? = nil, _ op: [CGFloat] = [1, 1, 0]) {
    let o = CAKeyframeAnimation(); o.values = op; o.keyTimes = op.count == 3 ? [0, 0.6, 1] : nil
    var ctrls: [SCNParticleSystem.ParticleProperty: SCNParticlePropertyController] = [.opacity: SCNParticlePropertyController(animation: o)]
    if let size { let s = CAKeyframeAnimation(); s.values = size; ctrls[.size] = SCNParticlePropertyController(animation: s) }
    ps.propertyControllers = ctrls
  }
  static func base(_ image: UIImage, _ color: UIColor, additive: Bool) -> SCNParticleSystem {
    let p = SCNParticleSystem(); p.particleImage = image; p.particleColor = color
    p.blendMode = additive ? .additive : .alpha; p.isLightingEnabled = false; p.orientationMode = .billboardScreenAligned
    p.sortingMode = .none; p.isAffectedByGravity = false
    return p
  }
  /// tia lửa trượt cua (màu theo cấp)
  static func driftSparks() -> SCNParticleSystem {
    let p = base(Art.spark, .white, additive: true)
    p.birthRate = 0; p.particleLifeSpan = 0.32; p.particleLifeSpanVariation = 0.12
    p.particleVelocity = 9; p.particleVelocityVariation = 4; p.spreadingAngle = 55; p.emittingDirection = SCNVector3(0, 0.6, 1)
    p.particleSize = 0.16; p.particleSizeVariation = 0.06; p.stretchFactor = 0.06; p.acceleration = SCNVector3(0, -18, 0)
    p.orientationMode = .billboardViewAligned
    fade(p, nil, [1, 1, 0])
    return p
  }
  static func smoke(_ color: UIColor = UIColor(white: 1, alpha: 0.75)) -> SCNParticleSystem {
    let p = base(Art.smoke, color, additive: false)
    p.birthRate = 0; p.particleLifeSpan = 0.7; p.particleLifeSpanVariation = 0.3
    p.particleVelocity = 1.6; p.particleVelocityVariation = 1; p.spreadingAngle = 60; p.emittingDirection = SCNVector3(0, 1, 0.6)
    p.particleSize = 0.45; p.particleAngleVariation = 180; p.particleAngularVelocityVariation = 90
    fade(p, [0.6, 1.6, 2.6], [0.8, 0.5, 0])
    return p
  }
  static func flame() -> SCNParticleSystem {
    let p = base(Art.dot, UIColor(red: 1, green: 0.55, blue: 0.12, alpha: 1), additive: true)
    p.birthRate = 0; p.particleLifeSpan = 0.22; p.particleVelocity = 7; p.particleVelocityVariation = 2; p.spreadingAngle = 12
    p.emittingDirection = SCNVector3(0, 0.1, 1); p.particleSize = 0.42; p.particleSizeVariation = 0.12
    p.particleColorVariation = SCNVector4(0.05, 0.2, 0.2, 0)
    fade(p, [1.2, 0.8, 0.2], [1, 0.9, 0])
    return p
  }
  /// tia gió tốc độ quanh camera
  static func speedLines() -> SCNParticleSystem {
    let p = base(Art.spark, UIColor(white: 1, alpha: 0.85), additive: true)
    p.birthRate = 0; p.particleLifeSpan = 0.35; p.particleVelocity = 70; p.particleVelocityVariation = 15
    p.emittingDirection = SCNVector3(0, 0, 1); p.spreadingAngle = 2
    p.emitterShape = SCNTube(innerRadius: 3.2, outerRadius: 5.5, height: 0.1); p.birthLocation = .volume
    p.particleSize = 0.05; p.stretchFactor = 0.05; p.orientationMode = .billboardViewAligned
    fade(p, nil, [0, 1, 0])
    return p
  }
  static func burst(_ image: UIImage, _ color: UIColor, count: CGFloat, speed: CGFloat, life: CGFloat, size: CGFloat, additive: Bool = true, gravity: Float = 0, colorVar: SCNVector4 = SCNVector4(0, 0, 0, 0), spin: Bool = false, stretch: CGFloat = 0) -> SCNParticleSystem {
    let p = base(image, color, additive: additive)
    p.loops = false; p.birthRate = count / 0.05; p.emissionDuration = 0.05; p.particleLifeSpan = life; p.particleLifeSpanVariation = life * 0.3
    p.particleVelocity = speed; p.particleVelocityVariation = speed * 0.5; p.spreadingAngle = 180; p.emittingDirection = SCNVector3(0, 1, 0)
    p.particleSize = size; p.particleSizeVariation = size * 0.4; p.acceleration = SCNVector3(0, gravity, 0); p.particleColorVariation = colorVar
    p.dampingFactor = 1.2
    if spin { p.particleAngleVariation = 180; p.particleAngularVelocity = 0; p.particleAngularVelocityVariation = 720; p.orientationMode = .free }
    if stretch > 0 { p.stretchFactor = stretch; p.orientationMode = .billboardViewAligned }
    fade(p, nil, [1, 1, 0])
    return p
  }
  static let confettiColors: [UIColor] = [Art.c(0xFF4F8B), Art.c(0xFFD21E), Art.c(0x3CC8FF), Art.c(0x2ED673), Art.c(0x9B5CFF), Art.c(0xFF8A1E)]
}
