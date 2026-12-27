import UIKit

// MARK: - Drawing helpers (top-left origin, y down — same as the Android version)

func C(_ v: UInt32) -> UIColor {
    UIColor(red: CGFloat((v >> 16) & 0xFF) / 255, green: CGFloat((v >> 8) & 0xFF) / 255,
            blue: CGFloat(v & 0xFF) / 255, alpha: CGFloat((v >> 24) & 0xFF) / 255)
}

func R(_ l: CGFloat, _ t: CGFloat, _ r: CGFloat, _ b: CGFloat) -> CGRect {
    CGRect(x: l, y: t, width: r - l, height: b - t)
}

func circlePath(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat) -> CGPath {
    CGPath(ellipseIn: CGRect(x: x - r, y: y - r, width: 2 * r, height: 2 * r), transform: nil)
}

func ovalPath(_ r: CGRect) -> CGPath { CGPath(ellipseIn: r, transform: nil) }

func rrectPath(_ r: CGRect, _ rad: CGFloat) -> CGPath {
    let k = max(0, min(rad, r.width / 2 - 0.01, r.height / 2 - 0.01))
    return CGPath(roundedRect: r, cornerWidth: k, cornerHeight: k, transform: nil)
}

func linePath(_ x0: CGFloat, _ y0: CGFloat, _ x1: CGFloat, _ y1: CGFloat) -> CGPath {
    let p = CGMutablePath()
    p.move(to: CGPoint(x: x0, y: y0))
    p.addLine(to: CGPoint(x: x1, y: y1))
    return p
}

/// Arc like Android drawArc: degrees, clockwise from 3 o'clock (y down).
func arcPath(_ r: CGRect, _ start: CGFloat, _ sweep: CGFloat) -> CGPath {
    let p = CGMutablePath()
    let n = 24
    for i in 0...n {
        let a = (start + sweep * CGFloat(i) / CGFloat(n)) * .pi / 180
        let pt = CGPoint(x: r.midX + r.width / 2 * cos(a), y: r.midY + r.height / 2 * sin(a))
        if i == 0 { p.move(to: pt) } else { p.addLine(to: pt) }
    }
    return p
}

func makeGradient(_ cols: [UInt32], _ locs: [CGFloat]?) -> CGGradient {
    let cs = cols.map { C($0).cgColor } as CFArray
    let l = locs ?? (0..<cols.count).map { CGFloat($0) / CGFloat(max(1, cols.count - 1)) }
    return CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: cs, locations: l)!
}

func uiFont(_ size: CGFloat, black: Bool = true) -> UIFont {
    let f = UIFont.systemFont(ofSize: size, weight: black ? .black : .bold)
    if let d = f.fontDescriptor.withDesign(.rounded) { return UIFont(descriptor: d, size: size) }
    return f
}

func textWidth(_ s: String, _ f: UIFont) -> CGFloat {
    (s as NSString).size(withAttributes: [.font: f]).width
}

struct G {
    let c: CGContext

    func fill(_ p: CGPath, _ col: UInt32, evenOdd: Bool = false) {
        c.saveGState()
        c.addPath(p)
        c.setFillColor(C(col).cgColor)
        c.fillPath(using: evenOdd ? .evenOdd : .winding)
        c.restoreGState()
    }

    func stroke(_ p: CGPath, _ col: UInt32, _ w: CGFloat, dash: [CGFloat]? = nil) {
        c.saveGState()
        c.addPath(p)
        c.setStrokeColor(C(col).cgColor)
        c.setLineWidth(w)
        c.setLineJoin(.round)
        c.setLineCap(.round)
        if let d = dash { c.setLineDash(phase: 0, lengths: d) }
        c.strokePath()
        c.restoreGState()
    }

    func lin(_ p: CGPath, _ x0: CGFloat, _ y0: CGFloat, _ x1: CGFloat, _ y1: CGFloat,
             _ cols: [UInt32], _ locs: [CGFloat]? = nil, evenOdd: Bool = false) {
        c.saveGState()
        c.addPath(p)
        c.clip(using: evenOdd ? .evenOdd : .winding)
        c.drawLinearGradient(makeGradient(cols, locs), start: CGPoint(x: x0, y: y0), end: CGPoint(x: x1, y: y1),
                             options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])
        c.restoreGState()
    }

    func rad(_ p: CGPath, _ cx: CGFloat, _ cy: CGFloat, _ r: CGFloat, _ cols: [UInt32], _ locs: [CGFloat]? = nil) {
        c.saveGState()
        c.addPath(p)
        c.clip()
        let ctr = CGPoint(x: cx, y: cy)
        c.drawRadialGradient(makeGradient(cols, locs), startCenter: ctr, startRadius: 0, endCenter: ctr, endRadius: r,
                             options: [.drawsAfterEndLocation])
        c.restoreGState()
    }

    func rotate(_ deg: CGFloat, _ px: CGFloat, _ py: CGFloat, _ body: () -> Void) {
        c.saveGState()
        c.translateBy(x: px, y: py)
        c.rotate(by: deg * .pi / 180)
        c.translateBy(x: -px, y: -py)
        body()
        c.restoreGState()
    }

    func mirrorX(_ x: CGFloat, _ body: () -> Void) {
        c.saveGState()
        c.translateBy(x: x, y: 0)
        c.scaleBy(x: -1, y: 1)
        c.translateBy(x: -x, y: 0)
        body()
        c.restoreGState()
    }

    func translate(_ dx: CGFloat, _ dy: CGFloat, _ body: () -> Void) {
        c.saveGState()
        c.translateBy(x: dx, y: dy)
        body()
        c.restoreGState()
    }

    func clip(_ r: CGRect, _ body: () -> Void) {
        c.saveGState()
        c.clip(to: r)
        body()
        c.restoreGState()
    }

    /// align: 0 centre, -1 left, 1 right. y is the baseline.
    func text(_ s: String, _ f: UIFont, _ col: UInt32, _ x: CGFloat, _ y: CGFloat, align: Int = 0,
              stroke: UInt32? = nil, sw: CGFloat = 0) {
        let w = textWidth(s, f)
        let left = align == 0 ? x - w / 2 : (align < 0 ? x : x - w)
        let top = y - f.ascender
        let ns = s as NSString
        if let st = stroke, sw > 0 {
            c.saveGState()
            c.setLineJoin(.round)
            ns.draw(at: CGPoint(x: left, y: top), withAttributes: [
                .font: f, .strokeColor: C(st), .strokeWidth: sw / f.pointSize * 100])
            c.restoreGState()
        }
        ns.draw(at: CGPoint(x: left, y: top), withAttributes: [.font: f, .foregroundColor: C(col)])
    }

    /// Baseline that vertically centres text on cy.
    func midBase(_ f: UIFont, _ cy: CGFloat) -> CGFloat { cy + (f.capHeight) / 2 }
}

func renderImage(_ w: CGFloat, _ h: CGFloat, _ draw: (G) -> Void) -> UIImage {
    let fmt = UIGraphicsImageRendererFormat.default()
    fmt.opaque = false
    let r = UIGraphicsImageRenderer(size: CGSize(width: max(1, ceil(w)), height: max(1, ceil(h))), format: fmt)
    return r.image { ctx in draw(G(c: ctx.cgContext)) }
}

/// Small seeded RNG so the scenery looks the same every launch.
struct SeededRandom {
    var state: UInt64
    init(_ seed: UInt64) { state = seed &* 6364136223846793005 &+ 1442695040888963407 }
    mutating func next() -> UInt64 {
        state = state &* 6364136223846793005 &+ 1442695040888963407
        var z = state
        z = (z ^ (z >> 30)) &* 0xbf58476d1ce4e5b9
        z = (z ^ (z >> 27)) &* 0x94d049bb133111eb
        return z ^ (z >> 31)
    }
    mutating func f() -> CGFloat { CGFloat(next() >> 11) / 9007199254740992.0 }
    mutating func bool() -> Bool { next() & 1 == 0 }
}

// MARK: - Artwork

enum Art {
    // ------------------------------------------------------------- bird

    /// Frame of the bird with body radius r; anchor at (2.5r, 1.75r) in a (3.75r x 3.5r) image.
    static func birdFrame(_ r: CGFloat, _ wing: CGFloat, _ ph: CGFloat) -> UIImage {
        renderImage(3.75 * r, 3.5 * r) { g in bird(g, 2.5 * r, 1.75 * r, r, wing, ph) }
    }

    static func bird(_ g: G, _ cx: CGFloat, _ cy: CGFloat, _ r: CGFloat, _ wing: CGFloat, _ ph: CGFloat) {
        scarfTail(g, cx - 0.15 * r, cy + 0.58 * r, r, ph + 1.4, 1.75, 0.8)
        scarfTail(g, cx - 0.1 * r, cy + 0.52 * r, r, ph, 2.1, 1)

        wingShape(g, cx + 0.15 * r, cy - 0.05 * r, r * 0.8, wing * 0.8 + 0.1, 0xFFF2BE33, 0xFFD69516)

        let body = circlePath(cx, cy, r)
        g.rad(body, cx - 0.3 * r, cy - 0.4 * r, 1.45 * r, [0xFFFFF27E, 0xFFFFD233, 0xFFEFA414], [0, 0.55, 1])
        g.rad(ovalPath(R(cx - 0.4 * r, cy - 0.15 * r, cx + 0.85 * r, cy + 0.92 * r)), cx + 0.25 * r, cy + 0.3 * r, 0.75 * r,
              [0xFFFFF8E2, 0xFFFFEDB8, 0x00FFE8A8], [0, 0.6, 1])
        g.stroke(body, 0xFFC9850E, 0.045 * r)

        // leather cap: circle clipped by a polygon
        let capCircle = circlePath(cx, cy, 1.06 * r)
        let cut = CGMutablePath()
        cut.move(to: CGPoint(x: cx - 1.3 * r, y: cy + 0.18 * r))
        cut.addQuadCurve(to: CGPoint(x: cx + 0.62 * r, y: cy - 0.55 * r), control: CGPoint(x: cx - 0.2 * r, y: cy - 0.2 * r))
        cut.addLine(to: CGPoint(x: cx + 0.9 * r, y: cy - 1.5 * r))
        cut.addLine(to: CGPoint(x: cx - 1.4 * r, y: cy - 1.5 * r))
        cut.closeSubpath()
        g.c.saveGState()
        g.c.addPath(capCircle)
        g.c.clip()
        g.lin(cut, cx, cy - r, cx, cy + 0.2 * r, [0xFF9A6036, 0xFF7A4526, 0xFF5E331B], [0, 0.6, 1])
        g.stroke(cut, 0xFF4A2814, 0.1 * r)
        g.c.restoreGState()
        g.c.saveGState()
        g.c.addPath(cut)
        g.c.clip()
        g.stroke(capCircle, 0xFF4A2814, 0.1 * r)
        g.c.restoreGState()

        let seamP = CGMutablePath()
        seamP.move(to: CGPoint(x: cx - 0.95 * r, y: cy - 0.1 * r))
        seamP.addQuadCurve(to: CGPoint(x: cx + 0.3 * r, y: cy - 0.95 * r), control: CGPoint(x: cx - 0.55 * r, y: cy - 1.0 * r))
        g.stroke(seamP, 0xFFC8925E, 0.035 * r, dash: [0.09 * r, 0.07 * r])

        let flap = R(cx - 0.55 * r, cy - 0.35 * r, cx - 0.02 * r, cy + 0.38 * r)
        g.lin(ovalPath(flap), flap.minX, flap.minY, flap.maxX, flap.maxY, [0xFF8E5530, 0xFF5A311A])
        g.stroke(ovalPath(flap), 0xFF3E2110, 0.045 * r)
        g.stroke(ovalPath(flap.insetBy(dx: 0.09 * r, dy: 0.09 * r)), 0xFFC8925E, 0.035 * r, dash: [0.09 * r, 0.07 * r])

        let strap = CGMutablePath()
        strap.move(to: CGPoint(x: cx - 0.2 * r, y: cy + 0.32 * r))
        strap.addQuadCurve(to: CGPoint(x: cx + 0.35 * r, y: cy + 0.6 * r), control: CGPoint(x: cx + 0.05 * r, y: cy + 0.62 * r))
        g.stroke(strap, 0xFF5A311A, 0.09 * r)

        let band = CGMutablePath()
        band.move(to: CGPoint(x: cx - 0.75 * r, y: cy - 0.55 * r))
        band.addQuadCurve(to: CGPoint(x: cx + 0.35 * r, y: cy - 0.85 * r), control: CGPoint(x: cx - 0.2 * r, y: cy - 0.95 * r))
        g.stroke(band, 0xFF4E2A15, 0.13 * r)
        lens(g, cx + 0.02 * r, cy - 0.82 * r, 0.27 * r)
        lens(g, cx + 0.52 * r, cy - 0.66 * r, 0.23 * r)
        g.stroke(linePath(cx + 0.27 * r, cy - 0.76 * r, cx + 0.31 * r, cy - 0.72 * r), 0xFFB88A3A, 0.08 * r)

        // eye
        let ex = cx + 0.5 * r, ey = cy - 0.1 * r
        let eye = ovalPath(R(ex - 0.2 * r, ey - 0.25 * r, ex + 0.2 * r, ey + 0.25 * r))
        g.fill(eye, 0xFFFFFFFF)
        g.stroke(eye, 0xFF5A3010, 0.035 * r)
        g.fill(circlePath(ex + 0.05 * r, ey + 0.03 * r, 0.145 * r), 0xFF2A170C)
        g.fill(circlePath(ex + 0.1 * r, ey - 0.04 * r, 0.055 * r), 0xFFFFFFFF)
        g.fill(circlePath(ex, ey + 0.1 * r, 0.025 * r), 0xFFFFFFFF)
        g.rad(circlePath(cx + 0.33 * r, cy + 0.25 * r, 0.18 * r), cx + 0.33 * r, cy + 0.25 * r, 0.18 * r, [0xAAFF7F6E, 0x00FF7F6E])

        // beak
        let up = CGMutablePath()
        up.move(to: CGPoint(x: cx + 0.78 * r, y: cy - 0.06 * r))
        up.addQuadCurve(to: CGPoint(x: cx + 1.2 * r, y: cy + 0.07 * r), control: CGPoint(x: cx + 1.05 * r, y: cy - 0.04 * r))
        up.addQuadCurve(to: CGPoint(x: cx + 0.8 * r, y: cy + 0.1 * r), control: CGPoint(x: cx + 1.0 * r, y: cy + 0.12 * r))
        up.closeSubpath()
        let lo = CGMutablePath()
        lo.move(to: CGPoint(x: cx + 0.8 * r, y: cy + 0.12 * r))
        lo.addQuadCurve(to: CGPoint(x: cx + 1.08 * r, y: cy + 0.17 * r), control: CGPoint(x: cx + 1.0 * r, y: cy + 0.14 * r))
        lo.addQuadCurve(to: CGPoint(x: cx + 0.8 * r, y: cy + 0.24 * r), control: CGPoint(x: cx + 0.95 * r, y: cy + 0.3 * r))
        lo.closeSubpath()
        g.fill(lo, 0xFFE8711A)
        g.lin(up, cx + 0.8 * r, cy - 0.06 * r, cx + 0.8 * r, cy + 0.12 * r, [0xFFFFB443, 0xFFF08A1C])
        g.stroke(up, 0xFFB85A0C, 0.03 * r)
        g.stroke(lo, 0xFFB85A0C, 0.03 * r)

        // scarf knot
        let kp = CGMutablePath()
        kp.move(to: CGPoint(x: cx - 0.42 * r, y: cy + 0.5 * r))
        kp.addQuadCurve(to: CGPoint(x: cx + 0.52 * r, y: cy + 0.6 * r), control: CGPoint(x: cx + 0.05 * r, y: cy + 0.82 * r))
        g.stroke(kp, 0xFFD8352D, 0.26 * r)
        let ks = CGMutablePath()
        ks.move(to: CGPoint(x: cx - 0.38 * r, y: cy + 0.62 * r))
        ks.addQuadCurve(to: CGPoint(x: cx + 0.5 * r, y: cy + 0.7 * r), control: CGPoint(x: cx + 0.05 * r, y: cy + 0.9 * r))
        g.stroke(ks, 0xFFA82420, 0.06 * r)
        g.fill(circlePath(cx - 0.3 * r, cy + 0.6 * r, 0.15 * r), 0xFFC42C26)

        wingShape(g, cx - 0.12 * r, cy + 0.18 * r, r, wing, 0xFFFFD84A, 0xFFD69516)
    }

    static func lens(_ g: G, _ x: CGFloat, _ y: CGFloat, _ rr: CGFloat) {
        g.lin(circlePath(x, y, rr * 1.18), x - rr, y - rr, x + rr, y + rr, [0xFFF4D58A, 0xFFC9963E, 0xFF8E6224])
        g.lin(circlePath(x, y, rr), x, y - rr, x, y + rr, [0xFFBFE8FF, 0xFF5FB0E6, 0xFF2D6AA8], [0, 0.5, 1])
        g.stroke(arcPath(R(x - rr * 0.65, y - rr * 0.65, x + rr * 0.65, y + rr * 0.65), 200, 70), 0xCCFFFFFF, rr * 0.18)
        g.stroke(circlePath(x, y, rr * 1.18), 0xFF6E4A1A, rr * 0.1)
    }

    static func wingShape(_ g: G, _ px: CGFloat, _ py: CGFloat, _ r: CGFloat, _ wing: CGFloat, _ col: UInt32, _ line: UInt32) {
        let ang = 62 - (wing + 1) * 0.5 * 92
        g.rotate(ang, px, py) {
            let w = CGMutablePath()
            w.move(to: CGPoint(x: px + 0.1 * r, y: py))
            w.addCurve(to: CGPoint(x: px - 1.25 * r, y: py - 0.2 * r), control1: CGPoint(x: px - 0.2 * r, y: py - 0.45 * r),
                       control2: CGPoint(x: px - 0.9 * r, y: py - 0.5 * r))
            w.addQuadCurve(to: CGPoint(x: px - 1.18 * r, y: py + 0.05 * r), control: CGPoint(x: px - 1.05 * r, y: py - 0.08 * r))
            w.addQuadCurve(to: CGPoint(x: px - 1.0 * r, y: py + 0.22 * r), control: CGPoint(x: px - 0.95 * r, y: py + 0.08 * r))
            w.addQuadCurve(to: CGPoint(x: px - 0.72 * r, y: py + 0.33 * r), control: CGPoint(x: px - 0.75 * r, y: py + 0.22 * r))
            w.addCurve(to: CGPoint(x: px + 0.1 * r, y: py), control1: CGPoint(x: px - 0.4 * r, y: py + 0.38 * r),
                       control2: CGPoint(x: px - 0.05 * r, y: py + 0.25 * r))
            w.closeSubpath()
            g.lin(w, px, py - 0.5 * r, px - r, py + 0.3 * r, [0xFFFFF08A, col])
            g.stroke(w, line, 0.05 * r)
            g.stroke(linePath(px - 0.35 * r, py + 0.05 * r, px - 0.9 * r, py - 0.02 * r), 0x99D69516, 0.035 * r)
            g.stroke(linePath(px - 0.3 * r, py + 0.17 * r, px - 0.8 * r, py + 0.16 * r), 0x99D69516, 0.035 * r)
        }
    }

    static func scarfTail(_ g: G, _ x0: CGFloat, _ y0: CGFloat, _ r: CGFloat, _ ph: CGFloat, _ len: CGFloat, _ widthK: CGFloat) {
        let n = 10
        var top: [CGPoint] = [], bot: [CGPoint] = []
        for k in 0...n {
            let t = CGFloat(k) / CGFloat(n)
            let x = x0 - t * len * r
            let y = y0 + sin(ph + t * 4.2) * 0.2 * r * t + t * 0.18 * r
            let hw = (0.17 - 0.06 * t) * r * widthK
            top.append(CGPoint(x: x, y: y - hw))
            bot.append(CGPoint(x: x, y: y + hw))
        }
        let p = CGMutablePath()
        p.move(to: top[0])
        for k in 1...n { p.addLine(to: top[k]) }
        let ex = top[n].x, h = bot[n].y - top[n].y
        for f in 1...4 {
            let yy = top[n].y + h * CGFloat(f) / 4
            p.addLine(to: CGPoint(x: ex - 0.12 * r, y: yy - h / 8))
            p.addLine(to: CGPoint(x: ex, y: yy))
        }
        for k in stride(from: n, through: 0, by: -1) { p.addLine(to: bot[k]) }
        p.closeSubpath()
        g.lin(p, x0, y0, x0 - len * r, y0, [0xFFE23A31, 0xFFB72722])
        g.stroke(p, 0xFF8E1B17, 0.035 * r)
    }

    // ------------------------------------------------------------- cactus

    struct Cactus {
        var s: CGFloat = 1, cw: CGFloat = 0, armExt: CGFloat = 0, armW: CGFloat = 0, pad: CGFloat = 0, x0: CGFloat = 0
        var lTop: CGFloat = 0, lBot: CGFloat = 0, rTop: CGFloat = 0, rBot: CGFloat = 0
        var image = UIImage()
    }

    static func cactus(_ s: CGFloat, _ height: CGFloat) -> Cactus {
        var k = Cactus()
        k.s = s
        k.cw = 100 * s
        k.armExt = 46 * s
        k.armW = 34 * s
        k.pad = 26 * s
        k.x0 = k.armExt + 4 * s
        k.lTop = 100 * s; k.lBot = 190 * s
        k.rTop = 150 * s; k.rBot = 232 * s
        let w = k.cw + 2 * k.armExt + 8 * s
        let kk = k
        k.image = renderImage(w, height) { g in
            let x0 = kk.x0, P = kk.pad, cw = kk.cw
            arm(g, kk, left: true)
            arm(g, kk, left: false)
            let t = rrectPath(R(x0, P, x0 + cw, height + cw), cw / 2)
            g.lin(t, x0, 0, x0 + cw, 0, [0xFF467F2E, 0xFF74B54C, 0xFF63A443, 0xFF3D7027], [0, 0.35, 0.65, 1])
            g.stroke(t, 0xFF2F5A1D, 3 * s)
            for i in 1...4 {
                let rx = x0 + cw * CGFloat(i) / 5
                let dx = (rx - (x0 + cw / 2)) / (cw / 2)
                let top = P + cw / 2 - sqrt(max(0, 1 - dx * dx)) * (cw / 2) + 10 * s
                g.stroke(linePath(rx, top, rx, height), 0x803A6A24, 4 * s)
                g.stroke(linePath(rx + 4 * s, top + 4 * s, rx + 4 * s, height), 0x5598D46C, 2.5 * s)
                var y = top + 14 * s
                let sp = CGMutablePath()
                while y < height {
                    sp.move(to: CGPoint(x: rx, y: y)); sp.addLine(to: CGPoint(x: rx - 5 * s, y: y - 4 * s))
                    sp.move(to: CGPoint(x: rx, y: y)); sp.addLine(to: CGPoint(x: rx + 5 * s, y: y - 4 * s))
                    y += 30 * s
                }
                g.stroke(sp, 0xFFF2EBC6, 1.6 * s)
            }
            flower(g, x0 + cw * 0.5, P + 2 * s, 13 * s)
            flower(g, x0 - kk.armExt + kk.armW / 2 + 4 * s, P + kk.lTop - 2 * s, 9 * s)
        }
        return k
    }

    static func arm(_ g: G, _ k: Cactus, left: Bool) {
        let s = k.s, aw = k.armW
        let top = k.pad + (left ? k.lTop : k.rTop), bot = k.pad + (left ? k.lBot : k.rBot)
        let ax = left ? k.x0 - k.armExt + 4 * s : k.x0 + k.cw + k.armExt - aw - 4 * s
        let vert = rrectPath(R(ax, top, ax + aw, bot), aw / 2)
        let conRect = left ? R(ax, bot - aw, k.x0 + 10 * s, bot) : R(k.x0 + k.cw - 10 * s, bot - aw, ax + aw, bot)
        let con = rrectPath(conRect, aw / 2)
        // outline first, then fill on top: hides the inner seam of the two shapes
        g.stroke(vert, 0xFF2F5A1D, 6 * s)
        g.stroke(con, 0xFF2F5A1D, 6 * s)
        let both = CGMutablePath()
        both.addPath(vert)
        both.addPath(con)
        g.lin(both, ax, 0, ax + aw, 0, [0xFF4A8531, 0xFF77B84F, 0xFF3F7328])
        g.stroke(linePath(ax + aw / 2, top + aw / 2, ax + aw / 2, bot - aw / 2), 0x803A6A24, 3 * s)
        let sp = CGMutablePath()
        var y = top + 14 * s
        while y < bot - 10 * s {
            sp.move(to: CGPoint(x: ax + aw * 0.25, y: y)); sp.addLine(to: CGPoint(x: ax + aw * 0.25 - 5 * s, y: y - 3 * s))
            sp.move(to: CGPoint(x: ax + aw * 0.75, y: y)); sp.addLine(to: CGPoint(x: ax + aw * 0.75 + 5 * s, y: y - 3 * s))
            y += 24 * s
        }
        g.stroke(sp, 0xFFF2EBC6, 1.4 * s)
    }

    static func flower(_ g: G, _ x: CGFloat, _ y: CGFloat, _ rr: CGFloat) {
        for i in 0..<6 {
            g.rotate(CGFloat(i) * 60, x, y) {
                let pet = ovalPath(R(x - rr * 0.38, y - rr * 1.05, x + rr * 0.38, y))
                g.lin(pet, x, y - rr, x, y + rr, [0xFFFFB3D1, 0xFFF0629E])
                g.stroke(pet, 0xFFC94A80, rr * 0.07)
            }
        }
        g.fill(circlePath(x, y, rr * 0.32), 0xFFFFD84A)
        g.stroke(circlePath(x, y, rr * 0.32), 0xFFD49A1A, rr * 0.07)
    }

    // ------------------------------------------------------------- coin

    static func coin(_ rr: CGFloat) -> UIImage {
        let sz = rr * 2.3
        return renderImage(sz, sz) { g in
            let x = sz / 2, y = sz / 2
            g.fill(circlePath(x, y + rr * 0.06, rr), 0xFFB8740C)
            g.lin(circlePath(x, y, rr), x - rr, y - rr, x + rr, y + rr, [0xFFFFF0A0, 0xFFFFC93A, 0xFFE89A12], [0, 0.5, 1])
            g.lin(circlePath(x, y, rr * 0.78), x, y - rr, x, y + rr, [0xFFF2AE1E, 0xFFFFD658])
            g.stroke(circlePath(x, y, rr * 0.78), 0xFFD08A10, rr * 0.07)
            let st = star(x, y + rr * 0.03, rr * 0.52, rr * 0.22)
            g.fill(st, 0xFFFFF3B5)
            g.stroke(st, 0xFFD48E14, rr * 0.06)
            g.stroke(circlePath(x, y, rr), 0xFFC77F0C, rr * 0.08)
            g.stroke(arcPath(R(x - rr * 0.82, y - rr * 0.82, x + rr * 0.82, y + rr * 0.82), 200, 60), 0xAAFFFFFF, rr * 0.1)
        }
    }

    static func star(_ x: CGFloat, _ y: CGFloat, _ ro: CGFloat, _ ri: CGFloat) -> CGPath {
        let p = CGMutablePath()
        for i in 0..<10 {
            let a = -CGFloat.pi / 2 + CGFloat(i) * .pi / 5
            let r = i % 2 == 0 ? ro : ri
            let pt = CGPoint(x: x + cos(a) * r, y: y + sin(a) * r)
            if i == 0 { p.move(to: pt) } else { p.addLine(to: pt) }
        }
        p.closeSubpath()
        return p
    }

    // ------------------------------------------------------------- icons

    static func trophy(_ g: G, _ x: CGFloat, _ y: CGFloat, _ sz: CGFloat, _ col: UInt32, _ line: UInt32) {
        let cup = CGMutablePath()
        cup.move(to: CGPoint(x: x - sz * 0.55, y: y - sz * 0.7))
        cup.addLine(to: CGPoint(x: x + sz * 0.55, y: y - sz * 0.7))
        cup.addCurve(to: CGPoint(x: x, y: y + sz * 0.22), control1: CGPoint(x: x + sz * 0.55, y: y + sz * 0.05),
                     control2: CGPoint(x: x + sz * 0.25, y: y + sz * 0.2))
        cup.addCurve(to: CGPoint(x: x - sz * 0.55, y: y - sz * 0.7), control1: CGPoint(x: x - sz * 0.25, y: y + sz * 0.2),
                     control2: CGPoint(x: x - sz * 0.55, y: y + sz * 0.05))
        cup.closeSubpath()
        g.stroke(arcPath(R(x - sz * 0.85, y - sz * 0.6, x - sz * 0.3, y - sz * 0.05), 90, 180), col, sz * 0.12)
        g.stroke(arcPath(R(x + sz * 0.3, y - sz * 0.6, x + sz * 0.85, y - sz * 0.05), -90, 180), col, sz * 0.12)
        let stem = CGPath(rect: R(x - sz * 0.1, y + sz * 0.18, x + sz * 0.1, y + sz * 0.5), transform: nil)
        g.lin(stem, x, y - sz, x, y + sz, [0xFFFFE680, col])
        let base = rrectPath(R(x - sz * 0.42, y + sz * 0.45, x + sz * 0.42, y + sz * 0.72), sz * 0.06)
        g.lin(base, x, y - sz, x, y + sz, [0xFFFFE680, col])
        g.stroke(base, line, sz * 0.09)
        g.lin(cup, x, y - sz, x, y + sz, [0xFFFFE680, col])
        g.stroke(cup, line, sz * 0.09)
        g.fill(star(x, y - sz * 0.32, sz * 0.22, sz * 0.1), 0xFFFFF7D0)
    }

    static func roundButton(_ d: CGFloat, _ kind: String) -> UIImage {
        let sz = d * 1.08
        return renderImage(sz, sz) { g in
            let r = d / 2, x = sz / 2, y = d / 2
            g.fill(circlePath(x, y + d * 0.06, r), 0xFF4A230E)
            g.lin(circlePath(x, y, r), x, y - r, x, y + r, [0xFFF5D9A6, 0xFFD9A86A])
            g.lin(circlePath(x, y, r * 0.86), x, y - r, x, y + r, [0xFFB8703A, 0xFF8A4A22, 0xFF6E3716], [0, 0.6, 1])
            g.stroke(arcPath(R(x - r * 0.72, y - r * 0.75, x + r * 0.72, y + r * 0.2), 200, 140), 0x40FFFFFF, r * 0.08)
            let s = r * 0.48
            let ic: UInt32 = 0xFFFFF4DE
            switch kind {
            case "trophy":
                trophy(g, x, y + s * 0.05, s * 1.05, 0xFFF4B526, 0xFF8A5A10)
            case "stats":
                let bw = s * 0.36
                g.fill(rrectPath(R(x - s * 0.75, y - s * 0.05, x - s * 0.75 + bw, y + s * 0.7), bw * 0.3), ic)
                g.fill(rrectPath(R(x - bw / 2, y - s * 0.75, x + bw / 2, y + s * 0.7), bw * 0.3), ic)
                g.fill(rrectPath(R(x + s * 0.75 - bw, y - s * 0.35, x + s * 0.75, y + s * 0.7), bw * 0.3), ic)
            case "sound", "mute":
                let sp = CGMutablePath()
                sp.move(to: CGPoint(x: x - s * 0.85, y: y - s * 0.3))
                sp.addLine(to: CGPoint(x: x - s * 0.45, y: y - s * 0.3))
                sp.addLine(to: CGPoint(x: x + s * 0.05, y: y - s * 0.75))
                sp.addLine(to: CGPoint(x: x + s * 0.05, y: y + s * 0.75))
                sp.addLine(to: CGPoint(x: x - s * 0.45, y: y + s * 0.3))
                sp.addLine(to: CGPoint(x: x - s * 0.85, y: y + s * 0.3))
                sp.closeSubpath()
                g.fill(sp, ic)
                if kind == "sound" {
                    g.stroke(arcPath(R(x - s * 0.25, y - s * 0.45, x + s * 0.6, y + s * 0.45), -50, 100), ic, s * 0.16)
                    g.stroke(arcPath(R(x - s * 0.35, y - s * 0.8, x + s * 0.95, y + s * 0.8), -50, 100), ic, s * 0.16)
                } else {
                    g.stroke(linePath(x + s * 0.35, y - s * 0.3, x + s * 0.9, y + s * 0.3), ic, s * 0.16)
                    g.stroke(linePath(x + s * 0.9, y - s * 0.3, x + s * 0.35, y + s * 0.3), ic, s * 0.16)
                }
            case "home":
                let pts: [(CGFloat, CGFloat)] = [(0, -0.85), (0.9, -0.05), (0.6, -0.05), (0.6, 0.75), (0.18, 0.75), (0.18, 0.25),
                                                 (-0.18, 0.25), (-0.18, 0.75), (-0.6, 0.75), (-0.6, -0.05), (-0.9, -0.05)]
                let hp = CGMutablePath()
                for (i, p) in pts.enumerated() {
                    let pt = CGPoint(x: x + p.0 * s, y: y + p.1 * s)
                    if i == 0 { hp.move(to: pt) } else { hp.addLine(to: pt) }
                }
                hp.closeSubpath()
                g.fill(hp, ic)
                g.stroke(hp, ic, s * 0.08)
            case "share":
                let ax = x + s * 0.5, ay = y - s * 0.55, bx = x - s * 0.55, by = y, cx2 = x + s * 0.5, cy2 = y + s * 0.55
                g.stroke(linePath(ax, ay, bx, by), ic, s * 0.22)
                g.stroke(linePath(cx2, cy2, bx, by), ic, s * 0.22)
                g.fill(circlePath(ax, ay, s * 0.28), ic)
                g.fill(circlePath(bx, by, s * 0.28), ic)
                g.fill(circlePath(cx2, cy2, s * 0.28), ic)
            case "pause":
                let bw = s * 0.36
                g.fill(rrectPath(R(x - s * 0.5, y - s * 0.62, x - s * 0.5 + bw, y + s * 0.62), bw * 0.3), ic)
                g.fill(rrectPath(R(x + s * 0.5 - bw, y - s * 0.62, x + s * 0.5, y + s * 0.62), bw * 0.3), ic)
            case "close":
                g.stroke(linePath(x - s * 0.5, y - s * 0.5, x + s * 0.5, y + s * 0.5), ic, s * 0.26)
                g.stroke(linePath(x + s * 0.5, y - s * 0.5, x - s * 0.5, y + s * 0.5), ic, s * 0.26)
            default:
                break
            }
        }
    }

    static func pillButton(_ w: CGFloat, _ h: CGFloat, _ label: String) -> UIImage {
        renderImage(w, h * 1.1) { g in
            let r = h / 2
            g.fill(rrectPath(R(0, h * 0.09, w, h * 1.09), r), 0xFFB34A12)
            g.lin(rrectPath(R(0, 0, w, h), r), 0, 0, 0, h, [0xFFFFF0C8, 0xFFF6C27A])
            let inR = R(h * 0.07, h * 0.07, w - h * 0.07, h * 0.93)
            g.lin(rrectPath(inR, r - h * 0.07), 0, inR.minY, 0, inR.maxY, [0xFFFFC64A, 0xFFFF9A22, 0xFFF0701A], [0, 0.5, 1])
            let gl = R(inR.minX + h * 0.12, inR.minY + h * 0.05, inR.maxX - h * 0.12, inR.minY + h * 0.38)
            g.lin(rrectPath(gl, gl.height / 2), 0, gl.minY, 0, gl.maxY, [0x88FFFFFF, 0x10FFFFFF])
            let tx = h * 0.62, ty = h / 2, ts = h * 0.26
            let tri = CGMutablePath()
            tri.move(to: CGPoint(x: tx - ts * 0.7, y: ty - ts))
            tri.addLine(to: CGPoint(x: tx + ts * 0.95, y: ty))
            tri.addLine(to: CGPoint(x: tx - ts * 0.7, y: ty + ts))
            tri.closeSubpath()
            g.stroke(tri, 0xFFB34A12, h * 0.07)
            g.fill(tri, 0xFFFFFFFF)
            var f = uiFont(h * 0.42)
            let avail = w - h * 1.25
            let tw = textWidth(label, f)
            if tw > avail { f = uiFont(h * 0.42 * avail / tw) }
            let tcx = (h * 1.0 + w - h * 0.25) / 2
            g.text(label, f, 0xFFFFFFFF, tcx, g.midBase(f, h / 2), stroke: 0xFFA8420E, sw: h * 0.08)
        }
    }

    // ------------------------------------------------------------- logo

    static func logo(_ u: CGFloat) -> UIImage {
        let w = 660 * u, h = 340 * u
        return renderImage(w, h) { g in
            let cx = w / 2
            logoWing(g, cx - 230 * u, 140 * u, u, right: false)
            logoWing(g, cx + 230 * u, 140 * u, u, right: true)
            // little cactus on top
            let kx = cx + 70 * u
            for rr in [R(kx - 58 * u, 48 * u, kx - 34 * u, 100 * u), R(kx - 30 * u, 20 * u, kx + 30 * u, 110 * u)] {
                let p = rrectPath(rr, rr.width / 2)
                g.lin(p, rr.minX, 0, rr.maxX, 0, [0xFF4A8531, 0xFF7BBD52, 0xFF3F7328])
                g.stroke(p, 0xFF2F5A1D, 3 * u)
            }
            flower(g, kx + 2 * u, 22 * u, 15 * u)
            // plaque
            let pl = R(cx - 235 * u, 52 * u, cx + 235 * u, 232 * u)
            g.fill(rrectPath(pl.offsetBy(dx: 0, dy: 8 * u), 80 * u), 0xFF4A230E)
            g.lin(rrectPath(pl, 80 * u), 0, pl.minY, 0, pl.maxY, [0xFF56C7A9, 0xFF2E9C82, 0xFF1F7563], [0, 0.55, 1])
            g.stroke(rrectPath(pl, 80 * u), 0xFF6B3A1C, 9 * u)
            g.stroke(rrectPath(pl.insetBy(dx: 12 * u, dy: 12 * u), 70 * u), 0x66FFFFFF, 3 * u)
            // title
            var f = uiFont(118 * u)
            let a = "BIRD ", b = "UP!"
            var wa = textWidth(a, f), wb = textWidth(b, f)
            let maxW = 420 * u
            if wa + wb > maxW {
                f = uiFont(118 * u * maxW / (wa + wb))
                wa = textWidth(a, f); wb = textWidth(b, f)
            }
            let start = cx - (wa + wb) / 2
            let base = 186 * u
            g.text(a, f, 0xFF4A230E, start, base + 7 * u, align: -1, stroke: 0xFF4A230E, sw: 20 * u)
            g.text(b, f, 0xFF4A230E, start + wa, base + 7 * u, align: -1, stroke: 0xFF4A230E, sw: 20 * u)
            g.text(a, f, 0xFFFFEBD0, start, base, align: -1, stroke: 0xFF6B3415, sw: 20 * u)
            g.text(b, f, 0xFFF59A1E, start + wa, base, align: -1, stroke: 0xFF6B3415, sw: 20 * u)
            // lighter upper half for a glossy two-tone look
            let mid = base - f.capHeight * 0.5
            g.clip(R(0, 0, w, mid)) {
                g.text(a, f, 0xFFFFFFFF, start, base, align: -1)
                g.text(b, f, 0xFFFFE45A, start + wa, base, align: -1)
            }
            // plank with tagline
            let pk = R(cx - 300 * u, 236 * u, cx + 300 * u, 308 * u)
            g.rotate(-1.5, cx, pk.midY) {
                g.fill(rrectPath(pk.offsetBy(dx: 0, dy: 6 * u), 18 * u), 0xFF4A230E)
                g.lin(rrectPath(pk, 18 * u), 0, pk.minY, 0, pk.maxY, [0xFFDDA266, 0xFFC0803F, 0xFFA2622D], [0, 0.5, 1])
                g.stroke(linePath(pk.minX + 30 * u, pk.minY + 22 * u, pk.maxX - 80 * u, pk.minY + 20 * u), 0x337A3E14, 2 * u)
                g.stroke(linePath(pk.minX + 90 * u, pk.maxY - 18 * u, pk.maxX - 30 * u, pk.maxY - 20 * u), 0x337A3E14, 2 * u)
                g.stroke(rrectPath(pk, 18 * u), 0xFF6B3A1C, 5 * u)
                g.fill(circlePath(pk.minX + 16 * u, pk.midY, 5 * u), 0xFF6B3A1C)
                g.fill(circlePath(pk.maxX - 16 * u, pk.midY, 5 * u), 0xFF6B3A1C)
                var tf = uiFont(31 * u, black: false)
                let tag = L("Bay cao - Thu thập coin - Vượt thử thách!", "Fly high - Grab coins - Beat the challenge!")
                let tw = textWidth(tag, tf), avail = pk.width - 56 * u
                if tw > avail { tf = uiFont(31 * u * avail / tw, black: false) }
                g.text(tag, tf, 0xFFFFF4E0, cx, g.midBase(tf, pk.midY), stroke: 0xFF5A2C10, sw: 6 * u)
            }
        }
    }

    static func logoWing(_ g: G, _ x: CGFloat, _ y: CGFloat, _ u: CGFloat, right: Bool) {
        let draw = {
            for i in 0..<4 {
                g.rotate(-38 + CGFloat(i) * 22, x + 30 * u, y) {
                    let f = R(x - 85 * u + CGFloat(i) * 6 * u, y - 18 * u, x + 40 * u, y + 18 * u)
                    g.lin(ovalPath(f), f.minX, 0, f.maxX, 0, [0xFFFFE97A, 0xFFFFC22E])
                    g.stroke(ovalPath(f), 0xFFC97E10, 4 * u)
                }
            }
        }
        if right { g.mirrorX(x, draw) } else { draw() }
    }

    // ------------------------------------------------------------- wooden sign (640u x 480u)

    static func sign(_ u: CGFloat, _ title: String) -> UIImage {
        let w = 640 * u, h = 480 * u
        return renderImage(w, h) { g in
            let ox = 20 * u
            for i in 0..<2 {
                let px = ox + (i == 0 ? 22 * u : 538 * u)
                let post = rrectPath(R(px, 70 * u, px + 40 * u, 470 * u), 8 * u)
                g.lin(post, px, 0, px + 40 * u, 0, [0xFFB4733A, 0xFF8A5025, 0xFF6A3A18])
                g.stroke(post, 0xFF4A230E, 4 * u)
            }
            let bd = R(ox + 40 * u, 70 * u, ox + 560 * u, 405 * u)
            g.fill(rrectPath(bd.offsetBy(dx: 0, dy: 10 * u), 22 * u), 0x664A230E)
            g.lin(rrectPath(bd, 22 * u), 0, bd.minY, 0, bd.maxY, [0xFFF2D19C, 0xFFE2B677, 0xFFD3A161], [0, 0.5, 1])
            for i in 1..<4 {
                let y = bd.minY + bd.height * CGFloat(i) / 4
                g.stroke(linePath(bd.minX + 8 * u, y, bd.maxX - 8 * u, y), 0x558A5025, 3 * u)
            }
            var rnd = SeededRandom(11)
            for _ in 0..<14 {
                let y = bd.minY + 16 * u + rnd.f() * (bd.height - 32 * u)
                let x = bd.minX + 20 * u + rnd.f() * (bd.width - 200 * u)
                g.stroke(linePath(x, y, x + 60 * u + rnd.f() * 120 * u, y + (rnd.f() - 0.5) * 4 * u), 0x22714014, 2 * u)
            }
            g.stroke(rrectPath(bd, 22 * u), 0xFF7A4020, 7 * u)
            g.stroke(rrectPath(bd.insetBy(dx: 10 * u, dy: 10 * u), 16 * u), 0x55FFFFFF, 2.5 * u)
            g.fill(circlePath(bd.minX + 22 * u, bd.maxY - 22 * u, 6 * u), 0xFF7A4020)
            g.fill(circlePath(bd.maxX - 22 * u, bd.maxY - 22 * u, 6 * u), 0xFF7A4020)
            // ribbon
            let rx = w / 2, ry = 62 * u
            for side in [-1, 1] {
                let sd = CGFloat(side)
                let ex = rx + sd * 300 * u, ix = rx + sd * 225 * u
                let tail = CGMutablePath()
                tail.move(to: CGPoint(x: ix, y: ry - 18 * u))
                tail.addLine(to: CGPoint(x: ex, y: ry - 18 * u))
                tail.addLine(to: CGPoint(x: ex - sd * 28 * u, y: ry + 22 * u))
                tail.addLine(to: CGPoint(x: ex, y: ry + 62 * u))
                tail.addLine(to: CGPoint(x: ix, y: ry + 62 * u))
                tail.closeSubpath()
                g.lin(tail, 0, ry - 18 * u, 0, ry + 62 * u, [0xFFC9302A, 0xFF8E1B17])
                g.stroke(tail, 0xFF5E120F, 4 * u)
                let fold = CGMutablePath()
                fold.move(to: CGPoint(x: ix, y: ry + 62 * u))
                fold.addLine(to: CGPoint(x: rx + sd * 250 * u, y: ry + 40 * u))
                fold.addLine(to: CGPoint(x: ix, y: ry + 40 * u))
                fold.closeSubpath()
                g.fill(fold, 0xFF9A1E1A)
            }
            let band = CGMutablePath()
            band.move(to: CGPoint(x: rx - 250 * u, y: ry - 40 * u))
            band.addQuadCurve(to: CGPoint(x: rx + 250 * u, y: ry - 40 * u), control: CGPoint(x: rx, y: ry - 70 * u))
            band.addLine(to: CGPoint(x: rx + 250 * u, y: ry + 40 * u))
            band.addQuadCurve(to: CGPoint(x: rx - 250 * u, y: ry + 40 * u), control: CGPoint(x: rx, y: ry + 10 * u))
            band.closeSubpath()
            g.lin(band, 0, ry - 70 * u, 0, ry + 40 * u, [0xFFF0544A, 0xFFD3342D, 0xFFB02621], [0, 0.5, 1])
            g.stroke(band, 0xFF6E1512, 5 * u)
            var f = uiFont(62 * u)
            let tw = textWidth(title, f)
            if tw > 440 * u { f = uiFont(62 * u * 440 * u / tw) }
            g.text(title, f, 0xFFFFFFFF, rx, g.midBase(f, ry - 12 * u), stroke: 0xFF5E120F, sw: 12 * u)
        }
    }

    /// Pill for the HUD: coin or trophy icon + value. 190u x 58u.
    static func pill(_ u: CGFloat, _ value: String, trophyIcon: Bool, coinImage: UIImage) -> UIImage {
        let w = 190 * u, h = 58 * u
        return renderImage(w, h) { g in
            g.fill(rrectPath(R(0, 0, w, h), h / 2), 0x99522A12)
            let ix = h / 2, iy = h / 2
            if trophyIcon {
                trophy(g, ix, iy + 2 * u, 24 * u, 0xFFF4B526, 0xFF8A5A10)
            } else {
                coinImage.draw(at: CGPoint(x: ix - coinImage.size.width / 2, y: iy - coinImage.size.height / 2))
            }
            let f = uiFont(34 * u)
            g.text(value, f, 0xFFFFFFFF, w - 22 * u, g.midBase(f, iy), align: 1)
        }
    }

    // ------------------------------------------------------------- backgrounds

    static func farLayer(_ tw: CGFloat, _ h: CGFloat, _ s: CGFloat) -> UIImage {
        renderImage(tw, h) { g in
            var r = SeededRandom(5)
            var x: CGFloat = 0
            while x < tw {
                let mw = (120 + r.f() * 220) * s
                let mh = h * (0.35 + r.f() * 0.5)
                let m = mesa(x, h, mw, mh, s, &r)
                let alt = r.bool()
                for k in -1...1 {
                    g.translate(CGFloat(k) * tw, 0) {
                        if alt { g.lin(m, 0, 0, 0, h, [0xFFC995A5, 0xFFDDAFA8, 0xFFEBC3AA], [0, 0.6, 1]) }
                        else { g.lin(m, 0, 0, 0, h, [0xFFB98597, 0xFFD3A29F]) }
                    }
                }
                x += mw * (0.6 + r.f() * 0.6)
            }
        }
    }

    static func mesa(_ x: CGFloat, _ h: CGFloat, _ mw: CGFloat, _ mh: CGFloat, _ s: CGFloat, _ r: inout SeededRandom) -> CGPath {
        let m = CGMutablePath()
        let top = h - mh
        let ins = mw * (0.12 + r.f() * 0.12)
        m.move(to: CGPoint(x: x - 10 * s, y: h))
        m.addLine(to: CGPoint(x: x + ins * 0.4, y: top + mh * 0.35))
        m.addLine(to: CGPoint(x: x + ins, y: top + 6 * s))
        m.addLine(to: CGPoint(x: x + ins + 8 * s, y: top))
        m.addLine(to: CGPoint(x: x + mw - ins - 8 * s, y: top))
        m.addLine(to: CGPoint(x: x + mw - ins, y: top + 6 * s))
        m.addLine(to: CGPoint(x: x + mw - ins * 0.4, y: top + mh * 0.4))
        m.addLine(to: CGPoint(x: x + mw + 10 * s, y: h))
        m.closeSubpath()
        return m
    }

    static func midLayer(_ tw: CGFloat, _ h: CGFloat, _ s: CGFloat) -> UIImage {
        renderImage(tw, h) { g in
            var r = SeededRandom(9)
            var x = tw * 0.05
            var n = 0
            while x < tw - 60 * s {
                let isArch = n % 3 == 1
                let bw = isArch ? (260 + r.f() * 80) * s : (90 + r.f() * 160) * s
                let bh = isArch ? h * (0.62 + r.f() * 0.2) : h * (0.4 + r.f() * 0.55)
                let seed = r.next()
                for k in -1...1 {
                    g.translate(CGFloat(k) * tw, 0) {
                        if isArch { archRock(g, x, h, bw, bh, s, seed) } else { butte(g, x, h, bw, bh, s, seed) }
                    }
                }
                x += bw + (40 + r.f() * 160) * s
                n += 1
            }
        }
    }

    static func rockPaint(_ g: G, _ p: CGPath, _ x: CGFloat, _ w: CGFloat, _ top: CGFloat, _ bot: CGFloat, _ s: CGFloat,
                          _ seed: UInt64, evenOdd: Bool) {
        g.lin(p, x, 0, x + w, 0, [0xFFE59A68, 0xFFCF7448, 0xFFB45A36, 0xFF8E4228], [0, 0.3, 0.7, 1], evenOdd: evenOdd)
        g.c.saveGState()
        g.c.addPath(p)
        g.c.clip(using: evenOdd ? .evenOdd : .winding)
        var r = SeededRandom(seed)
        var y = top + 20 * s
        while y < bot {
            g.stroke(linePath(x - 10 * s, y, x + w + 10 * s, y + (r.f() - 0.5) * 8 * s), 0x337A2E14, 3 * s)
            y += (18 + r.f() * 22) * s
        }
        y = top + 30 * s
        while y < bot {
            g.stroke(linePath(x - 10 * s, y, x + w * 0.4, y), 0x40FFD2A8, 2 * s)
            y += (30 + r.f() * 30) * s
        }
        let sh = R(x - 20 * s, bot - (bot - top) * 0.25, x + w + 20 * s, bot)
        g.lin(CGPath(rect: sh, transform: nil), 0, sh.minY, 0, sh.maxY, [0x00E8B07A, 0x88E8B07A])
        g.c.restoreGState()
        g.stroke(p, 0x557A2E14, 2.5 * s)
    }

    static func butte(_ g: G, _ x: CGFloat, _ h: CGFloat, _ w: CGFloat, _ bh: CGFloat, _ s: CGFloat, _ seed: UInt64) {
        var r = SeededRandom(seed)
        let p = CGMutablePath()
        let top = h - bh
        p.move(to: CGPoint(x: x, y: h))
        p.addLine(to: CGPoint(x: x + w * 0.06, y: top + bh * 0.3))
        p.addLine(to: CGPoint(x: x + w * 0.1, y: top + 12 * s))
        for i in 0...5 {
            p.addLine(to: CGPoint(x: x + w * 0.12 + w * 0.76 * CGFloat(i) / 5, y: top + r.f() * 14 * s))
        }
        p.addLine(to: CGPoint(x: x + w * 0.9, y: top + 14 * s))
        p.addLine(to: CGPoint(x: x + w * 0.95, y: top + bh * 0.35))
        p.addLine(to: CGPoint(x: x + w, y: h))
        p.closeSubpath()
        rockPaint(g, p, x, w, top, h, s, seed, evenOdd: false)
    }

    static func archRock(_ g: G, _ x: CGFloat, _ h: CGFloat, _ w: CGFloat, _ bh: CGFloat, _ s: CGFloat, _ seed: UInt64) {
        let p = CGMutablePath()
        let top = h - bh
        p.move(to: CGPoint(x: x, y: h))
        p.addLine(to: CGPoint(x: x + w * 0.04, y: top + bh * 0.25))
        p.addQuadCurve(to: CGPoint(x: x + w * 0.35, y: top + 4 * s), control: CGPoint(x: x + w * 0.1, y: top - 6 * s))
        p.addQuadCurve(to: CGPoint(x: x + w * 0.9, y: top + 10 * s), control: CGPoint(x: x + w * 0.65, y: top - 10 * s))
        p.addLine(to: CGPoint(x: x + w * 0.96, y: top + bh * 0.3))
        p.addLine(to: CGPoint(x: x + w, y: h))
        p.closeSubpath()
        // hole: only the part of the ellipse that is inside the rock (the rest is below the image)
        p.addEllipse(in: R(x + w * 0.22, top + bh * 0.3, x + w * 0.78, h + bh * 0.55))
        rockPaint(g, p, x, w, top, h, s, seed, evenOdd: true)
    }

    static func nearLayer(_ tw: CGFloat, _ h: CGFloat, _ s: CGFloat) -> UIImage {
        renderImage(tw, h) { g in
            var r = SeededRandom(21)
            let waves = max(2, Int((tw / (420 * s)).rounded()))
            let base = h * 0.45
            let d = CGMutablePath()
            d.move(to: CGPoint(x: 0, y: h))
            d.addLine(to: CGPoint(x: 0, y: base))
            for i in 0..<waves {
                let x0 = tw * CGFloat(i) / CGFloat(waves), x1 = tw * CGFloat(i + 1) / CGFloat(waves)
                d.addQuadCurve(to: CGPoint(x: x1, y: base), control: CGPoint(x: (x0 + x1) / 2, y: base - h * 0.28))
            }
            d.addLine(to: CGPoint(x: tw, y: h))
            d.closeSubpath()
            for _ in 0..<(waves * 3) {
                let x = r.f() * tw
                let kind = r.f()
                let a = r.f(), b = r.f()
                for k in -1...1 {
                    g.translate(CGFloat(k) * tw, 0) {
                        if kind < 0.45 { saguaro(g, x, base + h * 0.05, (40 + a * 40) * s, s) }
                        else if kind < 0.75 { shrub(g, x, base + h * 0.08, (18 + b * 16) * s, 0xFF8A9E52) }
                        else { rock(g, x, base + h * 0.1, (22 + b * 22) * s, s) }
                    }
                }
            }
            g.lin(d, 0, base - h * 0.28, 0, h, [0xFFF5D39C, 0xFFEBBF80, 0xFFE0AA68], [0, 0.5, 1])
            for _ in 0..<(waves * 5) {
                let x = r.f() * tw, y = base + r.f() * (h - base)
                g.stroke(linePath(x, y, x + (30 + r.f() * 50) * s, y - 3 * s), 0x33B9783E, 2 * s)
            }
            for _ in 0..<(waves * 2) {
                let x = r.f() * tw
                let y = base + h * 0.25 + r.f() * h * 0.3
                let isShrub = r.bool()
                let a = r.f()
                for k in -1...1 {
                    g.translate(CGFloat(k) * tw, 0) {
                        if isShrub { shrub(g, x, y, (16 + a * 10) * s, 0xFF7E9446) } else { rock(g, x, y, (16 + a * 16) * s, s) }
                    }
                }
            }
        }
    }

    static func saguaro(_ g: G, _ x: CGFloat, _ base: CGFloat, _ hgt: CGFloat, _ s: CGFloat) {
        let col: UInt32 = 0xFF6F9A4E
        let w = hgt * 0.22
        g.fill(rrectPath(R(x - w / 2, base - hgt, x + w / 2, base + 4 * s), w / 2), col)
        g.fill(rrectPath(R(x - w * 1.6, base - hgt * 0.7, x - w * 1.0, base - hgt * 0.35), w * 0.3), col)
        g.fill(CGPath(rect: R(x - w * 1.6, base - hgt * 0.42, x, base - hgt * 0.32), transform: nil), col)
        g.fill(rrectPath(R(x + w * 1.0, base - hgt * 0.8, x + w * 1.6, base - hgt * 0.45), w * 0.3), col)
        g.fill(CGPath(rect: R(x, base - hgt * 0.52, x + w * 1.6, base - hgt * 0.42), transform: nil), col)
        g.stroke(linePath(x, base - hgt + w * 0.5, x, base), 0x553E6A2A, 1.5 * s)
    }

    static func shrub(_ g: G, _ x: CGFloat, _ base: CGFloat, _ sz: CGFloat, _ col: UInt32) {
        let p = CGMutablePath()
        for i in -4...4 {
            let a = (-90 + CGFloat(i) * 16) * .pi / 180
            let l = sz * (0.7 + 0.3 * (1 - abs(CGFloat(i)) / 4))
            p.move(to: CGPoint(x: x, y: base))
            p.addLine(to: CGPoint(x: x + cos(a) * l, y: base + sin(a) * l))
        }
        g.stroke(p, col, sz * 0.12)
    }

    static func rock(_ g: G, _ x: CGFloat, _ base: CGFloat, _ sz: CGFloat, _ s: CGFloat) {
        let rr = ovalPath(R(x - sz, base - sz * 0.75, x + sz, base + sz * 0.15))
        g.lin(rr, x - sz, 0, x + sz, 0, [0xFFD1966A, 0xFFAE6F45, 0xFF8A5232])
        g.stroke(rr, 0x667A3E1E, 1.5 * s)
    }

    static func groundLayer(_ tw: CGFloat, _ h: CGFloat, _ s: CGFloat) -> UIImage {
        renderImage(tw, h) { g in
            var r = SeededRandom(31)
            let top = 14 * s
            let waves = max(2, Int((tw / (180 * s)).rounded()))
            let p = CGMutablePath()
            p.move(to: CGPoint(x: 0, y: h))
            p.addLine(to: CGPoint(x: 0, y: top))
            for i in 0..<waves {
                let x0 = tw * CGFloat(i) / CGFloat(waves), x1 = tw * CGFloat(i + 1) / CGFloat(waves)
                p.addQuadCurve(to: CGPoint(x: x1, y: top), control: CGPoint(x: (x0 + x1) / 2, y: top - 10 * s))
            }
            p.addLine(to: CGPoint(x: tw, y: h))
            p.closeSubpath()
            g.lin(p, 0, 0, 0, h, [0xFFF4CF92, 0xFFE6B574, 0xFFD39A58], [0, 0.35, 1])
            g.stroke(p, 0xFFC88A4A, 3 * s)
            for _ in 0..<(waves * 8) {
                let x = r.f() * tw, y = top + 14 * s + r.f() * (h - top - 20 * s)
                let rr = (2 + r.f() * 5) * s
                let col: UInt32 = r.bool() ? 0x55A0663A : 0x66FFF0D0
                for k in -1...1 {
                    let xx = x + CGFloat(k) * tw
                    g.fill(ovalPath(R(xx - rr, y - rr * 0.6, xx + rr, y + rr * 0.6)), col)
                }
            }
            for _ in 0..<waves {
                let x = r.f() * tw
                let tuft = r.f() < 0.6
                let sz = (14 + r.f() * 14) * s
                for k in -1...1 {
                    g.translate(CGFloat(k) * tw, 0) {
                        if tuft { shrub(g, x, top + 8 * s, sz, 0xFF8BA24E) } else { rock(g, x, top + 10 * s, sz * 0.8, s) }
                    }
                }
            }
        }
    }

    // ------------------------------------------------------------- sky, clouds, particles

    static func sky(_ w: CGFloat, _ h: CGFloat, sunX: CGFloat, sunY: CGFloat, glowR: CGFloat, sunR: CGFloat) -> UIImage {
        renderImage(w, h) { g in
            let all = CGPath(rect: R(0, 0, w, h), transform: nil)
            g.lin(all, 0, 0, 0, h, [0xFF7FA9DD, 0xFFAFB6E2, 0xFFE9C0C4, 0xFFFAD6A6], [0, 0.4, 0.75, 1])
            g.rad(all, sunX, sunY, glowR, [0xCCFFF7D6, 0x66FFE2A6, 0x00FFD49A], [0, 0.35, 1])
            g.fill(circlePath(sunX, sunY, sunR), 0xFFFFF6D2)
        }
    }

    static func cloud(_ k: CGFloat) -> UIImage {
        renderImage(3.4 * k, 1.3 * k) { g in
            let x = 1.7 * k, y = 0.7 * k
            g.fill(ovalPath(R(x - k * 1.6, y - k * 0.35, x + k * 1.6, y + k * 0.35)), 0x99FFFFFF)
            g.fill(ovalPath(R(x - k * 0.9, y - k * 0.6, x + k * 0.5, y + k * 0.2)), 0x99FFFFFF)
            g.fill(ovalPath(R(x - k * 0.1, y - k * 0.5, x + k * 1.1, y + k * 0.25)), 0x99FFFFFF)
        }
    }

    static func gradientRect(_ w: CGFloat, _ h: CGFloat, _ cols: [UInt32]) -> UIImage {
        renderImage(w, h) { g in g.lin(CGPath(rect: R(0, 0, w, h), transform: nil), 0, 0, 0, h, cols) }
    }

    static func dot(_ d: CGFloat) -> UIImage { renderImage(d, d) { g in g.fill(circlePath(d / 2, d / 2, d / 2), 0xFFFFFFFF) } }

    static func feather(_ d: CGFloat) -> UIImage {
        renderImage(d * 2, d * 0.8) { g in g.fill(ovalPath(R(0, 0, d * 2, d * 0.8)), 0xFFFFFFFF) }
    }

    static func sparkle(_ d: CGFloat) -> UIImage {
        renderImage(d * 2, d * 2) { g in
            g.fill(CGPath(rect: R(d * 0.8, 0, d * 1.2, d * 2), transform: nil), 0xFFFFFFFF)
            g.fill(CGPath(rect: R(0, d * 0.8, d * 2, d * 1.2), transform: nil), 0xFFFFFFFF)
        }
    }

    /// Text rendered to an image (used for scores and labels on sprites).
    static func label(_ s: String, _ f: UIFont, _ col: UInt32, stroke: UInt32? = nil, sw: CGFloat = 0) -> UIImage {
        let w = textWidth(s, f) + sw + 4
        let h = f.ascender - f.descender + sw + 4
        return renderImage(w, h) { g in
            g.text(s, f, col, w / 2, sw / 2 + 2 + f.ascender, stroke: stroke, sw: sw)
        }
    }
}
