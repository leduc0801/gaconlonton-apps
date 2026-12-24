// Thế giới 3D (SceneKit): đường đua, xe, cảnh vật, hiệu ứng, camera và hậu kỳ.
import SceneKit
import UIKit

final class KartRig {
  let root = SCNNode(), body = SCNNode(), inner = SCNNode(), seat = SCNNode()
  var wheels: [SCNNode] = []; var critter = Critter("cat")
  let sparks = [FX.driftSparks(), FX.driftSparks()], smoke = FX.smoke(), flames = [FX.flame(), FX.flame()]
  let flameNodes = [SCNNode(), SCNNode()], sparkNodes = [SCNNode(), SCNNode()], smokeNode = SCNNode()
  let shield = SCNNode(), magnet = SCNNode(), rainCloud = SCNNode(), stars = SCNNode()
  var scl: Float = 1
  // hình 2D dán đứng, luôn quay về camera; lean nghiêng/nhún, sprite đổi khung khi bẻ lái
  let ice = SCNNode(); let trail = FX.base(Art.heart, .white, additive: false); let trailNode = SCNNode()
  let bb = SCNNode(), lean = SCNNode(); var sprite = SCNNode(); private var frames: [UIImage] = []; private var frameIdx = 9
  init(racer: String, kart: String, shadow: Bool, front: Bool = false) {
    root.addChildNode(body); body.addChildNode(inner)
    let bc = SCNBillboardConstraint(); bc.freeAxes = .Y; bb.constraints = [bc]; body.addChildNode(bb); bb.addChildNode(lean)
    frames = front ? [Sprites.racerFront(racer, kart)] : [-1, 0, 1].map { Sprites.racerBack(racer, kart, lean: $0) }
    sprite = Sprites.plane(frames[front ? 0 : 1], h: front ? 3.3 : 4.4); lean.addChildNode(sprite)
    let sh = SCNNode(geometry: SCNPlane(width: 4.2, height: 2.2)); let shm = SCNMaterial(); shm.lightingModel = .constant; shm.diffuse.contents = Sprites.blob; shm.writesToDepthBuffer = false
    sh.geometry?.materials = [shm]; sh.eulerAngles.x = -.pi / 2; sh.position.y = 0.06; sh.castsShadow = false; root.addChildNode(sh)
    // khối băng khi bị đóng băng
    let ib = SCNBox(width: 4.4, height: 4.4, length: 4.4, chamferRadius: 0.6); let im = SCNMaterial(); im.lightingModel = .constant
    im.diffuse.contents = UIColor(red: 0.7, green: 0.92, blue: 1, alpha: 1); im.transparency = 0.45; im.writesToDepthBuffer = false; ib.materials = [im]
    ice.geometry = ib; ice.position = SCNVector3(0, 2.2, 0); ice.isHidden = true; root.addChildNode(ice)
    // vệt cầu vồng (trái tim nhiều màu)
    trail.birthRate = 0; trail.particleLifeSpan = 0.9; trail.particleSize = 0.45; trail.particleVelocity = 1.5; trail.spreadingAngle = 60
    trail.particleColorVariation = SCNVector4(1, 0.5, 0.3, 0); trailNode.position = SCNVector3(0, 1.2, 1.6); trailNode.addParticleSystem(trail); body.addChildNode(trailNode)
    // ống xả: lửa + tia lửa ở bánh sau (toạ độ thân xe: phía sau = +z)
    for (i, sd) in [Float(-1), 1].enumerated() {
      flameNodes[i].position = SCNVector3(sd * 0.45, 0.72, 1.7); flameNodes[i].addParticleSystem(flames[i]); body.addChildNode(flameNodes[i])
      sparkNodes[i].position = SCNVector3(sd * 0.95, 0.15, 1.05); sparkNodes[i].addParticleSystem(sparks[i]); body.addChildNode(sparkNodes[i])
    }
    smokeNode.position = SCNVector3(0, 0.2, 1.2); smokeNode.addParticleSystem(smoke); body.addChildNode(smokeNode)
    // khiên bong bóng
    let sg = SCNSphere(radius: 2.3); sg.segmentCount = 40
    let sm = SCNMaterial(); sm.lightingModel = .constant; sm.diffuse.contents = UIColor(red: 0.55, green: 0.85, blue: 1, alpha: 1)
    sm.transparent.contents = UIColor(white: 1, alpha: 0.35); sm.fresnelExponent = 2.2; sm.emission.contents = UIColor(red: 0.3, green: 0.7, blue: 1, alpha: 1)
    sm.blendMode = .alpha; sm.writesToDepthBuffer = false; sm.isDoubleSided = false; sg.materials = [sm]
    shield.geometry = sg; shield.position = SCNVector3(0, 1.1, 0); shield.isHidden = true; shield.castsShadow = false; root.addChildNode(shield)
    // nam châm trên đầu
    let tor = SCNTorus(ringRadius: 0.55, pipeRadius: 0.17); let mm = SCNMaterial(); mm.diffuse.contents = Art.c(0xFF4646);  mm.lightingModel = .physicallyBased; mm.roughness.contents = 0.3; tor.materials = [mm]
    let tn = SCNNode(geometry: tor); tn.eulerAngles.x = .pi / 2; magnet.addChildNode(tn)
    magnet.position = SCNVector3(0, 3.7, 0); magnet.isHidden = true; root.addChildNode(magnet)
    // mây mưa riêng
    for (dx, dy, rr) in [(-0.9, 0.0, 0.8), (0.0, 0.3, 1.05), (0.9, 0.0, 0.8), (0.0, -0.2, 0.85)] as [(Float, Float, CGFloat)] {
      let c = SCNNode(geometry: SCNSphere(radius: rr)); c.geometry?.firstMaterial?.diffuse.contents = Art.c(0x8E97BE); c.position = SCNVector3(dx, dy, 0); rainCloud.addChildNode(c) }
    let rain = FX.base(Art.drop, Art.c(0x5AB4FF), additive: false); rain.birthRate = 40; rain.particleLifeSpan = 0.5; rain.particleVelocity = 9; rain.emittingDirection = SCNVector3(0, -1, 0)
    rain.emitterShape = SCNBox(width: 1.8, height: 0.1, length: 1.2, chamferRadius: 0); rain.birthLocation = .volume; rain.particleSize = 0.12
    rainCloud.addParticleSystem(rain); rainCloud.position = SCNVector3(0, 5.4, 0); rainCloud.isHidden = true; root.addChildNode(rainCloud)
    // sao quay khi bị trúng
    for k in 0..<4 { let p = SCNNode(geometry: SCNPlane(width: 0.7, height: 0.7)); let m = SCNMaterial(); m.diffuse.contents = Art.star; m.emission.contents = Art.c(0xFFD21E); m.lightingModel = .constant; m.isDoubleSided = true
      p.geometry?.materials = [m]; p.constraints = [SCNBillboardConstraint()]; p.position = SCNVector3(cos(Float(k) * .pi / 2) * 1.1, 0, sin(Float(k) * .pi / 2) * 1.1); stars.addChildNode(p) }
    stars.position = SCNVector3(0, 3.6, 0); stars.isHidden = true; root.addChildNode(stars)
    root.enumerateHierarchy { n, _ in n.castsShadow = false }
  }
  func setFrame(_ i: Int) { guard frames.count == 3, i != frameIdx else { return }; frameIdx = i; sprite.geometry?.firstMaterial?.diffuse.contents = frames[i + 1] }
}

let STYLE_TOON = false
let STYLE_FLAT = true
let OFF = Set((ProcessInfo.processInfo.environment["THUCUOI_OFF"] ?? "").split(separator: ",").map(String.init))

final class GameWorld: NSObject {
  let scene = SCNScene()
  let camNode = SCNNode(), eye = SCNNode(), cam = SCNCamera()
  let sun = SCNNode()
  var race: Race?
  var rigs: [KartRig] = []
  var showRig: KartRig?
  var mode = 0 // 0 showroom, 1 race
  var t: Float = 0
  var quality = 2 // 2 cao, 1 vừa, 0 thấp
  private var level = SCNNode()
  private var bubbles: [SCNNode] = [], shotNodes: [SCNNode] = [], hazNodes: [SCNNode] = [], snailNodes: [SCNNode] = []
  private var speedNode = SCNNode(); private let speedLines = FX.speedLines()
  private var camPos: SIMD3<Float>? = nil; private var shake: Float = 0; private var roll: Float = 0
  private var balloons: [(SCNNode, Float)] = [], clouds: [SCNNode] = []
  var theme = Art.themes["keo"]!
  var night = false, wide = false

  override init() {
    super.init()
    cam.zNear = 0.3; cam.zFar = 1200; cam.fieldOfView = 68
    cam.wantsHDR = true; cam.wantsExposureAdaptation = false; cam.exposureOffset = 0.05
    cam.bloomIntensity = 0; cam.vignettingIntensity = 0
    cam.saturation = 1.0; cam.contrast = 0
    cam.screenSpaceAmbientOcclusionIntensity = 0; cam.screenSpaceAmbientOcclusionRadius = 0.6
    cam.motionBlurIntensity = 0
    eye.camera = cam; camNode.addChildNode(eye); scene.rootNode.addChildNode(camNode)
    speedNode.position = SCNVector3(0, 0, -16); speedNode.eulerAngles.x = 0; speedNode.addParticleSystem(speedLines); eye.addChildNode(speedNode)
    let sl = SCNLight(); sl.type = .directional; sl.intensity = 1150; sl.color = UIColor(red: 1, green: 0.96, blue: 0.9, alpha: 1)
    sl.castsShadow = true; sl.shadowMode = .forward; sl.shadowMapSize = CGSize(width: 2048, height: 2048); sl.shadowSampleCount = 16; sl.shadowRadius = 6
    sl.shadowColor = UIColor(red: 0.25, green: 0.2, blue: 0.45, alpha: 0.22); sl.orthographicScale = 34; sl.automaticallyAdjustsShadowProjection = false
    sl.zNear = 1; sl.zFar = 200; sl.shadowBias = 1.2
    sun.light = sl; sun.eulerAngles = SCNVector3(-1.0, 0.55, 0); scene.rootNode.addChildNode(sun)
    scene.rootNode.addChildNode(level)
    if STYLE_TOON { let a = SCNLight(); a.type = .ambient; a.intensity = 780; a.color = UIColor(red: 0.95, green: 0.95, blue: 1, alpha: 1); let an = SCNNode(); an.light = a; scene.rootNode.addChildNode(an); sl.intensity = 380; cam.bloomIntensity = 0; cam.vignettingIntensity = 0 }
    if STYLE_FLAT { sl.castsShadow = false; cam.bloomIntensity = 0; cam.vignettingIntensity = 0 }
  }

  func setQuality(_ q: Int) {
    quality = q
    cam.screenSpaceAmbientOcclusionIntensity = 0
    cam.bloomIntensity = 0
    sun.light?.shadowMapSize = q >= 2 ? CGSize(width: 2048, height: 2048) : CGSize(width: 1024, height: 1024)
    sun.light?.shadowSampleCount = q >= 2 ? 8 : 2
    sun.light?.castsShadow = false
  }

  private func applyTheme(_ key: String) {
    theme = Art.themes[key] ?? Art.themes["keo"]!
    let sky = Art.sky(theme)
    scene.background.contents = sky
    scene.lightingEnvironment.contents = sky; scene.lightingEnvironment.intensity = 1.7
    scene.fogColor = Art.c(theme.fog); scene.fogStartDistance = 150; scene.fogEndDistance = 520; scene.fogDensityExponent = 1.4
  }
  private func reset() {
    level.removeFromParentNode(); level = SCNNode(); scene.rootNode.addChildNode(level)
    lineupCritters = []; rigs = []; bubbles = []; shotNodes = []; hazNodes = []; snailNodes = []; balloons = []; clouds = []; showRig = nil; camPos = nil
    t = 0
  }
  private func mat(_ img: UIImage, _ rep: (Float, Float) = (1, 1), rough: CGFloat = 0.8) -> SCNMaterial {
    let m = SCNMaterial(); m.lightingModel = .physicallyBased; m.diffuse.contents = img; m.roughness.contents = max(rough, 0.85); m.metalness.contents = 0
    m.diffuse.wrapS = .repeat; m.diffuse.wrapT = .repeat; m.diffuse.contentsTransform = SCNMatrix4MakeScale(rep.0, rep.1, 1)
    m.diffuse.mipFilter = .linear; m.diffuse.maxAnisotropy = 8
    return m
  }
  private func colorMat(_ hex: UInt32, rough: CGFloat = 0.5, emission: UInt32? = nil) -> SCNMaterial {
    let m = SCNMaterial(); m.lightingModel = .physicallyBased; m.diffuse.contents = Art.c(hex); m.roughness.contents = max(rough, 0.85); m.metalness.contents = 0
    _ = emission
    return m
  }

  // ---------- phòng trưng bày ----------
  func showroom(racer: String, kart: String, track: String = "keo") {
    reset(); mode = 0; applyTheme(track)
    let ground = SCNNode(geometry: SCNCylinder(radius: 90, height: 0.1)); ground.geometry?.materials = [mat(Art.grass(theme), (30, 30))]; ground.position.y = -0.05; level.addChildNode(ground)
    let ped = SCNNode(geometry: SCNCylinder(radius: 4.2, height: 0.45)); ped.geometry?.materials = [colorMat(0xFFFFFF, rough: 0.35)]; ped.position.y = 0.22; level.addChildNode(ped)
    let rim = SCNNode(geometry: SCNTorus(ringRadius: 4.25, pipeRadius: 0.14)); rim.geometry?.materials = [colorMat(0xFFD21E, rough: 0.3, emission: 0x664400)]; rim.position.y = 0.45; level.addChildNode(rim)
    for (i, (x, z)) in [(-5.0, 9.0), (5.5, 11.0), (-7.0, 17.0), (7.5, 19.0), (-3.0, 26.0), (4.0, 29.0)].enumerated() {
      let img = [Sprites.roundTree(0x6CD47A), Sprites.cupcake, Sprites.donut, Sprites.lollipop(0xFF7FB0), Sprites.iceCream, Sprites.bush][i]
      let p = Sprites.plane(img, h: i % 3 == 0 ? 7 : 4.2); p.position = SCNVector3(Float(x), 0, Float(z)); p.eulerAngles.y = .pi; level.addChildNode(p)
    }
    addBalloons(center: SIMD2(0, 14), radius: 12, n: 7)
    addClouds(center: SIMD2(0, 60), n: 8, r: 80)
    let rig = KartRig(racer: racer, kart: kart, shadow: false, front: true); rig.root.position.y = 0.45; level.addChildNode(rig.root); showRig = rig
    Ink.style(level)
    cam.fieldOfView = 38; cam.motionBlurIntensity = 0; cam.colorFringeStrength = 0
    eye.eulerAngles = SCNVector3(0, 0, 0); camNode.position = SCNVector3(0, 5.2, -12.5); camNode.look(at: SCNVector3(0, 1.6, 0), up: SCNVector3(0, 1, 0), localFront: SCNVector3(0, 0, -1))
    sun.position = SCNVector3(0, 0, 0); sun.light?.orthographicScale = 14
  }

  /// Xếp hàng 15 bạn thú để xem thiết kế (dùng khi chụp ảnh kiểm tra)
  private var lineupCritters: [Critter] = []
  func lineup() {
    showroom(racer: "cat", kart: "tim"); showRig?.root.removeFromParentNode(); showRig = nil
    lineupCritters = []
    for (i, r) in RACERS.enumerated() {
      let row = i / 3, col = i % 3
      let p = Sprites.plane(Sprites.fan(r.model), h: 1.7); p.position = SCNVector3(Float(col - 1) * 1.55, 0.45 + Float(row) * 1.45, Float(row) * 0.9); level.addChildNode(p)
    }
    camNode.position = SCNVector3(0, 4.2, 12); camNode.look(at: SCNVector3(0, 3.6, 1.8), up: SCNVector3(0, 1, 0), localFront: SCNVector3(0, 0, -1)); cam.fieldOfView = 52
  }

  // ---------- đường đua ----------
  private func ribbon(_ tr: Track, _ x0: Float, _ x1: Float, _ m: SCNMaterial, texLen: Float, y: Float) -> SCNNode {
    var v: [SCNVector3] = [], n: [SCNVector3] = [], uv: [CGPoint] = [], idx: [UInt32] = []
    let N = tr.N
    for i in 0...N {
      let q = tr.sample(Float(i) * tr.step)
      let a = q.p + q.n * x0, b = q.p + q.n * x1
      v.append(SCNVector3(a.x, y, a.y)); v.append(SCNVector3(b.x, y, b.y))
      n.append(SCNVector3(0, 1, 0)); n.append(SCNVector3(0, 1, 0))
      let vv = CGFloat(Float(i) * tr.step / texLen); uv.append(CGPoint(x: 0, y: vv)); uv.append(CGPoint(x: 1, y: vv))
      if i < N { let k = UInt32(i * 2); idx += [k, k + 2, k + 1, k + 1, k + 2, k + 3] }
    }
    let g = SCNGeometry(sources: [SCNGeometrySource(vertices: v), SCNGeometrySource(normals: n), SCNGeometrySource(textureCoordinates: uv)], elements: [SCNGeometryElement(indices: idx, primitiveType: .triangles)])
    m.isDoubleSided = true; g.materials = [m]
    let node = SCNNode(geometry: g); node.castsShadow = false; return node
  }

  func build(_ race: Race) {
    reset(); mode = 1; self.race = race
    applyTheme(race.tr.def.key)
    if night { let sk = Art.nightSky(theme); scene.background.contents = sk; scene.fogColor = Art.c(0x2C2F60); scene.fogStartDistance = 120; scene.fogEndDistance = 460 }
    let tr = race.tr
    // cỏ
    let cx = tr.S.reduce(SIMD2<Float>(0, 0), +) / Float(tr.N)
    let grass = SCNNode(geometry: SCNPlane(width: 7000, height: 7000)); grass.eulerAngles.x = -.pi / 2; grass.position = SCNVector3(cx.x, 0, cx.y)
    grass.geometry?.materials = [mat(Art.grass(theme), (550, 550), rough: 0.9)]; grass.castsShadow = false; level.addChildNode(grass)
    // mặt đường + lề
    let rm = mat(Art.road(theme), (1, 1), rough: 0.55); rm.diffuse.wrapS = .clamp
    level.addChildNode(ribbon(tr, -ROAD_W, ROAD_W, rm, texLen: 24, y: 0.03))
    let cm = mat(Art.curb(theme), (1, 1), rough: 0.4)
    level.addChildNode(ribbon(tr, -ROAD_W - 1.4, -ROAD_W, cm, texLen: 4, y: 0.08))
    level.addChildNode(ribbon(tr, ROAD_W, ROAD_W + 1.4, cm, texLen: 4, y: 0.08))
    // vạch xuất phát + cổng
    let q0 = tr.sample(0), ang = atan2(-q0.t.x, -q0.t.y)
    let line = SCNNode(geometry: SCNPlane(width: CGFloat(ROAD_W * 2), height: 2.2)); line.geometry?.materials = [mat(Art.checker, (1, 1), rough: 0.6)]
    line.eulerAngles = SCNVector3(-Float.pi / 2, ang, 0); line.position = SCNVector3(q0.p.x, 0.06, q0.p.y)
    let lineHolder = SCNNode(); lineHolder.position = SCNVector3(q0.p.x, 0.06, q0.p.y); lineHolder.eulerAngles.y = ang
    let lp = SCNNode(geometry: SCNPlane(width: CGFloat(ROAD_W * 2), height: 2.2)); lp.geometry?.materials = [mat(Art.checker, (1, 1), rough: 0.6)]; lp.eulerAngles.x = -.pi / 2
    lineHolder.addChildNode(lp); level.addChildNode(lineHolder); _ = line
    let gate = SCNNode(); gate.position = SCNVector3(q0.p.x, 0, q0.p.y); gate.eulerAngles.y = ang
    for sd in [Float(-1), 1] { let pl = SCNNode(geometry: SCNCylinder(radius: 0.55, height: 9)); pl.geometry?.materials = [colorMat(sd < 0 ? 0xFF4F8B : 0x3CC8FF, rough: 0.35)]; pl.position = SCNVector3(sd * (ROAD_W + 2), 4.5, 0); gate.addChildNode(pl)
      let top = SCNNode(geometry: SCNSphere(radius: 1)); top.geometry?.materials = [colorMat(0xFFD21E, rough: 0.25, emission: 0x553300)]; top.position = SCNVector3(sd * (ROAD_W + 2), 9.6, 0); gate.addChildNode(top) }
    let banner = SCNNode(geometry: SCNBox(width: CGFloat(ROAD_W * 2 + 4), height: 2, length: 0.4, chamferRadius: 0.2)); banner.geometry?.materials = [mat(Art.checker, (4, 1), rough: 0.5)]; banner.position = SCNVector3(0, 8.2, 0); gate.addChildNode(banner)
    level.addChildNode(gate)
    // cảnh vật hai bên: gộp để ít lệnh vẽ
    // cảnh vật 2D hai bên: tấm hình đứng quay về hướng xe tới, gộp theo từng hình để ít lệnh vẽ
    var kinds: [(UIImage, CGFloat)] = []
    switch race.tr.def.key {
    case "bien":
      kinds.append((Sprites.palm, 13)); kinds.append((Sprites.watermelon, 5)); kinds.append((Sprites.iceCream, 6)); kinds.append((Sprites.rock, 4))
      kinds.append((Sprites.bush, 4.5)); kinds.append((Sprites.donut, 5)); kinds.append((Sprites.lollipop(0x6EC2FF), 8))
    case "tuyet":
      kinds.append((Sprites.snowPine, 13)); kinds.append((Sprites.snowman, 6)); kinds.append((Sprites.gift(0xFF5C8A, 0xFFD21E), 4)); kinds.append((Sprites.candyCane, 7))
      kinds.append((Sprites.snowPine, 10)); kinds.append((Sprites.gift(0x6EC2FF, 0xFFFFFF), 4)); kinds.append((Sprites.rock, 4))
    case "hoa":
      kinds.append((Sprites.sunflower, 9)); kinds.append((Sprites.tulip(0xFF5C8A), 6)); kinds.append((Sprites.tulip(0xFFC83C), 6)); kinds.append((Sprites.flower, 6))
      kinds.append((Sprites.roundTree(0x6CD47A), 12)); kinds.append((Sprites.bush, 4.5)); kinds.append((Sprites.tulip(0xB99BFF), 6)); kinds.append((Sprites.lollipop(0xFF7FB0), 9))
    case "nam":
      kinds.append((Sprites.mushroom, 9)); kinds.append((Sprites.pine(0x5BC86A), 13)); kinds.append((Sprites.roundTree(0x6CD47A), 12)); kinds.append((Sprites.pumpkin, 5))
      kinds.append((Sprites.rock, 4)); kinds.append((Sprites.bush, 4.5)); kinds.append((Sprites.flower, 6))
    default:
      kinds.append((Sprites.donut, 6)); kinds.append((Sprites.cupcake, 6)); kinds.append((Sprites.iceCream, 7)); kinds.append((Sprites.lollipop(0xFF7FB0), 10))
      kinds.append((Sprites.roundTree(0x6CD47A), 12)); kinds.append((Sprites.bush, 4.5)); kinds.append((Sprites.flower, 6)); kinds.append((Sprites.carrot, 6)); kinds.append((Sprites.lollipop(0xFFD21E), 9))
    }
    var groups = kinds.map { _ in SCNNode() }
    var i = 0
    var s: Float = 5
    while s < tr.L {
      for sd in [-1, 1, -2, 2] {
        i += 1; if (i * 7) % 6 == 0 { continue }
        let ki = (i * 3 + (sd > 0 ? 1 : 0)) % kinds.count
        let side: Float = sd > 0 ? 1 : -1
        let off: Float = abs(sd) == 1 ? FENCE + 3 + Float((i * 13) % 5) : FENCE + 13 + Float((i * 11) % 12)
        let ss = s + (abs(sd) == 2 ? 4 : 0), p = tr.worldPos(ss, side * off), q = tr.sample(ss)
        if tr.cutDist(p) < CUT_W + 5 || tr.nearRoad(p, FENCE + 1) { continue }
        let hm: CGFloat = abs(sd) == 2 ? 1.45 : 1
        let jit = CGFloat(0.85 + Float((i * 7) % 5) * 0.08)
        let h: CGFloat = kinds[ki].1 * hm * jit
        let m = Sprites.plane(kinds[ki].0, h: h); m.position = SCNVector3(p.x, 0, p.y); m.eulerAngles.y = atan2(-q.t.x, -q.t.y) + side * 0.35
        groups[ki].addChildNode(m)
      }
      s += 9
    }
    for gnode in groups { let f = gnode.flattenedClone(); f.castsShadow = false; level.addChildNode(f) }
    groups.removeAll()
    // dây cờ nhỏ hai bên đường
    level.addChildNode(bunting(tr))
    // đồi xa, cầu vồng, mây, bóng bay
    for k in 0..<14 { let a = Float(k) / 14 * .pi * 2, d: Float = 330 + Float(k % 3) * 40, r: Float = 40 + Float((k * 7) % 5) * 12
      let h = SCNNode(geometry: SCNSphere(radius: CGFloat(r))); h.geometry?.materials = [colorMat(theme.hill, rough: 0.9)]
      h.position = SCNVector3(cx.x + cos(a) * d, -r * 0.45, cx.y + sin(a) * d); h.scale = SCNVector3(1.6, 1, 1.6); h.castsShadow = false; level.addChildNode(h) }
    rainbow(at: SCNVector3(cx.x + 60, -6, cx.y - 300), R: 110, w: 3)
    addSun(center: cx)
    level.addChildNode(starGarlands(tr))
    addCrowds(tr)
    addClouds(center: cx, n: 16, r: 260)
    addBalloons(center: tr.sample(0).p, radius: 18, n: 10)
    for q in stride(from: Float(0), to: tr.L, by: tr.L / 6) { let c = tr.worldPos(q + 30, FENCE + 6); if tr.cutDist(c) > 12 && !tr.nearRoad(c, FENCE + 2) { addBalloons(center: c, radius: 4, n: 4) } }
    if tr.hasCut { addShortcut(tr) }
    // xe
    rigs = race.karts.map { k in let r = KartRig(racer: k.racer, kart: k.kart, shadow: quality >= 1); r.root.name = "rig"; level.addChildNode(r.root); return r }
    Ink.style(level)
    if night { addFairyLights(tr); Night.tint(level, 1) }
    // bong bóng vật phẩm
    for _ in race.bubbles {
      let g = SCNNode()
      let bp = Sprites.plane(Sprites.itemBubble, h: 2.6); bp.pivot = SCNMatrix4Identity; let bc = SCNBillboardConstraint(); bp.constraints = [bc]; g.addChildNode(bp); level.addChildNode(g); bubbles.append(g); continue
      let sp = SCNSphere(radius: 1.2); sp.segmentCount = 32
      let m = SCNMaterial(); m.lightingModel = .physicallyBased; m.diffuse.contents = UIColor(red: 0.8, green: 0.93, blue: 1, alpha: 1); m.roughness.contents = 0.6; m.metalness.contents = 0
      m.transparency = 0.5; m.fresnelExponent = 1.0; m.writesToDepthBuffer = false; sp.materials = [m]
      let ball = SCNNode(geometry: sp); ball.castsShadow = false; g.addChildNode(ball)
      let q = SCNNode(geometry: SCNPlane(width: 1.3, height: 1.3)); let qm = SCNMaterial(); qm.diffuse.contents = Art.star; qm.diffuse.contents = Art.star; qm.multiply.contents = Art.c(0xFFD84A); qm.lightingModel = .constant; qm.isDoubleSided = true; q.geometry?.materials = [qm]
      q.constraints = [SCNBillboardConstraint()]; q.castsShadow = false; g.addChildNode(q)
      level.addChildNode(g); bubbles.append(g)
    }
    cam.fieldOfView = 70
    sun.light?.orthographicScale = 34
  }

  private var yawS: [Float] = []
  /// Đường tắt: dải đất băng qua bãi cỏ, hai hàng nấm/đá viền, biển báo ở cửa vào
  private func addShortcut(_ tr: Track) {
    let a = tr.cutA, b = tr.cutB, t = simd_normalize(b - a), n = SIMD2<Float>(-t.y, t.x)
    // kéo dài một chút vào lề đường để nối liền
    let a2 = a - t * 2.5, b2 = b + t * 2.5, len = simd_distance(a2, b2), mid = (a2 + b2) / 2, ang = atan2(-t.x, -t.y)
    let dirt = SCNNode(geometry: SCNPlane(width: CGFloat(CUT_W * 2 + 1.2), height: CGFloat(len)))
    dirt.geometry?.materials = [mat(Art.dirt(theme), (1, CGFloat(len / 10)), rough: 0.8)]
    dirt.eulerAngles = SCNVector3(-Float.pi / 2, ang, 0); dirt.position = SCNVector3(mid.x, 0.05, mid.y); dirt.castsShadow = false
    level.addChildNode(dirt)
    let edge = SCNNode()
    var d: Float = 3
    while d < len - 3 {
      for sd in [Float(-1), 1] {
        let p = a2 + t * d + n * sd * (CUT_W + 1.3)
        let m = Sprites.plane(Int(d / 4) % 2 == 0 ? Sprites.mushroom : Sprites.rock, h: 2.2); m.position = SCNVector3(p.x, 0, p.y); m.eulerAngles.y = ang; edge.addChildNode(m)
      }
      d += 4
    }
    let f = edge.flattenedClone(); f.castsShadow = false; level.addChildNode(f)
    // biển báo trước cửa vào, đứng ở mép đường phía có đường tắt
    for back: Float in [14, 34] {
      let q = tr.sample(tr.cutS0 - back), p = q.p + q.n * tr.cutSide * (FENCE + 1.5)
      let sign = Sprites.plane(Sprites.cutSign(tr.cutSide), h: 5); sign.position = SCNVector3(p.x, 0, p.y); sign.eulerAngles.y = atan2(-q.t.x, -q.t.y)
      level.addChildNode(sign)
    }
  }
  /// Mặt trời cười to trên trời, luôn quay về phía camera
  private func addSun(center: SIMD2<Float>) {
    let pl = SCNNode(geometry: SCNPlane(width: 90, height: 90)); let m = SCNMaterial(); m.diffuse.contents = night ? Sprites.moon : Art.sunFace; m.lightingModel = .constant
    m.writesToDepthBuffer = false; m.isDoubleSided = true; pl.geometry?.materials = [m]; pl.constraints = [SCNBillboardConstraint()]; pl.castsShadow = false
    pl.position = SCNVector3(center.x - 220, 150, center.y - 340); pl.renderingOrder = -5; pl.name = "glow"; level.addChildNode(pl)
    let pl2 = pl.clone(); pl2.position = SCNVector3(center.x + 260, 140, center.y + 320); level.addChildNode(pl2)
  }
  /// Đèn dây lấp lánh hai bên đường (chỉ ban đêm)
  private func addFairyLights(_ tr: Track) {
    let cols: [UInt32] = [0xFFE066, 0xFF8FC0, 0x7FD4FF, 0x9CF0A0, 0xD0A8FF]
    let groups = cols.map { _ in SCNNode() }
    var s: Float = 0; var k = 0
    while s < tr.L {
      for side in [Float(-1), 1] {
        let p = tr.worldPos(s, side * (ROAD_W + 2.4)), q = tr.sample(s)
        if tr.cutDist(p) < CUT_W + 1.5 { continue }
        let d = SCNNode(geometry: SCNPlane(width: 0.9, height: 0.9)); d.position = SCNVector3(p.x, 2.6 + sin(s * 0.8) * 0.3, p.y); d.eulerAngles.y = atan2(-q.t.x, -q.t.y)
        groups[k % cols.count].addChildNode(d); k += 1
      }
      s += 3.5
    }
    for (i, gnode) in groups.enumerated() {
      let m = SCNMaterial(); m.lightingModel = .constant; m.diffuse.contents = Sprites.glowDot; m.multiply.contents = Art.c(cols[i]); m.blendMode = .add; m.writesToDepthBuffer = false; m.isDoubleSided = true
      gnode.enumerateChildNodes { n, _ in n.geometry?.materials = [m] }
      let f = gnode.flattenedClone(); f.name = "glow"; f.castsShadow = false; level.addChildNode(f)
    }
  }
  /// Dây sao giăng ngang đường: cột hai bên, dây võng, sao màu treo
  private func starGarlands(_ tr: Track) -> SCNNode {
    let holder = SCNNode(); let cols: [UInt32] = [0xFFD21E, 0xFF7FB0, 0x6EC2FF, 0x7EE08A, 0xB99BFF, 0xFFA65A]
    let starMats: [SCNMaterial] = cols.map { c in let m = SCNMaterial(); m.diffuse.contents = Art.star; m.multiply.contents = Art.c(c); m.lightingModel = .constant; m.isDoubleSided = true; m.writesToDepthBuffer = true; m.transparencyMode = .aOne; return m }
    let rope = colorMat(0xFFFFFF)
    let star = SCNPlane(width: 2.2, height: 2.2)
    var s: Float = 60; var k = 0
    while s < tr.L - 20 {
      let q = tr.sample(s), ang = atan2(-q.t.x, -q.t.y), W = ROAD_W + 2.6, H: Float = 8.5
      let g = SCNNode(); g.position = SCNVector3(q.p.x, 0, q.p.y); g.eulerAngles.y = ang
      for sd in [Float(-1), 1] { let p = SCNNode(geometry: SCNCylinder(radius: 0.28, height: CGFloat(H))); p.geometry?.materials = [colorMat(cols[(k + 1) % cols.count])]; p.position = SCNVector3(sd * W, H / 2, 0); g.addChildNode(p)
        let b = SCNNode(geometry: SCNSphere(radius: 0.45)); b.geometry?.materials = [colorMat(cols[(k + (sd > 0 ? 2 : 0)) % cols.count])]; b.position = SCNVector3(sd * W, H + 0.3, 0); g.addChildNode(b) }
      let n = 11
      for i in 0...n { let u = Float(i) / Float(n), x = -W + u * 2 * W, sag = 4 * u * (1 - u) * 1.6
        if i < n { let x2 = -W + Float(i + 1) / Float(n) * 2 * W, u2 = Float(i + 1) / Float(n), sag2 = 4 * u2 * (1 - u2) * 1.6
          let seg = SCNNode(geometry: SCNCylinder(radius: 0.07, height: CGFloat(hypot(x2 - x, sag2 - sag)))); seg.geometry?.materials = [rope]
          seg.position = SCNVector3((x + x2) / 2, H - (sag + sag2) / 2, 0); seg.eulerAngles.z = .pi / 2 + atan2(sag - sag2, x2 - x); g.addChildNode(seg) }
        if i > 0 && i < n { let st = SCNNode(geometry: star.copy() as? SCNGeometry); st.geometry?.materials = [starMats[(i + k) % starMats.count]]
          st.position = SCNVector3(x, H - sag - 0.9, 0); st.eulerAngles.z = Float(i % 3 - 1) * 0.25; g.addChildNode(st) }
      }
      holder.addChildNode(g); k += 1; s += tr.L / 11
    }
    let f = holder.flattenedClone(); f.castsShadow = false; f.name = "glow"; return f
  }
  /// Khán giả thú cổ vũ trên khán đài nhỏ hai bên đường: mỗi bạn là một khối gộp, nhún nhảy bằng action
  private func addCrowds(_ tr: Track) {
    let keys = RACERS.map(\.model); var k = 0
    let spots: [Float] = [30] + stride(from: tr.L * 0.12, to: tr.L * 0.95, by: tr.L * 0.1).map { $0 }
    let lean = quality >= 1
    for (si, s0) in spots.enumerated() {
      for sd in [Float(-1), 1] where si == 0 || (si % 2 == 1 ? sd > 0 : sd < 0) {
        let q = tr.sample(s0), ang = atan2(-q.t.x, -q.t.y), off = sd * (FENCE + 5.5)
        do { let c = tr.worldPos(s0, off); if tr.cutDist(c) < 16 || tr.nearRoad(c, FENCE + 2) { continue } }
        let stand = SCNNode(); stand.name = "crowd"; let c = tr.worldPos(s0, off); stand.position = SCNVector3(c.x, 0, c.y); stand.eulerAngles.y = ang + (sd < 0 ? .pi / 2 : -.pi / 2)
        let steps = SCNNode()
        for row in 0..<2 { let b = SCNNode(geometry: SCNBox(width: 15, height: CGFloat(0.9 + Float(row) * 0.9), length: 2.4, chamferRadius: 0.4))
          b.geometry?.materials = [colorMat(row == 0 ? 0xFFFFFF : [0xFFB3CF, 0xB8E2FF, 0xFFE59A][si % 3])]
          b.position = SCNVector3(0, (0.9 + Float(row) * 0.9) / 2, -Float(row) * 2.4); steps.addChildNode(b) }
        let fl = steps.flattenedClone(); fl.castsShadow = lean; stand.addChildNode(fl)
        let per = lean ? (si == 0 ? 6 : 5) : 3
        for row in 0..<2 { for i in 0..<per {
          let one = Sprites.plane(Sprites.fan(keys[k % keys.count]), h: 3.2); k += 1; let fbc = SCNBillboardConstraint(); fbc.freeAxes = .Y; one.constraints = [fbc]
          let fan = SCNNode(); fan.addChildNode(one)
          fan.position = SCNVector3((Float(i) - Float(per - 1) / 2) * (13 / Float(per)), 0.9 + Float(row) * 0.9, -Float(row) * 2.4 + 0.2)
          stand.addChildNode(fan)
          let up = SCNAction.moveBy(x: 0, y: 0.7, z: 0, duration: 0.22); up.timingMode = .easeOut
          let dn = up.reversed(); dn.timingMode = .easeIn
          let wob = SCNAction.sequence([.rotateBy(x: 0, y: 0, z: 0.18, duration: 0.22), .rotateBy(x: 0, y: 0, z: -0.18, duration: 0.22)])
          let hop = SCNAction.group([.sequence([up, dn]), wob])
          fan.runAction(.sequence([.wait(duration: Double.random(in: 0...0.8)), .repeatForever(.sequence([hop, .wait(duration: Double.random(in: 0.15...0.7))]))]))
        } }
        level.addChildNode(stand)
      }
    }
  }
  private func bunting(_ tr: Track) -> SCNNode {
    let holder = SCNNode(); let cols: [UInt32] = [0xFF4F8B, 0xFFD21E, 0x3CC8FF, 0x2ED673, 0x9B5CFF]
    var mats: [SCNMaterial] = cols.map { c in let m = colorMat(c, rough: 0.6); m.isDoubleSided = true; return m }
    var s: Float = 0; var k = 0
    let tri = SCNPyramid(width: 0.9, height: 1.1, length: 0.05)
    while s < tr.L {
      for side in [Float(-1), 1] {
        let p = tr.worldPos(s, side * (ROAD_W + 2.4)); let q = tr.sample(s)
        if tr.cutDist(p) < CUT_W + 9 { continue }
        let post = SCNNode(geometry: SCNCylinder(radius: 0.12, height: 3.2)); post.geometry?.materials = [colorMat(0xFFFFFF)]; post.position = SCNVector3(p.x, 1.6, p.y); holder.addChildNode(post)
        for f in 0..<4 { let pp = tr.worldPos(s + 2 + Float(f) * 1.6, side * (ROAD_W + 2.4))
          let flag = SCNNode(geometry: tri.copy() as? SCNGeometry); flag.geometry?.materials = [mats[(k + f) % mats.count]]
          flag.position = SCNVector3(pp.x, 2.1, pp.y); flag.eulerAngles = SCNVector3(Float.pi, atan2(-q.t.x, -q.t.y), 0); holder.addChildNode(flag) }
        k += 1
      }
      s += 9
    }
    mats.removeAll()
    let f = holder.flattenedClone(); f.castsShadow = false; return f
  }
  private func rainbow(at p: SCNVector3, R: CGFloat, w: CGFloat) {
    let g = SCNNode(); g.position = p
    for (i, c) in [0xFF3B5C, 0xFF8C1A, 0xFFD60A, 0x2ECC71, 0x1E90FF, 0x8A4FFF].enumerated() {
      let t = SCNTube(innerRadius: R - CGFloat(i + 1) * w, outerRadius: R - CGFloat(i) * w, height: 1); let m = SCNMaterial(); m.lightingModel = .constant
      m.diffuse.contents = Art.c(UInt32(c)); t.materials = [m]
      let n = SCNNode(geometry: t); n.eulerAngles.x = .pi / 2; n.castsShadow = false; g.addChildNode(n)
    }
    g.enumerateHierarchy { n, _ in n.geometry?.firstMaterial?.fillMode = .fill }
    level.addChildNode(g)
  }
  private func addClouds(center: SIMD2<Float>, n: Int, r: Float) {
    for i in 0..<n {
      let a = Float(i) / Float(n) * .pi * 2 + 0.3, d = r + Float(i % 3) * 40
      let pl = SCNNode(geometry: SCNPlane(width: CGFloat(40 + (i % 4) * 14), height: CGFloat(20 + (i % 4) * 7)))
      let m = SCNMaterial(); m.diffuse.contents = Art.cloud; m.lightingModel = .constant; m.writesToDepthBuffer = false; m.isDoubleSided = true
      m.emission.contents = UIColor(white: 0.25, alpha: 1)
      pl.geometry?.materials = [m]; pl.constraints = [SCNBillboardConstraint()]; pl.castsShadow = false
      pl.position = SCNVector3(center.x + cos(a) * d, 55 + Float(i % 4) * 14, center.y + sin(a) * d)
      level.addChildNode(pl); clouds.append(pl)
    }
  }
  private func addBalloons(center: SIMD2<Float>, radius: Float, n: Int) {
    let cols: [UInt32] = [0xFF4F8B, 0xFFD21E, 0x3CC8FF, 0x2ED673, 0x9B5CFF, 0xFF8A1E]
    for i in 0..<n {
      let a = Float(i) * 2.4, d = radius * (0.6 + Float(i % 3) * 0.2)
      let b = SCNNode(); let sp = SCNSphere(radius: 1.1); sp.segmentCount = 28
      let m = colorMat(cols[i % cols.count]); sp.materials = [m]
      let ball = SCNNode(geometry: sp); ball.scale = SCNVector3(1, 1.2, 1); b.addChildNode(ball)
      let str = SCNNode(geometry: SCNCylinder(radius: 0.03, height: 3)); str.geometry?.materials = [colorMat(0xFFFFFF)]; str.position = SCNVector3(0, -2.6, 0); b.addChildNode(str)
      b.position = SCNVector3(center.x + cos(a) * d, 9 + Float(i % 4) * 2.5, center.y + sin(a) * d)
      level.addChildNode(b); balloons.append((b, Float(i)))
    }
  }

  // ---------- hiệu ứng tức thời ----------
  func burstAt(_ p: SCNVector3, _ ps: SCNParticleSystem) { if OFF.contains("fx") { return }; scene.addParticleSystem(ps, transform: SCNMatrix4MakeTranslation(p.x, p.y, p.z)) }
  func shockwave(_ p: SCNVector3, color: UIColor, size: CGFloat = 8, dur: TimeInterval = 0.45) {
    let pl = SCNNode(geometry: SCNPlane(width: 1, height: 1)); let m = SCNMaterial(); m.diffuse.contents = Art.ring; m.lightingModel = .constant
    m.blendMode = .alpha; m.transparency = 0.75; m.writesToDepthBuffer = false; m.isDoubleSided = true; m.multiply.contents = color; pl.geometry?.materials = [m]; pl.castsShadow = false
    pl.position = p; pl.eulerAngles.x = -.pi / 2; level.addChildNode(pl)
    pl.runAction(.sequence([.group([.scale(to: size, duration: dur), .fadeOut(duration: dur)]), .removeFromParentNode()]))
  }
  private func kp(_ k: Kart, y: Float) -> SCNVector3 { let w = race!.pos(k); return SCNVector3(w.x, y, w.y) }

  func handle(_ e: RaceEvent) {
    guard let race, e.id >= 0, e.id < race.karts.count else { return }
    let k = race.karts[e.id], p = kp(k, y: 1.6)
    switch e.type {
    case "pop":
      burstAt(p, FX.burst(Art.dot, UIColor(red: 0.7, green: 0.9, blue: 1, alpha: 1), count: 26, speed: 9, life: 0.45, size: 0.35))
      burstAt(p, FX.burst(Art.star, Art.c(0xFFD21E), count: 10, speed: 7, life: 0.7, size: 0.5, spin: true))
    case "turbo", "miniturbo":
      if k.human { shake = max(shake, 0.25) }
      shockwave(kp(k, y: 0.3), color: Art.c(0xFF9A2E), size: e.type == "turbo" ? 9 : 6)
      burstAt(kp(k, y: 0.8), FX.burst(Art.spark, Art.c(0xFFB43C), count: 30, speed: 14, life: 0.35, size: 0.2, stretch: 0.06))
    case "splash":
      burstAt(p, FX.burst(Art.drop, Art.c(0x4AA8FF), count: 40, speed: 10, life: 0.8, size: 0.35, additive: false, gravity: -18))
      shockwave(kp(k, y: 0.3), color: Art.c(0x4AA8FF), size: 7)
      if k.human { shake = 0.5 }
    case "stuck":
      burstAt(kp(k, y: 0.6), FX.burst(Art.dot, Art.c(0x3CD070), count: 30, speed: 6, life: 0.7, size: 0.5, additive: false, gravity: -12))
      if k.human { shake = 0.4 }
    case "boing":
      shockwave(kp(k, y: 1.2), color: Art.c(0x8FD8FF), size: 7)
      burstAt(p, FX.burst(Art.star, .white, count: 14, speed: 8, life: 0.5, size: 0.45, spin: true))
    case "rainCast": break
    case "achoo": burstAt(kp(k, y: 3), FX.burst(Art.dot, UIColor(white: 1, alpha: 1), count: 18, speed: 5, life: 0.6, size: 0.6, additive: false))
    case "spring":
      shockwave(kp(k, y: 0.15), color: Art.c(0x9FD8FF), size: 7)
      burstAt(kp(k, y: 0.3), FX.burst(Art.smoke, UIColor(white: 1, alpha: 0.6), count: 12, speed: 6, life: 0.6, size: 0.7, additive: false))
    case "magnet": burstAt(kp(k, y: 3.6), FX.burst(Art.spark, Art.c(0xFF5050), count: 24, speed: 10, life: 0.4, size: 0.2, stretch: 0.05))
    case "giant":
      shockwave(kp(k, y: 0.3), color: Art.c(0xFFD84A), size: 11, dur: 0.6)
      burstAt(kp(k, y: 2), FX.burst(Art.star, Art.c(0xFFD84A), count: 18, speed: 10, life: 0.8, size: 0.55, spin: true))
      if k.human { shake = 0.4 }
    case "squashed":
      burstAt(kp(k, y: 0.5), FX.burst(Art.star, .white, count: 16, speed: 8, life: 0.6, size: 0.5, spin: true)); shockwave(kp(k, y: 0.3), color: .white, size: 6)
    case "confetti":
      burstAt(kp(k, y: 3), FX.burst(Art.square, .white, count: 45, speed: 11, life: 1.3, size: 0.3, additive: false, gravity: -9, colorVar: SCNVector4(1, 0.4, 0.3, 0), spin: true))
      shockwave(kp(k, y: 0.3), color: Art.c(0xFF4F8B), size: 8)
    case "frozen":
      shockwave(kp(k, y: 0.3), color: Art.c(0x9FE0FF), size: 8)
      burstAt(kp(k, y: 2), FX.burst(Art.star, Art.c(0xC8F0FF), count: 26, speed: 7, life: 0.9, size: 0.5, spin: true))
    case "burnt":
      burstAt(kp(k, y: 1.2), FX.burst(Art.dot, Art.c(0xFF6A2E), count: 34, speed: 9, life: 0.7, size: 0.55, gravity: 4, colorVar: SCNVector4(0.1, 0.25, 0, 0)))
      burstAt(kp(k, y: 1.2), FX.burst(Art.smoke, UIColor(white: 0.85, alpha: 0.7), count: 10, speed: 4, life: 0.9, size: 1.0))
    case "thunder": shockwave(kp(k, y: 0.3), color: Art.c(0xFFE14B), size: 7, dur: 0.5)
    case "zapped":
      burstAt(kp(k, y: 4), FX.burst(Art.spark, Art.c(0xFFE14B), count: 18, speed: 14, life: 0.35, size: 0.3, stretch: 0.08))
      shockwave(kp(k, y: 0.3), color: Art.c(0xFFE14B), size: 5)
    case "timestop": shockwave(kp(k, y: 0.3), color: Art.c(0xC9A8FF), size: 8, dur: 0.6)
    case "stopped": burstAt(kp(k, y: 3.4), FX.burst(Art.ring, Art.c(0xC9A8FF), count: 6, speed: 2, life: 0.9, size: 1.2))
    case "rocket": shockwave(kp(k, y: 0.3), color: Art.c(0xFF8FC0), size: 6)
    case "tornado", "whirled": burstAt(kp(k, y: 1.5), FX.burst(Art.smoke, UIColor(white: 0.9, alpha: 0.6), count: 8, speed: 5, life: 0.7, size: 0.8, spin: true))
    case "bomb":
      do { let rc = race; let bk = rc.karts[e.id], w = rc.tr.worldPos(bk.s + 22, bk.x); let bp = SCNVector3(w.x, 1, w.y)
        shockwave(bp, color: Art.c(0xFF7A33), size: 10, dur: 0.6)
        burstAt(bp, FX.burst(Art.square, .white, count: 30, speed: 9, life: 1.0, size: 0.4, gravity: -9, colorVar: SCNVector4(1, 0.4, 0.3, 0), spin: true))
        burstAt(bp, FX.burst(Art.star, Art.c(0xFFD21E), count: 20, speed: 12, life: 0.8, size: 0.7, spin: true)) }
    case "blasted": burstAt(kp(k, y: 2), FX.burst(Art.star, .white, count: 14, speed: 8, life: 0.6, size: 0.5, spin: true))
    case "ghost": burstAt(kp(k, y: 1.5), FX.burst(Art.smoke, UIColor(white: 1, alpha: 0.8), count: 18, speed: 5, life: 0.8, size: 1.2))
    case "rainbow": burstAt(kp(k, y: 2), FX.burst(Art.heart, .white, count: 26, speed: 8, life: 1.0, size: 0.6, colorVar: SCNVector4(1, 0.5, 0.4, 0)))
    case "stung": burstAt(kp(k, y: 2.5), FX.burst(Art.dot, Art.c(0xFFC800), count: 24, speed: 6, life: 0.8, size: 0.35))
    case "confused": burstAt(kp(k, y: 3.2), FX.burst(Art.square, .white, count: 26, speed: 5, life: 1.0, size: 0.28, additive: false, gravity: -6, colorVar: SCNVector4(1, 0.4, 0.3, 0), spin: true))
    case "snailed": burstAt(kp(k, y: 1), FX.burst(Art.dot, Art.c(0xA0F0A0), count: 20, speed: 4, life: 0.8, size: 0.5, additive: false))
    case "throw", "drop", "shield": burstAt(kp(k, y: 1.5), FX.burst(Art.star, .white, count: 10, speed: 5, life: 0.4, size: 0.35, spin: true))
    case "finish":
      burstAt(kp(k, y: 3), FX.burst(Art.heart, Art.c(0xFF5A9A), count: 24, speed: 7, life: 1.4, size: 0.7, additive: false, gravity: 2))
      if k.human { burstAt(kp(k, y: 4), FX.burst(Art.square, .white, count: 120, speed: 18, life: 2.0, size: 0.35, additive: false, gravity: -8, colorVar: SCNVector4(1, 0.4, 0.3, 0), spin: true)) }
    case "bump": if k.human { shake = max(shake, 0.12) }
    default: break
    }
  }

  // ---------- cập nhật mỗi khung ----------
  func update(_ dt: Float, events: [RaceEvent]) {
    t += dt
    for (b, ph) in balloons { b.position.y += sin(t * 1.4 + ph) * 0.004; b.eulerAngles.z = sin(t * 0.9 + ph) * 0.08 }
    for c in lineupCritters { c.update(dt, speed: 0) }
    if mode == 0, let r = showRig {
      r.lean.position.y = abs(sin(t * 3)) * 0.12; r.lean.eulerAngles.z = sin(t * 1.5) * 0.04
      return
    }
    guard let race else { return }
    for e in events { handle(e) }
    let tr = race.tr
    for (i, k) in race.karts.enumerated() {
      let r = rigs[i], q = race.frame(k), w = q.p + q.n * k.x
      let jp: Float = k.jumpT > 0 ? sin((1 - k.jumpT / 1.1) * .pi) * 3.2 : 0
      r.root.position = SCNVector3(w.x, jp, w.y)
      // hướng xe xoay mượt (khi rẽ vào/ra đường tắt không bị giật)
      let want = atan2(-q.t.x, -q.t.y)
      if i >= yawS.count { yawS.append(want) }
      var dy = want - yawS[i]; while dy > .pi { dy -= 2 * .pi }; while dy < -.pi { dy += 2 * .pi }
      yawS[i] += dy * min(1, dt * (k.cutU >= 0 || abs(dy) > 0.6 ? 7 : 30))
      r.root.eulerAngles.y = yawS[i] - k.yaw
      let big: Float = k.bigT > 0 ? 1.75 : (k.tinyT > 0 ? 0.6 : 1); r.scl += (big - r.scl) * min(1, dt * 6); r.root.scale = SCNVector3(r.scl, r.scl, r.scl)
      let off = k.cutU >= 0 || abs(k.x) > ROAD_W + 0.3
      r.body.position.y = off ? abs(sin(t * 40 + Float(i))) * 0.1 : abs(sin(t * 22 + Float(i))) * 0.03
      let spinning = k.spinT > 0
      r.lean.eulerAngles.z = spinning ? sin(t * 18) * 0.5 : (k.drift != 0 ? -k.drift * 0.16 : -k.steer * 0.08)
      r.setFrame(k.drift != 0 ? Int(k.drift) : (k.steer > 0.35 ? 1 : k.steer < -0.35 ? -1 : 0))
      let sq = 1 + sin(t * 14 + Float(i)) * 0.035 * min(1, k.v / 20) + (k.finished ? abs(sin(t * 8)) * 0.08 : 0)
      r.lean.scale = SCNVector3(1 / sqrt(sq), sq, 1)
      let boosting = k.boostT > 0 || k.magT > 0
      for f in r.flames { f.birthRate = boosting && !OFF.contains("fx") ? 90 : 0 }
      let lvlCol: [UIColor] = [.white, Art.c(0x9CD8FF), Art.c(0xFFC27A), Art.c(0xE3B2FF)]
      for s in r.sparks { s.birthRate = k.drift != 0 && !OFF.contains("fx") ? CGFloat(10 + k.level * 18) : 0; s.particleColor = lvlCol[k.level] }
      r.smoke.birthRate = (k.drift != 0 || (off && k.v > 8)) && !OFF.contains("fx") ? 9 : 0
      r.smoke.particleColor = off ? Art.c(0xC8B48C, 0.7) : UIColor(white: 1, alpha: 0.45)
      r.shield.isHidden = !k.shield; if k.shield { r.shield.eulerAngles.y = t; let pz = 1 + sin(t * 6) * 0.03; r.shield.scale = SCNVector3(pz, pz, pz) }
      r.magnet.isHidden = k.magT <= 0; if k.magT > 0 { r.magnet.eulerAngles.y = sin(t * 8) * 0.4 }
      r.rainCloud.isHidden = k.rainT <= 0
      r.ice.isHidden = k.frozenT <= 0
      r.sprite.opacity = CGFloat(k.invisT > 0 ? 0.35 + abs(sin(t * 6)) * 0.2 : (k.stopT > 0 ? 0.75 : 1))
      r.trail.birthRate = k.rainbowT > 0 && !OFF.contains("fx") ? 70 : 0
      r.stars.isHidden = !(k.spinT > 0 || k.slowT > 0 || k.snailT > 0 || k.stopT > 0); if !r.stars.isHidden { r.stars.eulerAngles.y = t * 6 }
    }
    for (i, b) in race.bubbles.enumerated() where i < bubbles.count {
      let n = bubbles[i], w = tr.worldPos(b.s, b.x)
      n.isHidden = b.t > 0; n.position = SCNVector3(w.x, 1.6 + sin(t * 3 + Float(i)) * 0.25, w.y); n.eulerAngles.y = t * 2
    }
    // bóng nước
    while shotNodes.count < race.shots.count {
      let g = SCNNode(geometry: SCNSphere(radius: 0.7)); let m = colorMat(0x6EC2FF); g.geometry?.materials = [m]
      let trail = FX.base(Art.drop, Art.c(0x8CC8FF), additive: false); trail.birthRate = 40; trail.particleLifeSpan = 0.4; trail.particleSize = 0.2; trail.particleVelocity = 1; trail.spreadingAngle = 180
      g.addParticleSystem(trail); level.addChildNode(g); shotNodes.append(g)
    }
    for (i, g) in shotNodes.enumerated() {
      guard i < race.shots.count else { g.isHidden = true; continue }
      let sh = race.shots[i], w = tr.worldPos(sh.s, sh.x); g.isHidden = false
      g.position = SCNVector3(w.x, 1.3 + sin((2.6 - sh.life) * 8) * 0.35, w.y); g.eulerAngles.x += dt * 10
      g.geometry?.firstMaterial?.diffuse.contents = sh.kind == 1 ? Art.c(0xFF6A2E) : Art.c(0x6EC2FF)
    }
    // kẹo dẻo
    while hazNodes.count < race.hazards.count {
      let jb = JellyBlob(); let g = jb.root; g.scale = SCNVector3(1.1, 1.1, 1.1); level.addChildNode(g); hazNodes.append(g); hazAnims.append(jb)
    }
    for (i, g) in hazNodes.enumerated() {
      guard i < race.hazards.count else { g.isHidden = true; continue }
      let h = race.hazards[i], w = tr.worldPos(h.s, h.x); g.isHidden = false; g.position = SCNVector3(w.x, 0.05, w.y)
    }
    for a in hazAnims { a.update(dt) }
    // ốc sên bay
    while snailNodes.count < race.snails.count { let g = makeSnail(); level.addChildNode(g); snailNodes.append(g) }
    for (i, g) in snailNodes.enumerated() {
      guard i < race.snails.count else { g.isHidden = true; continue }
      let sn = race.snails[i], tk = race.karts[sn.target], ok = race.karts[sn.owner]
      let tw = race.pos(tk), ow = race.pos(ok), u = min(1, sn.t / 0.9)
      g.isHidden = false; g.position = SCNVector3(ow.x + (tw.x - ow.x) * u, 4.2 + sin(u * .pi) * 5, ow.y + (tw.y - ow.y) * u)
      g.eulerAngles.y = u < 1 ? t * 8 : atan2(-tr.sample(tk.s).t.x, -tr.sample(tk.s).t.y)
    }
    for c in clouds { c.position.x += dt * 1.2 }
    updateCamera(dt)
  }
  private var hazAnims: [JellyBlob] = []
  private func makeSnail() -> SCNNode {
    let g = SCNNode()
    let shell = SCNNode(geometry: SCNTorus(ringRadius: 0.4, pipeRadius: 0.28)); shell.geometry?.materials = [colorMat(0xFFA05A, rough: 0.35)]; shell.eulerAngles.z = .pi / 2; shell.position = SCNVector3(0, 0.6, 0.1); g.addChildNode(shell)
    let body = SCNNode(geometry: SCNCapsule(capRadius: 0.25, height: 1.6)); body.geometry?.materials = [colorMat(0x9BE6A0, rough: 0.5)]; body.eulerAngles.x = .pi / 2; body.position = SCNVector3(0, 0.2, 0); g.addChildNode(body)
    for sd in [Float(-1), 1] { let e = SCNNode(geometry: SCNSphere(radius: 0.12)); e.geometry?.materials = [colorMat(0x222233)]; e.position = SCNVector3(sd * 0.14, 0.75, -0.7); g.addChildNode(e) }
    g.scale = SCNVector3(1.6, 1.6, 1.6); return g
  }

  private func updateCamera(_ dt: Float) {
    guard let race else { return }
    let tr = race.tr, P = race.player
    let back = race.frame(P, -7.5), ahead = race.frame(P, 10)
    let fast = P.boostT > 0 || P.magT > 0
    let h: Float = 3.6 + (P.bigT > 0 ? 1.8 : 0) + (P.jumpT > 0 ? 1.2 : 0)
    let side: Float = P.drift * 1.6
    var target = SIMD3<Float>(back.p.x + back.n.x * (P.x * 0.8 - side), h, back.p.y + back.n.y * (P.x * 0.8 - side))
    if fast { target += SIMD3<Float>(-ahead.t.x, 0.2, -ahead.t.y) * 1.2 }
    if camPos == nil { camPos = target }
    camPos! += (target - camPos!) * (1 - pow(0.002, dt))
    shake = max(0, shake - dt)
    let sh = shake * 0.3
    let jitter = SIMD3<Float>(Float.random(in: -0.5...0.5), Float.random(in: -0.5...0.5), 0) * sh
    let cp = camPos! + jitter
    camNode.position = SCNVector3(cp.x, cp.y, cp.z)
    // luôn lấy trục đứng cố định làm hướng lên: không bao giờ bị nghiêng dần
    camNode.look(at: SCNVector3(ahead.p.x + ahead.n.x * P.x * 0.6, 1.4, ahead.p.y + ahead.n.y * P.x * 0.6), up: SCNVector3(0, 1, 0), localFront: SCNVector3(0, 0, -1))
    roll += ((P.drift != 0 ? -P.drift * 0.03 : -P.steer * 0.01) - roll) * min(1, dt * 4)
    eye.eulerAngles = SCNVector3(0, 0, roll)
    let fov: Float = ((fast ? 80 : 66 + max(0, P.v - 20) * 0.35) + (P.bigT > 0 ? 6 : 0)) * (wide ? 0.66 : 1)
    cam.fieldOfView += CGFloat((fov - Float(cam.fieldOfView)) * min(1, dt * 4))
    let sp = max(0, min(1, (P.v - 26) / 14))
    cam.motionBlurIntensity = 0; cam.colorFringeStrength = 0
    cam.bloomIntensity = 0
    speedLines.birthRate = OFF.contains("sl") ? 0 : CGFloat(sp * 12 + (fast ? 45 : 0))
    // bóng đổ đi theo người chơi
    let pw = race.pos(P)
    sun.position = SCNVector3(pw.x + 20, 40, pw.y + 14)
  }

  func project(_ id: Int, in view: SCNView, y: Float = 3.4) -> CGPoint? {
    guard let race, id < race.karts.count else { return nil }
    let k = race.karts[id], w = race.pos(k)
    let p = view.projectPoint(SCNVector3(w.x, y, w.y))
    if p.z < 0 || p.z > 1 { return nil }
    return CGPoint(x: CGFloat(p.x), y: CGFloat(p.y))
  }
}


/// Kiểu hình thử: viền đậm (vỏ lộn ngược đẩy theo pháp tuyến) và tô màu phẳng
enum Ink {
  static var mats: [Int: SCNMaterial] = [:]
  static func mat(_ w: Float) -> SCNMaterial {
    let key = Int(w * 100000); if let m = mats[key] { return m }
    let m = SCNMaterial(); m.lightingModel = .constant; m.diffuse.contents = Art.c(0x3C2850); m.cullMode = .front; m.writesToDepthBuffer = true
    m.shaderModifiers = [.geometry: "#pragma arguments\nfloat ink;\n#pragma body\n_geometry.position.xyz += _geometry.normal * ink;"]
    m.setValue(NSNumber(value: w), forKey: "ink"); mats[key] = m; return m
  }
  static func add(_ root: SCNNode, _ w: Float) {
    var targets: [SCNNode] = []
    root.enumerateHierarchy { n, _ in
      guard let g = n.geometry, !(g is SCNPlane), n.particleSystems == nil, n.name != "ink" else { return }
      if let f = g.firstMaterial, f.transparency < 0.95 || f.lightingModel == .constant { return }
      targets.append(n)
    }
    for n in targets { guard let g = n.geometry?.copy() as? SCNGeometry else { continue }
      g.materials = [mat(w)]; let h = SCNNode(geometry: g); h.name = "ink"; h.castsShadow = false; n.addChildNode(h) }
  }
  static func style(_ root: SCNNode) {
    guard STYLE_TOON || STYLE_FLAT else { return }
    var seen = Set<ObjectIdentifier>()
    root.enumerateHierarchy { n, _ in
      guard let g = n.geometry else { return }
      for m in g.materials where !seen.contains(ObjectIdentifier(m)) {
        seen.insert(ObjectIdentifier(m))
        if m.lightingModel == .constant { continue }
        m.lightingModel = STYLE_FLAT ? .constant : .lambert
      }
    }
  }
}


/// Ban đêm: phủ màu xanh tím lên cảnh; thú, xe, khán giả sáng hơn; đèn và trăng giữ nguyên
enum Night {
  static func tint(_ n: SCNNode, _ level: Int) {
    var lv = level
    if n.name == "glow" { return }
    if n.name == "rig" || n.name == "crowd" { lv = 2 }
    if let g = n.geometry {
      for m in g.materials where m.blendMode != .add {
        m.multiply.contents = lv == 2 ? UIColor(red: 0.86, green: 0.86, blue: 1, alpha: 1) : UIColor(red: 0.5, green: 0.52, blue: 0.82, alpha: 1)
      }
    }
    for c in n.childNodes { tint(c, lv) }
  }
}
