// 15 bạn thú chibi dựng bằng khối tròn (tự thiết kế): đầu to, mắt long lanh, má hồng.
// Toạ độ: cao ~1, mặt hướng +z, đáy y = 0 (ngồi trong kart).
import SceneKit
import UIKit

enum Ear { case none, round, bigRound, pointy, long, floppy, pig, mouse, side }
enum Snout { case none, nose, muzzle, pig, beak, duck, monkey, cat }
enum Pattern { case none, panda, tiger, penguin, sheep, frog, chick, koala }

struct CritterDef { let body, belly, ear, accent: UInt32; let ears: Ear; let snout: Snout; let pattern: Pattern; var bow: UInt32? = nil }

let CRITTERS: [String: CritterDef] = [
  "cat":     CritterDef(body: 0xFFA65A, belly: 0xFFF1DE, ear: 0xFF8C9E, accent: 0xE07A3A, ears: .pointy, snout: .cat, pattern: .none),
  "dog":     CritterDef(body: 0xF2C27A, belly: 0xFFF6E6, ear: 0xA9713E, accent: 0x6B4A2E, ears: .floppy, snout: .muzzle, pattern: .none),
  "bunny":   CritterDef(body: 0xFFE3EE, belly: 0xFFFFFF, ear: 0xFF9EC0, accent: 0xFF7AA8, ears: .long, snout: .nose, pattern: .none, bow: 0xFF4F8B),
  "bear":    CritterDef(body: 0xB97A4E, belly: 0xF3D2A8, ear: 0x8E5734, accent: 0x5A3820, ears: .round, snout: .muzzle, pattern: .none),
  "panda":   CritterDef(body: 0xFFFFFF, belly: 0xFFFFFF, ear: 0x2B2B38, accent: 0x2B2B38, ears: .round, snout: .nose, pattern: .panda),
  "pig":     CritterDef(body: 0xFFB3C7, belly: 0xFFD6E2, ear: 0xFF8FAE, accent: 0xE86A8E, ears: .pig, snout: .pig, pattern: .none),
  "fox":     CritterDef(body: 0xFF7A33, belly: 0xFFFFFF, ear: 0x3A2A2A, accent: 0xFFFFFF, ears: .pointy, snout: .muzzle, pattern: .none),
  "chick":   CritterDef(body: 0xFFE14B, belly: 0xFFF3A6, ear: 0xFFB020, accent: 0xFF9A1E, ears: .none, snout: .beak, pattern: .chick),
  "penguin": CritterDef(body: 0x34405E, belly: 0xFFFFFF, ear: 0x34405E, accent: 0xFFA41E, ears: .none, snout: .beak, pattern: .penguin),
  "frog":    CritterDef(body: 0x74D66A, belly: 0xE6FFC8, ear: 0x74D66A, accent: 0x3EA348, ears: .none, snout: .none, pattern: .frog),
  "mouse":   CritterDef(body: 0xC9CCD9, belly: 0xF5F5FA, ear: 0xFFB3C7, accent: 0x8A8DA0, ears: .mouse, snout: .nose, pattern: .none),
  "tiger":   CritterDef(body: 0xFFAE33, belly: 0xFFF4E0, ear: 0xFF8C1A, accent: 0x3A2A2A, ears: .round, snout: .cat, pattern: .tiger),
  "duck":    CritterDef(body: 0xFFFFFF, belly: 0xFFFFFF, ear: 0xFFFFFF, accent: 0xFF9A1E, ears: .none, snout: .duck, pattern: .none, bow: 0x3CA0FF),
  "monkey":  CritterDef(body: 0xA86A45, belly: 0xF7D5B0, ear: 0xF7D5B0, accent: 0x6E4028, ears: .side, snout: .monkey, pattern: .none),
  "sheep":   CritterDef(body: 0x5E5468, belly: 0xFFFFFF, ear: 0x5E5468, accent: 0xFFFFFF, ears: .floppy, snout: .nose, pattern: .sheep),
]

final class Critter {
  let root = SCNNode(), torso = SCNNode(), head = SCNNode(), eyes = SCNNode()
  var earL = SCNNode(), earR = SCNNode(), armL = SCNNode(), armR = SCNNode()
  private var blinkT: Float = Float.random(in: 1...3), t: Float = Float.random(in: 0...6)
  var state = 0 // 0 bình thường, 1 thắng, 2 bị trúng

  static func mat(_ hex: UInt32, rough: CGFloat = 0.42, coat: CGFloat = 0.35) -> SCNMaterial {
    let m = SCNMaterial(); m.lightingModel = .physicallyBased; m.diffuse.contents = Art.c(hex); m.roughness.contents = rough; m.metalness.contents = 0
    m.clearCoat.contents = coat; m.clearCoatRoughness.contents = 0.25; return m
  }
  private func ball(_ r: CGFloat, _ hex: UInt32, _ p: SCNVector3, _ s: SCNVector3 = SCNVector3(1, 1, 1), parent: SCNNode, rough: CGFloat = 0.42) -> SCNNode {
    let g = SCNSphere(radius: r); g.segmentCount = 32; g.materials = [Critter.mat(hex, rough: rough)]
    let n = SCNNode(geometry: g); n.position = p; n.scale = s; parent.addChildNode(n); return n
  }

  init(_ key: String) {
    let d = CRITTERS[key] ?? CRITTERS["cat"]!
    root.addChildNode(torso); torso.addChildNode(head)
    // thân
    _ = ball(0.27, d.body, SCNVector3(0, 0.3, 0), SCNVector3(1.05, 0.95, 0.9), parent: torso)
    _ = ball(0.19, d.belly, SCNVector3(0, 0.27, 0.12), SCNVector3(1, 1.05, 0.6), parent: torso)
    if d.pattern == .sheep { for (x, y, z) in [(-0.2, 0.38, 0.0), (0.2, 0.38, 0.0), (0.0, 0.45, -0.1), (-0.15, 0.22, 0.12), (0.15, 0.22, 0.12)] as [(Float, Float, Float)] { _ = ball(0.14, 0xFFFFFF, SCNVector3(x, y, z), parent: torso, rough: 0.8) } }
    // tay ôm vô lăng
    for (i, sd) in [Float(-1), 1].enumerated() {
      let arm = SCNNode(); arm.position = SCNVector3(sd * 0.22, 0.38, 0.06)
      let cap = SCNCapsule(capRadius: 0.065, height: 0.3); cap.materials = [Critter.mat(d.pattern == .penguin ? d.body : d.body)]
      let a = SCNNode(geometry: cap); a.position = SCNVector3(0, -0.12, 0); arm.addChildNode(a)
      arm.eulerAngles = SCNVector3(-1.15, 0, sd * 0.25); torso.addChildNode(arm)
      if i == 0 { armL = arm } else { armR = arm }
    }
    // đầu
    head.position = SCNVector3(0, 0.66, 0.02)
    let hs: SCNVector3 = d.pattern == .frog ? SCNVector3(1.22, 0.86, 1) : SCNVector3(1.08, 0.96, 0.96)
    _ = ball(0.3, d.body, SCNVector3(0, 0, 0), hs, parent: head)
    // mặt sáng màu (khỉ, cừu, cánh cụt)
    if d.snout == .monkey { _ = ball(0.22, d.belly, SCNVector3(0, -0.04, 0.12), SCNVector3(1.15, 0.9, 0.85), parent: head) }
    if d.pattern == .sheep { _ = ball(0.24, 0xFFFFFF, SCNVector3(0, 0.12, -0.02), SCNVector3(1.25, 0.8, 1.1), parent: head, rough: 0.85)
      for (x, z) in [(-0.16, 0.1), (0.0, 0.16), (0.16, 0.1)] as [(Float, Float)] { _ = ball(0.1, 0xFFFFFF, SCNVector3(x, 0.24, z), parent: head, rough: 0.85) } }
    if d.pattern == .penguin { _ = ball(0.24, 0xFFFFFF, SCNVector3(0, -0.04, 0.1), SCNVector3(1.1, 0.95, 0.85), parent: head) }
    if d.pattern == .panda { for sd in [Float(-1), 1] { let p = ball(0.085, 0x2B2B38, SCNVector3(sd * 0.115, 0.03, 0.235), SCNVector3(0.9, 1.25, 0.5), parent: head); p.eulerAngles.z = sd * 0.5 } }
    if d.pattern == .tiger { for (x, r) in [(-0.07, 0.25), (0.0, 0.0), (0.07, -0.25)] as [(Float, Float)] {
      let b = SCNNode(geometry: SCNBox(width: 0.03, height: 0.12, length: 0.04, chamferRadius: 0.015)); b.geometry?.materials = [Critter.mat(d.accent)]; b.position = SCNVector3(x, 0.22, 0.2); b.eulerAngles = SCNVector3(-0.7, 0, r); head.addChildNode(b) } }
    if d.pattern == .chick { for k in 0..<3 { let f = ball(0.04, d.ear, SCNVector3(Float(k - 1) * 0.04, 0.3, 0.02), SCNVector3(0.6, 1.6, 0.6), parent: head); f.eulerAngles.z = Float(k - 1) * 0.5 } }
    // mắt to long lanh
    head.addChildNode(eyes)
    let eyeY: Float = d.pattern == .frog ? 0.2 : 0.03, eyeX: Float = d.pattern == .frog ? 0.15 : 0.115, eyeZ: Float = d.pattern == .frog ? 0.17 : 0.255
    for sd in [Float(-1), 1] {
      if d.pattern == .frog { _ = ball(0.1, d.body, SCNVector3(sd * eyeX, eyeY, eyeZ - 0.06), parent: head) }
      let e = ball(0.068, 0x1E1A2E, SCNVector3(sd * eyeX, eyeY, eyeZ), SCNVector3(0.95, 1.18, 0.55), parent: eyes, rough: 0.08)
      let hl = SCNSphere(radius: 0.024); let hm = SCNMaterial(); hm.lightingModel = .constant; hm.diffuse.contents = UIColor.white; hm.emission.contents = UIColor.white; hl.materials = [hm]
      let h1 = SCNNode(geometry: hl); h1.position = SCNVector3(0.025, 0.03, 0.06); e.addChildNode(h1)
      let h2 = SCNNode(geometry: SCNSphere(radius: 0.012)); h2.geometry?.materials = [hm]; h2.position = SCNVector3(-0.02, -0.025, 0.06); e.addChildNode(h2)
      // má hồng
      let blush = SCNSphere(radius: 0.05); let bm = SCNMaterial(); bm.lightingModel = .constant; bm.diffuse.contents = Art.c(0xFF7FA6, 0.55); bm.transparency = 0.7; bm.writesToDepthBuffer = false; blush.materials = [bm]
      let b = SCNNode(geometry: blush); b.position = SCNVector3(sd * 0.185, eyeY - 0.08, eyeZ - 0.03); b.scale = SCNVector3(1.2, 0.7, 0.4); head.addChildNode(b)
    }
    // mũi, mõm, mỏ
    switch d.snout {
    case .nose: _ = ball(0.028, d.accent == 0xFFFFFF ? 0x3A2A2A : d.accent, SCNVector3(0, -0.06, 0.29), SCNVector3(1.3, 0.9, 0.8), parent: head)
    case .cat: _ = ball(0.026, 0xFF7AA8, SCNVector3(0, -0.055, 0.29), SCNVector3(1.3, 0.9, 0.8), parent: head)
      for sd in [Float(-1), 1] { for k in 0..<2 { let w = SCNNode(geometry: SCNCylinder(radius: 0.004, height: 0.14)); w.geometry?.materials = [Critter.mat(0x5A4A4A)]
        w.position = SCNVector3(sd * 0.2, -0.06 + Float(k) * 0.03, 0.24); w.eulerAngles = SCNVector3(0, 0, .pi / 2 + sd * (Float(k) * 0.2 - 0.1)); head.addChildNode(w) } }
    case .muzzle: _ = ball(0.1, d.belly, SCNVector3(0, -0.07, 0.24), SCNVector3(1.25, 0.85, 0.9), parent: head); _ = ball(0.035, 0x2B2228, SCNVector3(0, -0.03, 0.33), SCNVector3(1.3, 0.9, 0.9), parent: head, rough: 0.15)
    case .pig: let s = SCNNode(geometry: SCNCylinder(radius: 0.085, height: 0.07)); s.geometry?.materials = [Critter.mat(d.accent)]; s.eulerAngles.x = .pi / 2; s.position = SCNVector3(0, -0.06, 0.29); head.addChildNode(s)
      for sd in [Float(-1), 1] { _ = ball(0.018, 0x8A3A55, SCNVector3(sd * 0.03, -0.06, 0.325), parent: head) }
    case .beak: let c = SCNNode(geometry: SCNCone(topRadius: 0, bottomRadius: 0.06, height: 0.12)); c.geometry?.materials = [Critter.mat(d.accent, rough: 0.3)]; c.eulerAngles.x = .pi / 2; c.position = SCNVector3(0, -0.05, 0.32); head.addChildNode(c)
    case .duck: _ = ball(0.09, d.accent, SCNVector3(0, -0.07, 0.3), SCNVector3(1.3, 0.45, 1.1), parent: head, rough: 0.3)
    case .monkey: _ = ball(0.03, 0x4A2A1A, SCNVector3(0, -0.05, 0.31), SCNVector3(1.4, 0.8, 0.8), parent: head)
    case .none: break
    }
    if d.pattern == .frog { let m = SCNNode(geometry: SCNTorus(ringRadius: 0.09, pipeRadius: 0.012)); m.geometry?.materials = [Critter.mat(d.accent)]; m.eulerAngles.x = .pi / 2; m.scale = SCNVector3(1, 1, 0.3); m.position = SCNVector3(0, -0.06, 0.27); head.addChildNode(m) }
    // tai
    func earNode(_ sd: Float) -> SCNNode {
      let e = SCNNode()
      switch d.ears {
      case .round, .bigRound:
        let r: CGFloat = d.ears == .bigRound ? 0.13 : 0.1
        _ = ball(r, d.ear == d.body ? d.accent : d.ear, SCNVector3(0, 0, 0), SCNVector3(1, 1, 0.55), parent: e)
        if d.pattern != .panda { _ = ball(r * 0.6, d.belly, SCNVector3(0, 0, 0.03), SCNVector3(1, 1, 0.4), parent: e) }
        e.position = SCNVector3(sd * 0.21, 0.23, -0.02)
      case .mouse:
        _ = ball(0.15, d.body, SCNVector3(0, 0, 0), SCNVector3(1, 1, 0.35), parent: e); _ = ball(0.1, d.ear, SCNVector3(0, 0, 0.03), SCNVector3(1, 1, 0.3), parent: e)
        e.position = SCNVector3(sd * 0.24, 0.24, -0.04)
      case .pointy:
        let c = SCNNode(geometry: SCNCone(topRadius: 0.01, bottomRadius: 0.11, height: 0.2)); c.geometry?.materials = [Critter.mat(d.body)]; e.addChildNode(c)
        let ci = SCNNode(geometry: SCNCone(topRadius: 0.005, bottomRadius: 0.065, height: 0.14)); ci.geometry?.materials = [Critter.mat(d.ear)]; ci.position = SCNVector3(0, -0.02, 0.04); e.addChildNode(ci)
        e.position = SCNVector3(sd * 0.17, 0.27, 0); e.eulerAngles.z = -sd * 0.35; e.scale = SCNVector3(1, 1, 0.6)
      case .long:
        let c = SCNNode(geometry: SCNCapsule(capRadius: 0.065, height: 0.46)); c.geometry?.materials = [Critter.mat(d.body)]; c.position = SCNVector3(0, 0.2, 0); e.addChildNode(c)
        let ci = SCNNode(geometry: SCNCapsule(capRadius: 0.035, height: 0.34)); ci.geometry?.materials = [Critter.mat(d.ear)]; ci.position = SCNVector3(0, 0.2, 0.04); e.addChildNode(ci)
        e.position = SCNVector3(sd * 0.11, 0.2, -0.03); e.eulerAngles.z = -sd * 0.18; e.scale = SCNVector3(1, 1, 0.6)
      case .floppy:
        let c = SCNNode(geometry: SCNCapsule(capRadius: 0.075, height: 0.28)); c.geometry?.materials = [Critter.mat(d.ear)]; c.position = SCNVector3(0, -0.1, 0); e.addChildNode(c)
        e.position = SCNVector3(sd * 0.28, 0.12, -0.02); e.eulerAngles.z = sd * 0.45; e.scale = SCNVector3(1, 1, 0.55)
      case .pig:
        let c = SCNNode(geometry: SCNCone(topRadius: 0.01, bottomRadius: 0.09, height: 0.14)); c.geometry?.materials = [Critter.mat(d.ear)]; e.addChildNode(c)
        e.position = SCNVector3(sd * 0.18, 0.26, 0.04); e.eulerAngles = SCNVector3(0.6, 0, -sd * 0.4); e.scale = SCNVector3(1, 1, 0.5)
      case .side:
        _ = ball(0.09, d.body, SCNVector3(0, 0, 0), SCNVector3(0.5, 1, 1), parent: e); _ = ball(0.06, d.ear, SCNVector3(sd * 0.02, 0, 0), SCNVector3(0.4, 1, 1), parent: e)
        e.position = SCNVector3(sd * 0.33, 0.0, 0)
      case .none: break
      }
      head.addChildNode(e); return e
    }
    earL = earNode(-1); earR = earNode(1)
    if let bow = d.bow { for sd in [Float(-1), 1] { let c = SCNNode(geometry: SCNCone(topRadius: 0, bottomRadius: 0.07, height: 0.11)); c.geometry?.materials = [Critter.mat(bow, rough: 0.3)]
      c.eulerAngles.z = sd * .pi / 2; c.position = SCNVector3(0.14 + sd * 0.06, 0.26, 0.08); head.addChildNode(c) }
      _ = ball(0.03, bow, SCNVector3(0.14, 0.26, 0.08), parent: head) }
    root.enumerateHierarchy { n, _ in n.castsShadow = true }
  }

  func update(_ dt: Float, speed: Float) {
    t += dt
    // chớp mắt
    blinkT -= dt
    if blinkT < 0 { eyes.scale = SCNVector3(1, 0.12, 1); if blinkT < -0.12 { blinkT = Float.random(in: 2...4); eyes.scale = SCNVector3(1, 1, 1) } }
    switch state {
    case 2: // bị trúng: lắc đầu chóng mặt
      head.eulerAngles = SCNVector3(0, sin(t * 18) * 0.35, sin(t * 11) * 0.25)
      armL.eulerAngles.x = -2.6 + sin(t * 20) * 0.4; armR.eulerAngles.x = -2.6 - sin(t * 20) * 0.4
      eyes.scale = SCNVector3(1, 0.5 + abs(sin(t * 8)) * 0.4, 1)
    case 1: // thắng: giơ tay nhún nhảy
      torso.position.y = abs(sin(t * 7)) * 0.08
      head.eulerAngles = SCNVector3(0, 0, sin(t * 7) * 0.15)
      armL.eulerAngles.x = -2.8 + sin(t * 9) * 0.3; armR.eulerAngles.x = -2.8 - sin(t * 9) * 0.3
    default:
      head.eulerAngles = SCNVector3(sin(t * 2.1) * 0.05, sin(t * 0.9) * 0.08, sin(t * 1.6) * 0.04)
      torso.position.y = abs(sin(t * (6 + speed * 0.3))) * 0.02
      armL.eulerAngles.x = -1.15; armR.eulerAngles.x = -1.15
    }
    let w = sin(t * 3.2) * 0.08
    earL.eulerAngles.x = w; earR.eulerAngles.x = -w
  }
}

/// Kẹo dẻo bẫy trên đường: khối thạch xanh có mắt, rung rinh.
final class JellyBlob {
  let root = SCNNode(); private let body: SCNNode; private var t = Float.random(in: 0...5)
  init() {
    let g = SCNSphere(radius: 1); g.segmentCount = 32
    let m = SCNMaterial(); m.lightingModel = .physicallyBased; m.diffuse.contents = Art.c(0x46E07A); m.roughness.contents = 0.08; m.clearCoat.contents = 1
    m.transparency = 0.82; m.emission.contents = Art.c(0x0F5A28); g.materials = [m]
    body = SCNNode(geometry: g); body.scale = SCNVector3(1.1, 0.6, 1.1); body.position.y = 0.55; root.addChildNode(body)
    for sd in [Float(-1), 1] {
      let e = SCNNode(geometry: SCNSphere(radius: 0.16)); e.geometry?.materials = [Critter.mat(0x1E1A2E, rough: 0.1)]; e.position = SCNVector3(sd * 0.32, 0.85, 0.75); root.addChildNode(e)
      let h = SCNNode(geometry: SCNSphere(radius: 0.05)); let hm = SCNMaterial(); hm.lightingModel = .constant; hm.diffuse.contents = UIColor.white; h.geometry?.materials = [hm]; h.position = SCNVector3(0.05, 0.06, 0.12); e.addChildNode(h)
    }
  }
  func update(_ dt: Float) { t += dt; let s = sin(t * 6) * 0.06; body.scale = SCNVector3(1.1 + s, 0.6 - s, 1.1 + s); body.position.y = 0.55 - s }
}
