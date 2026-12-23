// Đọc mô hình .tckm (chuyển từ GLB CC0 của Kenney/Quaternius) thành node SceneKit.
import SceneKit
import UIKit

final class ModelLib {
  static let shared = ModelLib()
  private var cache: [String: SCNNode] = [:]
  private var animCache: [String: AnimalAnims] = [:]
  struct AnimalAnims { let idle: (Int, Int, Float); let win: (Int, Int, Float); let hit: (Int, Int, Float) }

  private struct Header: Decodable {
    struct Mat: Decodable { let color: [Float]; let tex: Int?; let unlit: Bool? }
    struct Frame: Decodable { let pos: Int; let nrm: Int }
    struct Prim: Decodable { let mat: Int; let vcount: Int; let icount: Int; let pos: Int; let nrm: Int; let uv: Int?; let idx: Int; let frames: [Frame]? }
    struct Part: Decodable { let name: String; let pivot: [Float]; let prims: [Prim] }
    struct Img: Decodable { let off: Int; let len: Int }
    struct Anim: Decodable { let first: Int; let n: Int; let dur: Float }
    let kind: String; let mats: [Mat]; let parts: [Part]; let images: [Img]; let anims: [String: Anim]?
  }

  /// Node gốc của mô hình (bản sao dùng chung hình học). Thú có morpher với các khung hoạt ảnh.
  func node(_ name: String) -> SCNNode {
    if let n = cache[name] { return clone(n) }
    guard let url = Bundle.main.url(forResource: name, withExtension: "tckm", subdirectory: "models") ?? Bundle.main.url(forResource: name, withExtension: "tckm"),
          let data = try? Data(contentsOf: url), data.count > 12 else { return placeholder() }
    let jlen = Int(data.subdata(in: 4..<8).withUnsafeBytes { $0.load(as: UInt32.self) })
    guard let h = try? JSONDecoder().decode(Header.self, from: data.subdata(in: 12..<(12 + jlen))) else { return placeholder() }
    let bin = data.subdata(in: (12 + jlen)..<data.count)
    let images: [UIImage?] = h.images.map { UIImage(data: bin.subdata(in: $0.off..<($0.off + $0.len))) }
    let mats: [SCNMaterial] = h.mats.map { m in
      let mt = SCNMaterial()
      mt.lightingModel = (m.unlit ?? false) ? .constant : .physicallyBased
      if let t = m.tex, t < images.count, let img = images[t] { mt.diffuse.contents = img; mt.diffuse.magnificationFilter = .nearest; mt.diffuse.minificationFilter = .linear }
      else { mt.diffuse.contents = UIColor(red: CGFloat(m.color[0]), green: CGFloat(m.color[1]), blue: CGFloat(m.color[2]), alpha: 1) }
      mt.roughness.contents = 0.85; mt.metalness.contents = 0.0
      return mt
    }
    func floats(_ off: Int, _ n: Int) -> Data { bin.subdata(in: off..<(off + n * 4)) }
    let root = SCNNode(); root.name = name
    for part in h.parts {
      let pn = SCNNode(); pn.name = part.name
      pn.position = SCNVector3(part.pivot[0], part.pivot[1], part.pivot[2])
      // gộp các primitive của một phần thành một geometry nhiều element
      var elements: [SCNGeometryElement] = [], emats: [SCNMaterial] = []
      // morph: cần một geometry duy nhất cho phần → nối các primitive
      var posData = Data(), nrmData = Data(), uvData = Data(); var vbase = 0
      var frameP: [Data] = [], frameN: [Data] = []
      let nFrames = part.prims.first?.frames?.count ?? 0
      if nFrames > 0 { frameP = Array(repeating: Data(), count: nFrames); frameN = Array(repeating: Data(), count: nFrames) }
      for p in part.prims {
        posData.append(floats(p.pos, p.vcount * 3)); nrmData.append(floats(p.nrm, p.vcount * 3))
        if let u = p.uv { uvData.append(floats(u, p.vcount * 2)) } else { uvData.append(Data(count: p.vcount * 8)) }
        if let fr = p.frames { for (fi, f) in fr.enumerated() { frameP[fi].append(floats(f.pos, p.vcount * 3)); frameN[fi].append(floats(f.nrm, p.vcount * 3)) } }
        var idx = [UInt32](repeating: 0, count: p.icount)
        bin.subdata(in: p.idx..<(p.idx + p.icount * 4)).withUnsafeBytes { raw in let s = raw.bindMemory(to: UInt32.self); for i in 0..<p.icount { idx[i] = s[i] + UInt32(vbase) } }
        elements.append(SCNGeometryElement(indices: idx, primitiveType: .triangles))
        emats.append(mats[min(p.mat, mats.count - 1)])
        vbase += p.vcount
      }
      let vc = vbase
      let mk: (Data, SCNGeometrySource.Semantic, Int) -> SCNGeometrySource = { d, sem, c in
        SCNGeometrySource(data: d, semantic: sem, vectorCount: vc, usesFloatComponents: true, componentsPerVector: c, bytesPerComponent: 4, dataOffset: 0, dataStride: c * 4) }
      let geo = SCNGeometry(sources: [mk(posData, .vertex, 3), mk(nrmData, .normal, 3), mk(uvData, .texcoord, 2)], elements: elements)
      geo.materials = emats
      let gn = SCNNode(geometry: geo); gn.name = part.name + "_geo"
      gn.castsShadow = true
      if nFrames > 0 {
        let m = SCNMorpher(); m.calculationMode = .normalized; m.unifiesNormals = false
        m.targets = (0..<nFrames).map { fi in SCNGeometry(sources: [mk(frameP[fi], .vertex, 3), mk(frameN[fi], .normal, 3)], elements: elements) }
        gn.morpher = m
      }
      pn.addChildNode(gn)
      root.addChildNode(pn)
    }
    if let a = h.anims, let i = a["idle"], let w = a["win"], let ht = a["hit"] {
      animCache[name] = AnimalAnims(idle: (i.first, i.n, i.dur), win: (w.first, w.n, w.dur), hit: (ht.first, ht.n, ht.dur))
    }
    cache[name] = root
    return clone(root)
  }
  func anims(_ name: String) -> AnimalAnims? { animCache[name] }

  /// sao chép node; morpher phải là bản riêng (trọng số riêng cho từng xe)
  private func clone(_ n: SCNNode) -> SCNNode {
    let c = n.clone()
    c.enumerateHierarchy { node, _ in
      if let m = node.morpher { let nm = SCNMorpher(); nm.targets = m.targets; nm.calculationMode = .normalized; nm.unifiesNormals = false; node.morpher = nm }
    }
    return c
  }
  private func placeholder() -> SCNNode { SCNNode(geometry: SCNSphere(radius: 0.5)) }
}

/// Chạy hoạt ảnh nướng sẵn bằng trọng số morph (khung k và k+1 pha trộn).
final class MorphAnimator {
  let node: SCNNode; let a: ModelLib.AnimalAnims
  var clip: Int = 0; var t: Float = 0 // 0 idle 1 win 2 hit
  private var last: [Int] = []
  init?(_ root: SCNNode, name: String) {
    guard let a = ModelLib.shared.anims(name) else { return nil }
    var found: SCNNode?; root.enumerateHierarchy { n, stop in if n.morpher != nil { found = n; stop.pointee = true } }
    guard let f = found else { return nil }
    node = f; self.a = a
  }
  func play(_ c: Int) { if c != clip { clip = c; t = 0 } }
  func update(_ dt: Float) {
    let (first, n, dur) = clip == 1 ? a.win : clip == 2 ? a.hit : a.idle
    t += dt
    let ph = (t / max(0.2, dur)).truncatingRemainder(dividingBy: 1) * Float(n)
    let i0 = Int(ph) % n, i1 = (i0 + 1) % n, f = ph - Float(Int(ph))
    guard let m = node.morpher else { return }
    for k in last { m.setWeight(0, forTargetAt: k) }
    m.setWeight(CGFloat(1 - f), forTargetAt: first + i0)
    m.setWeight(CGFloat(f), forTargetAt: first + i1)
    last = [first + i0, first + i1]
  }
}
