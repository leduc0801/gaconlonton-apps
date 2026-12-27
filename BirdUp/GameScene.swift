import SpriteKit
import UIKit

protocol GameHost: AnyObject {
    func share(_ text: String)
    func haptic()
}

/// Game logic + rendering. Logic uses top-left coordinates (y down), like the Android version;
/// every frame the scene is "painted" by reusing a pool of sprites.
final class GameScene: SKScene {
    enum St { case home, ready, play, pause, dying, over }
    enum Panel { case none, top, stats }

    struct Pipe { var x: CGFloat; var gapY: CGFloat; var gap: CGFloat; var scored: Bool }
    struct Coin { var x: CGFloat; var y: CGFloat; var taken: Bool; var t: CGFloat }
    struct Btn { let id: String; let rect: CGRect; let tex: SKTexture }

    let store = Store()
    let sfx = Sfx()
    weak var host: GameHost?

    var state: St = .home
    var panel: Panel = .none
    var W: CGFloat = 0, H: CGFloat = 0
    var s: CGFloat = 1, u: CGFloat = 1
    var topSafe: CGFloat = 0, botSafe: CGFloat = 0
    var insetTop: CGFloat = 0, insetBot: CGFloat = 0
    var groundTop: CGFloat = 0, groundH: CGFloat = 0, horizonY: CGFloat = 0
    var isReady = false

    // art
    var far: SKTexture!, mid: SKTexture!, near: SKTexture!, ground: SKTexture!, sky: SKTexture!, floorTex: SKTexture!
    var coinTex: SKTexture!, coinSmall: SKTexture!, logo: SKTexture!
    var signOver: SKTexture!, signPause: SKTexture!, signTopTex: SKTexture!, signStats: SKTexture!
    var birdFrames: [SKTexture] = [], heroFrames: [SKTexture] = []
    var btnPlay: SKTexture!, btnReplay: SKTexture!, btnResume: SKTexture!
    var rbTrophy: SKTexture!, rbStats: SKTexture!, rbSound: SKTexture!, rbMute: SKTexture!
    var rbHome: SKTexture!, rbShare: SKTexture!, rbPause: SKTexture!, rbClose: SKTexture!
    var cactus = Art.Cactus()
    var cactusTex: SKTexture!
    var cloudTex: [SKTexture] = []
    var white: SKTexture!, dotTex: SKTexture!, featherTex: SKTexture!, sparkleTex: SKTexture!
    var ringTex: SKTexture!, tapDotTex: SKTexture!, rowTex: SKTexture!, badgeTex: SKTexture!
    var trophy24: SKTexture!, trophy20: SKTexture!
    var tw: CGFloat = 0

    // world
    var scrollX: CGFloat = 0, scrollSpeed: CGFloat = 0
    var bx: CGFloat = 0, by: CGFloat = 0, vy: CGFloat = 0, rot: CGFloat = 0, birdR: CGFloat = 0
    var frameT: CGFloat = 0
    var frameIdx = 0
    var score = 0, runCoins = 0, flaps = 0
    var newBest = false
    var scoreBump: CGFloat = 0, flashA: CGFloat = 0, shakeT: CGFloat = 0, deadT: CGFloat = 0
    var panelT: CGFloat = 0, stateT: CGFloat = 0, trailT: CGFloat = 0
    var pipes: [Pipe] = []
    var coins: [Coin] = []
    var nextPipeX: CGFloat = 0

    // particles
    static let MAXP = 260
    var px = [CGFloat](repeating: 0, count: GameScene.MAXP), py = [CGFloat](repeating: 0, count: GameScene.MAXP)
    var pvx = [CGFloat](repeating: 0, count: GameScene.MAXP), pvy = [CGFloat](repeating: 0, count: GameScene.MAXP)
    var plife = [CGFloat](repeating: 0, count: GameScene.MAXP), pmax = [CGFloat](repeating: 1, count: GameScene.MAXP)
    var psz = [CGFloat](repeating: 0, count: GameScene.MAXP), prot = [CGFloat](repeating: 0, count: GameScene.MAXP)
    var pcol = [UInt32](repeating: 0, count: GameScene.MAXP), ptype = [Int](repeating: 0, count: GameScene.MAXP)

    // clouds: x (0..1 of tile), y (0..1 of H), scale
    let clouds: [(CGFloat, CGFloat, CGFloat)] = [(0.12, 0.12, 1), (0.55, 0.07, 0.8), (0.85, 0.2, 1.2), (0.35, 0.27, 0.7)]

    // buttons
    var btns: [Btn] = []
    var pressed: String?

    // sprite pool
    private var pool: [SKSpriteNode] = []
    private var idx = 0
    private var ox: CGFloat = 0, oy: CGFloat = 0
    private var textCache: [String: SKTexture] = [:]
    private var lastTime: TimeInterval = 0

    // MARK: - lifecycle

    override func didMove(to view: SKView) {
        backgroundColor = C(0xFFF2C890)
        anchorPoint = .zero
        isUserInteractionEnabled = true
        sfx.on = store.sound
        setSize(size.width, size.height)
    }

    override func didChangeSize(_ oldSize: CGSize) {
        super.didChangeSize(oldSize)
        setSize(size.width, size.height)
    }

    func setInsets(top: CGFloat, bottom: CGFloat) {
        insetTop = top
        insetBot = bottom
        topSafe = max(insetTop, 12 * u) + 8
        botSafe = max(insetBot, 10 * u)
    }

    // MARK: - layout

    func setSize(_ w: CGFloat, _ h: CGFloat) {
        if w <= 0 || h <= 0 { return }
        if isReady && w == W && h == H { return }
        W = w; H = h
        s = H / 1000
        u = min(W / 700, H / 1350)
        topSafe = max(insetTop, 12 * u) + 8
        botSafe = max(insetBot, 10 * u)
        groundH = 118 * s
        groundTop = H - groundH
        horizonY = groundTop - 0.24 * H
        birdR = 34 * s
        tw = max(W, 820 * s)
        textCache.removeAll()

        func T(_ i: UIImage) -> SKTexture { SKTexture(image: i) }
        far = T(Art.farLayer(tw, 0.26 * H, s))
        mid = T(Art.midLayer(tw, 0.34 * H, s))
        near = T(Art.nearLayer(tw, 0.22 * H, s))
        ground = T(Art.groundLayer(max(W, 600 * s), groundH + 16 * s, s))
        sky = T(Art.sky(W, horizonY + 0.03 * H, sunX: W * 0.8, sunY: horizonY - 0.03 * H, glowR: 0.22 * H, sunR: 0.045 * H))
        let floorTop = horizonY + 0.025 * H
        floorTex = T(Art.gradientRect(W, groundTop + 2 - floorTop, [0xFFEBC48E, 0xFFE2AE70]))
        cactus = Art.cactus(s, H)
        cactusTex = T(cactus.image)
        let coinImg = Art.coin(22 * s)
        coinTex = T(coinImg)
        let coinSmallImg = Art.coin(17 * u)
        coinSmall = T(coinSmallImg)
        let wings: [CGFloat] = [-1, -0.35, 0.45, 1, 0.45, -0.35]
        birdFrames = []; heroFrames = []
        for i in 0..<6 {
            let ph = CGFloat(i) * .pi * 2 / 6
            birdFrames.append(T(Art.birdFrame(birdR, wings[i], ph)))
            heroFrames.append(T(Art.birdFrame(82 * u, wings[i], ph)))
        }
        logo = T(Art.logo(u))
        signOver = T(Art.sign(u, L("GAME OVER", "GAME OVER")))
        signPause = T(Art.sign(u, L("TẠM DỪNG", "PAUSED")))
        signTopTex = T(Art.sign(u, L("BẢNG VÀNG", "TOP SCORES")))
        signStats = T(Art.sign(u, L("THỐNG KÊ", "STATS")))
        btnPlay = T(Art.pillButton(470 * u, 124 * u, L("CHƠI NGAY", "PLAY NOW")))
        btnReplay = T(Art.pillButton(310 * u, 108 * u, L("CHƠI LẠI", "REPLAY")))
        btnResume = T(Art.pillButton(310 * u, 108 * u, L("CHƠI TIẾP", "RESUME")))
        let rd = 112 * u
        rbTrophy = T(Art.roundButton(rd, "trophy"))
        rbStats = T(Art.roundButton(rd, "stats"))
        rbSound = T(Art.roundButton(rd, "sound"))
        rbMute = T(Art.roundButton(rd, "mute"))
        rbHome = T(Art.roundButton(rd, "home"))
        rbShare = T(Art.roundButton(rd, "share"))
        rbClose = T(Art.roundButton(rd, "close"))
        rbPause = T(Art.roundButton(88 * u, "pause"))
        cloudTex = clouds.map { T(Art.cloud($0.2 * 60 * s)) }
        white = T(renderImage(4, 4) { g in g.fill(CGPath(rect: R(0, 0, 4, 4), transform: nil), 0xFFFFFFFF) })
        dotTex = T(Art.dot(32))
        featherTex = T(Art.feather(24))
        sparkleTex = T(Art.sparkle(24))
        let ringR = 50 * u, ringW = 6 * u
        ringTex = T(renderImage(2 * ringR + ringW, 2 * ringR + ringW) { g in
            g.stroke(circlePath(ringR + ringW / 2, ringR + ringW / 2, ringR), 0xFFFFFFFF, ringW)
        })
        let td = 16 * u
        tapDotTex = T(renderImage(2 * td + 4 * u, 2 * td + 4 * u) { g in
            let c = td + 2 * u
            g.fill(circlePath(c, c, td), 0xEEFFFFFF)
            g.stroke(circlePath(c, c, td), 0xFF5A2C10, 4 * u)
        })
        rowTex = T(renderImage(360 * u, 60 * u) { g in g.fill(rrectPath(R(0, 0, 360 * u, 60 * u), 30 * u), 0x33804010) })
        let uu = u
        badgeTex = T(renderImage(112 * uu, 52 * uu) { g in
            let r = R(4 * uu, 4 * uu, 108 * uu, 48 * uu)
            g.fill(rrectPath(r, 22 * uu), 0xFFE5392F)
            g.stroke(rrectPath(r, 22 * uu), 0xFFFFF3DC, 4 * uu)
            let f = uiFont(26 * uu)
            g.text(L("MỚI!", "NEW!"), f, 0xFFFFFFFF, r.midX, g.midBase(f, r.midY))
        })
        trophy24 = trophyTexture(24 * u)
        trophy20 = trophyTexture(20 * u)

        if !isReady {
            by = H * 0.42
        } else if state == .play || state == .dying || state == .pause || state == .ready {
            // screen size changed (rotation / split view): restart the round so the world fits
            bx = min(W * 0.3, 300 * s)
            toReady()
        }
        bx = min(W * 0.3, 300 * s)
        isReady = true
    }

    private func trophyTexture(_ sz: CGFloat) -> SKTexture {
        SKTexture(image: renderImage(2 * sz, 2 * sz) { g in Art.trophy(g, sz, sz, sz, 0xFFF4B526, 0xFF8A5A10) })
    }

    // MARK: - flow

    func resetWorld() {
        pipes.removeAll()
        coins.removeAll()
        score = 0; runCoins = 0; flaps = 0; newBest = false
        by = H * 0.42; vy = 0; rot = 0
        scrollSpeed = 230 * s
        nextPipeX = W + 160 * s
        for i in 0..<GameScene.MAXP { plife[i] = 0 }
    }

    func toReady() {
        resetWorld()
        state = .ready
        stateT = 0
        panel = .none
    }

    func flap() {
        vy = -620 * s
        flaps += 1
        frameIdx = 0
        frameT = 0
        sfx.play(.flap)
        for _ in 0..<5 {
            emit(bx - birdR * 0.6, by + birdR * 0.2, -60 * s - rf() * 80 * s, (rf() - 0.3) * 90 * s,
                 0.35, 4 * s + rf() * 3 * s, 0xFFFFE9A0, 0)
        }
    }

    func die() {
        state = .dying
        stateT = 0
        flashA = 1
        shakeT = 0.35
        vy = min(vy, -250 * s)
        sfx.play(.hit)
        host?.haptic()
        for _ in 0..<12 {
            let a = rf() * 6.283, v = (80 + rf() * 220) * s
            emit(bx, by, cos(a) * v, sin(a) * v - 80 * s, 0.9 + rf() * 0.5,
                 9 * s + rf() * 6 * s, Bool.random() ? 0xFFFFD84A : 0xFFFFF2B0, 1)
        }
    }

    func gameOver() {
        state = .over
        stateT = 0
        panelT = 0
        newBest = store.recordRun(score: score, coinsGot: runCoins, flaps: flaps)
        sfx.play(.fall)
    }

    func onPauseApp() {
        if state == .play { state = .pause; stateT = 0 }
    }

    // MARK: - input

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let t = touches.first, let v = view else { return }
        let p = t.location(in: v)
        touch(down: true, p.x, p.y)
    }

    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let t = touches.first, let v = view else { return }
        let p = t.location(in: v)
        touch(down: false, p.x, p.y)
    }

    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) {
        pressed = nil
    }

    func touch(down: Bool, _ x: CGFloat, _ y: CGFloat) {
        guard isReady else { return }
        layoutButtons()
        if down {
            pressed = nil
            for b in btns where b.rect.insetBy(dx: -10 * u, dy: -10 * u).contains(CGPoint(x: x, y: y)) {
                pressed = b.id
                break
            }
            if pressed != nil { return }
            if panel != .none { panel = .none; click(); return }
            if state == .play { flap() }
            else if state == .ready { state = .play; stateT = 0; flap() }
        } else {
            guard let id = pressed else { return }
            pressed = nil
            for b in btns where b.id == id && b.rect.insetBy(dx: -24 * u, dy: -24 * u).contains(CGPoint(x: x, y: y)) {
                action(id)
            }
        }
    }

    private func click() { sfx.play(.click) }

    func action(_ id: String) {
        click()
        switch id {
        case "play", "replay": toReady()
        case "resume": state = .play; stateT = 0; vy = min(vy, 0)
        case "pause": state = .pause; stateT = 0
        case "home": state = .home; stateT = 0; panel = .none
        case "trophy": panel = .top; panelT = 0
        case "stats": panel = .stats; panelT = 0
        case "close": panel = .none
        case "sound":
            let on = !store.sound
            store.sound = on
            sfx.on = on
            if on { sfx.play(.click) }
        case "share":
            host?.share(L("Mình vừa đạt \(score) điểm trong Bird Up! Kỷ lục của mình: \(store.best). Thử vượt qua xem!", "I just scored \(score) in Bird Up! My best: \(store.best). Can you beat it?"))
        default: break
        }
    }

    func signTop() -> CGFloat { H * 0.47 - 300 * u }

    func layoutButtons() {
        btns.removeAll()
        let cx = W / 2
        if panel != .none {
            let sy = signY(panelT) + 480 * u + 34 * u
            add("close", rbClose, cx - rbClose.size().width / 2, sy)
            return
        }
        switch state {
        case .home:
            let py = H - botSafe - 330 * u
            add("play", btnPlay, cx - btnPlay.size().width / 2, py)
            let ry = H - botSafe - 160 * u
            let d = rbTrophy.size().width
            add("trophy", rbTrophy, cx - 175 * u - d / 2, ry)
            add("stats", rbStats, cx - d / 2, ry)
            add("sound", store.sound ? rbSound : rbMute, cx + 175 * u - d / 2, ry)
        case .play:
            add("pause", rbPause, 26 * u, topSafe + 14 * u)
        case .pause, .over:
            let sy = signY(stateT) + 480 * u + 34 * u
            let mainB: SKTexture = state == .over ? btnReplay : btnResume
            add(state == .over ? "replay" : "resume", mainB, cx - mainB.size().width / 2, sy)
            let d = rbHome.size().width
            let yy = sy + (mainB.size().height - d) / 2
            add("home", rbHome, cx - 225 * u - d / 2, yy)
            if state == .over { add("share", rbShare, cx + 225 * u - d / 2, yy) }
            else { add("sound", store.sound ? rbSound : rbMute, cx + 225 * u - d / 2, yy) }
        default:
            break
        }
    }

    private func add(_ id: String, _ t: SKTexture, _ x: CGFloat, _ y: CGFloat) {
        btns.append(Btn(id: id, rect: CGRect(x: x, y: y, width: t.size().width, height: t.size().height), tex: t))
    }

    // MARK: - update

    override func update(_ currentTime: TimeInterval) {
        var dt = lastTime == 0 ? 1.0 / 60 : currentTime - lastTime
        lastTime = currentTime
        if dt <= 0 { dt = 1.0 / 60 }
        step(CGFloat(dt))
        render()
    }

    func step(_ dtIn: CGFloat) {
        guard isReady else { return }
        let dt = min(dtIn, 0.034)
        #if DEBUG
        snapTick()
        #endif
        stateT += dt
        panelT += dt
        if flashA > 0 { flashA = max(0, flashA - dt * 3.5) }
        if shakeT > 0 { shakeT = max(0, shakeT - dt) }
        if scoreBump > 0 { scoreBump = max(0, scoreBump - dt * 4) }

        let fps: CGFloat = state == .play ? (vy < 0 ? 22 : 12) : 11
        if state != .dying && state != .over && state != .pause {
            frameT += dt * fps
            while frameT >= 1 { frameT -= 1; frameIdx = (frameIdx + 1) % 6 }
        }

        let scrolling = state == .home || state == .ready || state == .play
        if scrolling { scrollX += (state == .play ? scrollSpeed : 120 * s) * dt }

        switch state {
        case .ready:
            by = H * 0.42 + sin(stateT * 5) * 12 * s
            rot = 0
            trail(dt)
        case .play:
            physics(dt)
            if state == .play { world(dt) }
            trail(dt)
        case .dying:
            vy += 2300 * s * dt
            by += vy * dt
            rot = min(90, rot + 420 * dt)
            if by >= groundTop - birdR * 0.8 {
                by = groundTop - birdR * 0.8
                deadT += dt
                if deadT > 0.45 { gameOver() }
            } else {
                deadT = 0
            }
        default:
            break
        }
        particles(dt)
    }

    private func physics(_ dt: CGFloat) {
        vy += 1900 * s * dt
        if vy > 820 * s { vy = 820 * s }
        by += vy * dt
        if by < birdR { by = birdR; vy = 0 }
        let target: CGFloat = vy < 0 ? -22 : min(85, -22 + (vy / (820 * s)) * 110)
        rot += (target - rot) * min(1, dt * (vy < 0 ? 18 : 6))
        if by + birdR * 0.82 >= groundTop { by = groundTop - birdR * 0.82; if !snapGod { die() } }
    }

    private func world(_ dt: CGFloat) {
        scrollSpeed = (230 + CGFloat(min(score, 50)) * 1.6) * s
        let dx = scrollSpeed * dt
        nextPipeX -= dx
        while nextPipeX < W + 260 * s {
            spawnPipe(nextPipeX)
            nextPipeX += 380 * s
        }
        let k = cactus
        let hit = birdR * 0.76
        var i = pipes.count - 1
        while i >= 0 {
            pipes[i].x -= dx
            if pipes[i].x + k.cw + k.armExt < -20 * s { pipes.remove(at: i); i -= 1; continue }
            if !pipes[i].scored && pipes[i].x + k.cw / 2 < bx {
                pipes[i].scored = true
                score += 1
                scoreBump = 1
                sfx.play(.point)
            }
            if state == .play && !snapGod && collides(pipes[i], bx, by, hit) { die(); return }
            i -= 1
        }
        i = coins.count - 1
        while i >= 0 {
            coins[i].x -= dx
            coins[i].t += dt
            if coins[i].x < -40 * s { coins.remove(at: i); i -= 1; continue }
            if !coins[i].taken {
                let ddx = coins[i].x - bx, ddy = coins[i].y - by
                let rr = birdR + 18 * s
                if ddx * ddx + ddy * ddy < rr * rr {
                    coins[i].taken = true
                    runCoins += 1
                    sfx.play(.coin)
                    for _ in 0..<10 {
                        let a = rf() * 6.283, v = (60 + rf() * 160) * s
                        emit(coins[i].x, coins[i].y, cos(a) * v, sin(a) * v, 0.5, 6 * s, 0xFFFFE066, 2)
                    }
                }
            }
            i -= 1
        }
    }

    fileprivate func spawnPipe(_ x: CGFloat) {
        let gap = max(250, 315 - CGFloat(score) * 1.4) * s
        let minC = 120 * s + gap / 2, maxC = groundTop - 110 * s - gap / 2
        var c = minC + rf() * max(0, maxC - minC)
        if let last = pipes.last {
            let prev = last.gapY
            let lim = 270 * s
            c = min(max(c, prev - lim), prev + lim)
            // coins between previous and this cactus
            if rf() < 0.4 {
                let midX = (last.x + x) / 2 + cactus.cw / 2
                for j in -1...1 {
                    let t = 0.5 + CGFloat(j) * 0.17
                    let cy = prev + (c - prev) * t - (1 - abs(CGFloat(j))) * 30 * s
                    coins.append(Coin(x: midX + CGFloat(j) * 62 * s, y: cy, taken: false, t: rf() * 6))
                }
            }
        }
        pipes.append(Pipe(x: x, gapY: c, gap: gap, scored: false))
        if rf() < 0.55 { coins.append(Coin(x: x + cactus.cw / 2, y: c, taken: false, t: rf() * 6)) }
    }

    private func collides(_ p: Pipe, _ cx: CGFloat, _ cy: CGFloat, _ r: CGFloat) -> Bool {
        let k = cactus
        let x = p.x
        let yb = p.gapY + p.gap / 2, yt = p.gapY - p.gap / 2
        if cx + r < x - k.armExt || cx - r > x + k.cw + k.armExt { return false }
        if circleRect(cx, cy, r, x, yb + k.cw / 2, x + k.cw, H * 2) { return true }
        if circleCircle(cx, cy, r, x + k.cw / 2, yb + k.cw / 2, k.cw / 2) { return true }
        if arms(cx, cy, r, x, yb, 1) { return true }
        if circleRect(cx, cy, r, x, -H, x + k.cw, yt - k.cw / 2) { return true }
        if circleCircle(cx, cy, r, x + k.cw / 2, yt - k.cw / 2, k.cw / 2) { return true }
        return arms(cx, cy, r, x, yt, -1)
    }

    private func arms(_ cx: CGFloat, _ cy: CGFloat, _ r: CGFloat, _ x: CGFloat, _ y0: CGFloat, _ dir: CGFloat) -> Bool {
        let k = cactus
        let s4 = 4 * s
        let lax = x - k.armExt + s4
        if rectHit(cx, cy, r, lax, y0, k.lTop + k.armW * 0.3, k.lBot, k.armW, dir) { return true }
        if rectHit(cx, cy, r, lax, y0, k.lBot - k.armW, k.lBot, x - lax, dir) { return true }
        let rax = x + k.cw + k.armExt - k.armW - s4
        if rectHit(cx, cy, r, rax, y0, k.rTop + k.armW * 0.3, k.rBot, k.armW, dir) { return true }
        return rectHit(cx, cy, r, x + k.cw, y0, k.rBot - k.armW, k.rBot, rax + k.armW - (x + k.cw), dir)
    }

    private func rectHit(_ cx: CGFloat, _ cy: CGFloat, _ r: CGFloat, _ left: CGFloat, _ y0: CGFloat,
                         _ d0: CGFloat, _ d1: CGFloat, _ w: CGFloat, _ dir: CGFloat) -> Bool {
        let t = dir > 0 ? y0 + d0 : y0 - d1
        let b = dir > 0 ? y0 + d1 : y0 - d0
        return circleRect(cx, cy, r, left, t, left + w, b)
    }

    private func circleRect(_ cx: CGFloat, _ cy: CGFloat, _ r: CGFloat, _ l: CGFloat, _ t: CGFloat, _ rr: CGFloat, _ b: CGFloat) -> Bool {
        let nx = max(l, min(cx, rr)), ny = max(t, min(cy, b))
        let dx = cx - nx, dy = cy - ny
        return dx * dx + dy * dy < r * r
    }

    private func circleCircle(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat, _ x2: CGFloat, _ y2: CGFloat, _ r2: CGFloat) -> Bool {
        let dx = x - x2, dy = y - y2, rr = r + r2
        return dx * dx + dy * dy < rr * rr
    }

    private func trail(_ dt: CGFloat) {
        trailT += dt
        while trailT > 0.035 {
            trailT -= 0.035
            emit(bx - birdR * 1.1, by + birdR * 0.1 + (rf() - 0.5) * birdR * 0.6,
                 -speedOrIdle() * 0.25 - rf() * 30 * s, (rf() - 0.5) * 30 * s,
                 0.55, 2.5 * s + rf() * 3 * s, Bool.random() ? 0xFFFFE27A : 0xFFFFF6C8, 0)
        }
    }

    private func speedOrIdle() -> CGFloat { state == .play ? scrollSpeed : 120 * s }

    private func rf() -> CGFloat { CGFloat.random(in: 0..<1) }

    private func emit(_ x: CGFloat, _ y: CGFloat, _ vx: CGFloat, _ vy: CGFloat, _ life: CGFloat, _ size: CGFloat,
                      _ col: UInt32, _ type: Int) {
        for i in 0..<GameScene.MAXP where plife[i] <= 0 {
            px[i] = x; py[i] = y; pvx[i] = vx; pvy[i] = vy; plife[i] = life; pmax[i] = life
            psz[i] = size; pcol[i] = col; ptype[i] = type; prot[i] = rf() * 360
            return
        }
    }

    private func particles(_ dt: CGFloat) {
        let moving = state == .home || state == .ready || state == .play
        let sc = moving ? speedOrIdle() : 0
        for i in 0..<GameScene.MAXP where plife[i] > 0 {
            plife[i] -= dt
            px[i] += pvx[i] * dt - (ptype[i] == 1 ? sc * dt * 0.5 : 0)
            py[i] += pvy[i] * dt
            if ptype[i] == 1 { pvy[i] += 500 * s * dt; pvx[i] *= 0.98; prot[i] += 200 * dt }
        }
    }

    // MARK: - sprite painter

    /// Draws texture t with its top-left at (x, y) in top-left coordinates.
    /// Rotation (degrees, clockwise) and scale are applied around the pivot (px, py), default the centre.
    private func spr(_ t: SKTexture, _ x: CGFloat, _ y: CGFloat, w: CGFloat? = nil, h: CGFloat? = nil,
                     rot: CGFloat = 0, px pvx0: CGFloat? = nil, py pvy0: CGFloat? = nil,
                     sx: CGFloat = 1, sy: CGFloat = 1, alpha: CGFloat = 1, tint: UIColor? = nil) {
        let ww = max(0.01, w ?? t.size().width), hh = max(0.01, h ?? t.size().height)
        let pX = pvx0 ?? (x + ww / 2), pY = pvy0 ?? (y + hh / 2)
        let n: SKSpriteNode
        if idx < pool.count {
            n = pool[idx]
        } else {
            n = SKSpriteNode()
            n.colorBlendFactor = 1
            addChild(n)
            pool.append(n)
        }
        idx += 1
        n.isHidden = false
        n.texture = t
        n.xScale = 1
        n.yScale = 1
        n.size = CGSize(width: ww, height: hh)
        n.anchorPoint = CGPoint(x: (pX - x) / ww, y: 1 - (pY - y) / hh)
        n.position = CGPoint(x: pX + ox, y: H - (pY + oy))
        n.zRotation = -rot * .pi / 180
        n.xScale = sx
        n.yScale = sy
        n.alpha = alpha
        n.color = tint ?? .white
        n.zPosition = CGFloat(idx)
    }

    private func rect(_ l: CGFloat, _ t: CGFloat, _ w: CGFloat, _ h: CGFloat, _ col: UInt32, alpha: CGFloat = 1) {
        spr(white, l, t, w: w, h: h, alpha: alpha * CGFloat((col >> 24) & 0xFF) / 255, tint: C(col | 0xFF000000))
    }

    private func font(_ size: CGFloat, _ black: Bool) -> UIFont { uiFont(size, black: black) }

    /// Text with baseline at y. align: 0 centre, -1 left, 1 right.
    private func text(_ str: String, _ size: CGFloat, black: Bool, _ col: UInt32, _ x: CGFloat, _ base: CGFloat,
                      align: Int = 0, stroke: UInt32? = nil, sw: CGFloat = 0,
                      sx: CGFloat = 1, pivotX: CGFloat? = nil, pivotY: CGFloat? = nil) {
        let f = font(size, black)
        let key = "\(str)|\(size)|\(black)|\(col)|\(stroke ?? 0)|\(sw)"
        let tex: SKTexture
        if let t = textCache[key] {
            tex = t
        } else {
            if textCache.count > 400 { textCache.removeAll() }
            tex = SKTexture(image: Art.label(str, f, col, stroke: stroke, sw: sw))
            textCache[key] = tex
        }
        let pad = sw / 2 + 2
        let tw = tex.size().width
        let left = align == 0 ? x - tw / 2 : (align < 0 ? x - pad : x - tw + pad)
        let top = base - (pad + f.ascender)
        spr(tex, left, top, px: pivotX, py: pivotY, sx: sx, sy: sx)
    }

    /// Baseline that centres text of this size on cy.
    private func mid(_ size: CGFloat, _ black: Bool, _ cy: CGFloat) -> CGFloat { cy + font(size, black).capHeight / 2 }

    private func cachedTex(_ key: String, _ make: () -> UIImage) -> SKTexture {
        if let t = textCache[key] { return t }
        let t = SKTexture(image: make())
        textCache[key] = t
        return t
    }

    // MARK: - render

    func render() {
        idx = 0
        if isReady { paint() }
        if idx < pool.count { for i in idx..<pool.count { pool[i].isHidden = true } }
    }

    private func paint() {
        if shakeT > 0 {
            let m = shakeT / 0.35 * 10 * s
            ox = (rf() - 0.5) * m
            oy = (rf() - 0.5) * m
        }
        drawScene()
        if state != .home { drawObstacles() }
        drawParticles(front: false)
        if state == .home { drawHome() } else { drawBird() }
        drawParticles(front: true)
        drawGround()
        ox = 0; oy = 0

        if state == .ready || state == .play || state == .pause || state == .dying { drawHud() }
        if state == .ready { drawReadyHint() }
        if state == .pause { drawPause() }
        if state == .over { drawOver() }
        if panel != .none { drawPanel() }
        if flashA > 0 { rect(0, 0, W, H, 0xFFFFFFFF, alpha: flashA * 200 / 255) }
        layoutButtons()
        drawButtons()
    }

    private func drawScene() {
        spr(sky, 0, 0)
        let floorTop = horizonY + 0.025 * H
        for (i, cl) in clouds.enumerated() {
            let x = mod(cl.0 * tw - scrollX * 0.04, tw + 300 * s) - 150 * s
            let y = cl.1 * H + topSafe * 0.5
            let k = cl.2 * 60 * s
            spr(cloudTex[i], x - 1.7 * k, y - 0.7 * k)
        }
        tile(far, scrollX * 0.1, horizonY + 0.03 * H - far.size().height)
        spr(floorTex, 0, floorTop)
        tile(mid, scrollX * 0.28, groundTop - 0.09 * H - mid.size().height)
        tile(near, scrollX * 0.55, groundTop + 6 * s - near.size().height)
    }

    private func drawGround() {
        tile(ground, scrollX, groundTop - 14 * s)
    }

    private func tile(_ t: SKTexture, _ off: CGFloat, _ y: CGFloat) {
        let w = t.size().width
        var x = -mod(off, w)
        while x < W {
            spr(t, x, y)
            x += w
        }
    }

    private func mod(_ a: CGFloat, _ m: CGFloat) -> CGFloat {
        let r = a.truncatingRemainder(dividingBy: m)
        return r < 0 ? r + m : r
    }

    private func drawObstacles() {
        let k = cactus
        for p in pipes {
            let x = p.x
            if x - k.x0 > W || x + k.cw + k.armExt < 0 { continue }
            let yb = p.gapY + p.gap / 2, yt = p.gapY - p.gap / 2
            spr(cactusTex, x - k.x0, yb - k.pad)
            // top cactus: same image flipped upside down
            spr(cactusTex, x - k.x0, yt + k.pad, px: x - k.x0, py: yt + k.pad, sy: -1)
        }
        for c in coins where !c.taken {
            drawCoin(coinTex, c.x, c.y + sin(c.t * 3) * 5 * s, c.t)
        }
    }

    private func drawCoin(_ t: SKTexture, _ x: CGFloat, _ y: CGFloat, _ time: CGFloat) {
        let sx = 0.25 + 0.75 * abs(cos(time * 2.2))
        let w = t.size().width, h = t.size().height
        spr(t, x - w / 2, y - h / 2, px: x, py: y, sx: sx)
    }

    private func drawBird() {
        let f = birdFrames[frameIdx]
        spr(f, bx - 2.5 * birdR, by - 1.75 * birdR, rot: rot, px: bx, py: by)
    }

    private func drawParticles(front: Bool) {
        for i in 0..<GameScene.MAXP where plife[i] > 0 {
            let isFront = ptype[i] != 0
            if isFront != front { continue }
            let a = plife[i] / pmax[i]
            let al = min(1, a * 1.5)
            let col = C(pcol[i] | 0xFF000000)
            if ptype[i] == 1 {
                spr(featherTex, px[i] - psz[i], py[i] - psz[i] * 0.4, w: 2 * psz[i], h: 0.8 * psz[i],
                    rot: prot[i], px: px[i], py: py[i], alpha: al, tint: col)
            } else if ptype[i] == 2 {
                let r = psz[i] * (0.5 + a)
                spr(sparkleTex, px[i] - r, py[i] - r, w: 2 * r, h: 2 * r, alpha: al, tint: col)
            } else {
                let r = psz[i] * (0.4 + 0.6 * a)
                spr(dotTex, px[i] - r, py[i] - r, w: 2 * r, h: 2 * r, alpha: al, tint: col)
            }
        }
    }

    private func drawPill(_ right: CGFloat, _ top: CGFloat, _ v: String, trophy: Bool) {
        let t = cachedTex("pill|\(trophy)|\(v)") {
            Art.pill(u, v, trophyIcon: trophy, coinImage: Art.coin(17 * u))
        }
        spr(t, right - 190 * u, top)
    }

    private func drawHud() {
        let right = W - 24 * u, top = topSafe + 14 * u
        drawPill(right, top, String(store.coins + runCoins), trophy: false)
        drawPill(right, top + 70 * u, String(store.best), trophy: true)
        let sc = 1 + scoreBump * 0.18
        text(String(score), 96 * u, black: true, 0xFFFFFFFF, W / 2, topSafe + 100 * u,
             stroke: 0xFF5A2C10, sw: 16 * u, sx: sc, pivotX: W / 2, pivotY: topSafe + 70 * u)
    }

    private func drawReadyHint() {
        let y = by + birdR * 3.2
        let pulse = 0.5 + 0.5 * sin(stateT * 6)
        text(L("Chạm để bay!", "Tap to fly!"), 46 * u, black: true, 0xFFFFFFFF, W / 2, y + 60 * u, stroke: 0xFF5A2C10, sw: 12 * u)
        let rx = W / 2, ry = y + 130 * u
        let rr = (20 + 30 * pulse) * u
        let k = rr / (50 * u)
        let rs = ringTex.size().width * k
        spr(ringTex, rx - rs / 2, ry - rs / 2, w: rs, h: rs, alpha: 1 - pulse)
        let ds = tapDotTex.size().width
        spr(tapDotTex, rx - ds / 2, ry - ds / 2)
    }

    private func drawHome() {
        let cx = W / 2
        let right = W - 24 * u, top = topSafe + 14 * u
        drawPill(right, top, String(store.coins), trophy: false)
        drawPill(right, top + 70 * u, String(store.best), trophy: true)
        let ly = topSafe + 150 * u + sin(stateT * 1.6) * 5 * u
        spr(logo, cx - logo.size().width / 2, ly)
        let logoBottom = ly + logo.size().height
        let btnTop = H - botSafe - 330 * u
        let hy = (logoBottom + btnTop) / 2 + sin(stateT * 3) * 14 * u
        let hr = 82 * u
        let hx = cx - 10 * u
        if rf() < 0.5 {
            emit(hx - hr * 1.2, hy + hr * 0.1 + (rf() - 0.5) * hr * 0.5, -150 * s - rf() * 60 * s,
                 (rf() - 0.5) * 30 * s, 0.7, 3 * s + rf() * 4 * s, Bool.random() ? 0xFFFFE27A : 0xFFFFF6C8, 0)
        }
        drawCoin(coinTex, hx + hr * 2.0, hy + hr * 0.4 + sin(stateT * 2.4) * 8 * u, stateT * 0.8)
        drawCoin(coinTex, hx + hr * 2.7, hy - hr * 0.3 + sin(stateT * 2.0 + 1) * 8 * u, stateT * 0.8 + 1)
        drawCoin(coinTex, hx + hr * 1.5, hy + hr * 1.2 + sin(stateT * 2.2 + 2) * 8 * u, stateT * 0.8 + 2)
        let f = heroFrames[frameIdx]
        spr(f, hx - 2.5 * hr, hy - 1.75 * hr, rot: -6, px: hx, py: hy)
    }

    private func easeOutBack(_ t: CGFloat) -> CGFloat {
        if t >= 1 { return 1 }
        let c1: CGFloat = 1.5, c3 = c1 + 1
        let x = t - 1
        return 1 + c3 * x * x * x + c1 * x * x
    }

    private func signY(_ t: CGFloat) -> CGFloat {
        let e = easeOutBack(min(1, t / 0.55))
        return signTop() - (1 - e) * H * 0.7
    }

    private func dim() { rect(0, 0, W, H, 0x80321405) }

    private func drawPause() {
        dim()
        let sx = W / 2 - signPause.size().width / 2, sy = signY(stateT)
        spr(signPause, sx, sy)
        let cx = W / 2
        text(L("Điểm hiện tại", "Score"), 40 * u, black: false, 0xFF6B3415, cx, sy + 175 * u)
        text(String(score), 104 * u, black: true, 0xFF5A2C10, cx, sy + 290 * u, stroke: 0xFFFFF0D6, sw: 10 * u)
        text(L("Chạm nút để chơi tiếp", "Tap the button to continue"), 30 * u, black: false, 0xFF6B3415, cx, sy + 360 * u)
    }

    private func drawOver() {
        let sx = W / 2 - signOver.size().width / 2, sy = signY(stateT)
        spr(signOver, sx, sy)
        let cx = W / 2
        text(L("Điểm số", "Score"), 40 * u, black: false, 0xFF6B3415, cx, sy + 165 * u)
        let count = min(1, max(0, (stateT - 0.35) / 0.6))
        let shown = Int((CGFloat(score) * count).rounded())
        text(String(shown), 104 * u, black: true, 0xFF5A2C10, cx, sy + 262 * u, stroke: 0xFFFFF0D6, sw: 10 * u)
        // best row
        let l = sx + 140 * u, r = sx + 500 * u, t = sy + 284 * u, b = sy + 344 * u
        let rowCy = (t + b) / 2
        spr(rowTex, l, t)
        spr(trophy24, l + 40 * u - 24 * u, rowCy + 2 * u - 24 * u)
        let base = mid(34 * u, false, rowCy)
        text(L("Kỷ lục", "Best"), 34 * u, black: false, 0xFF6B3415, l + 78 * u, base, align: -1)
        text(String(store.best), 38 * u, black: true, 0xFF5A2C10, r - 26 * u, mid(38 * u, true, rowCy), align: 1)
        if newBest && stateT > 0.9 {
            let bxx = r - 4 * u, byy = t - 2 * u
            let pulse = 1 + 0.06 * sin(stateT * 8)
            let bw = badgeTex.size().width, bh = badgeTex.size().height
            spr(badgeTex, bxx - bw / 2, byy - bh / 2, rot: 12, px: bxx, py: byy, sx: pulse, sy: pulse)
        }
        // coins this run
        let cy = sy + 378 * u
        let cs = "+\(runCoins)"
        let f = font(38 * u, true)
        let tw2 = textWidth(cs, f)
        let iconW = coinSmall.size().width
        let startX = cx - (iconW + 12 * u + tw2) / 2
        spr(coinSmall, startX, cy - coinSmall.size().height / 2)
        text(cs, 38 * u, black: true, 0xFF5A2C10, startX + iconW + 12 * u + tw2, mid(38 * u, true, cy), align: 1)
    }

    private func drawPanel() {
        dim()
        let sign: SKTexture = panel == .top ? signTopTex : signStats
        let sx = W / 2 - sign.size().width / 2, sy = signY(panelT)
        spr(sign, sx, sy)
        let l = sx + 100 * u, r = sx + 540 * u
        if panel == .top {
            let top = store.top()
            if top.isEmpty {
                text(L("Chưa có điểm nào.", "No scores yet."), 30 * u, black: false, 0xFF6B3415, sx + 320 * u, sy + 240 * u)
                text(L("Chơi ngay để lên bảng vàng!", "Play now to get on the board!"), 30 * u, black: false, 0xFF6B3415, sx + 320 * u, sy + 285 * u)
            }
            for (i, e) in top.enumerated() {
                let y = sy + 150 * u + CGFloat(i) * 50 * u
                let base = mid(34 * u, false, y)
                if i == 0 { spr(trophy20, l + 14 * u - 20 * u, y + 4 * u - 20 * u) }
                else { text("\(i + 1).", 34 * u, black: false, 0xFF6B3415, l, base, align: -1) }
                text(e.date, 34 * u, black: false, 0xFF6B3415, l + 60 * u, base, align: -1)
                text(String(e.score), 38 * u, black: true, 0xFF5A2C10, r, mid(38 * u, true, y), align: 1)
            }
        } else {
            let k = Lang.vi ? ["Số lượt chơi", "Kỷ lục", "Tổng điểm", "Tổng coin", "Lượt vỗ cánh"] : ["Games played", "Best score", "Total score", "Total coins", "Wing flaps"]
            let v = [store.int("games"), store.best, store.int("totalScore"), store.int("totalCoins"), store.int("flaps")]
            for i in 0..<k.count {
                let y = sy + 150 * u + CGFloat(i) * 50 * u
                text(k[i], 34 * u, black: false, 0xFF6B3415, l, mid(34 * u, false, y), align: -1)
                text(String(v[i]), 38 * u, black: true, 0xFF5A2C10, r, mid(38 * u, true, y), align: 1)
            }
        }
    }

    private func drawButtons() {
        for b in btns {
            let pr = b.id == pressed
            var sc: CGFloat = pr ? 0.93 : 1
            if b.id == "play" && state == .home && !pr { sc = 1 + 0.025 * sin(stateT * 4) }
            spr(b.tex, b.rect.minX, b.rect.minY, sx: sc, sy: sc)
        }
    }
}


// MARK: - App Store screenshot mode (Debug builds only)
// Launch with `-SNAP home|play|over|top|stats` (CI: ci/screenshots.sh) to show a fixed scene.
// Release/App Store builds compile none of this, and snapGod is always false there.
#if DEBUG
extension GameScene {
    static let snapMode = UserDefaults.standard.string(forKey: "SNAP")
    private static var snapDone = false

    var snapGod: Bool { GameScene.snapMode == "play" }

    func snapTick() {
        guard let m = GameScene.snapMode else { return }
        if !GameScene.snapDone {
            GameScene.snapDone = true
            let d = UserDefaults.standard
            let seed: [String: Int] = ["best": 31, "coins": 245, "games": 57, "totalScore": 812,
                                       "totalCoins": 245, "flaps": 4120]
            for (k, v) in seed { d.set(v, forKey: "birdup." + k) }
            d.set("31,12/12/2026;27,10/12/2026;24,09/12/2026;19,08/12/2026;15,07/12/2026", forKey: "birdup.top")
            switch m {
            case "play":
                toReady()
                score = 24
                state = .play; stateT = 0
                flap()
            case "over":
                toReady()
                spawnPipe(W * 0.55)
                spawnPipe(W * 0.55 + 380 * s)
                score = 38; runCoins = 9; flaps = 120
                by = groundTop - birdR * 0.8; rot = 90
                gameOver()
            case "top":
                panel = .top; panelT = 0
            case "stats":
                panel = .stats; panelT = 0
            default:
                break
            }
        }
        // Autopilot for the gameplay shot: aim for the gap of the next cactus.
        if m == "play" && state == .play {
            let ahead = pipes.filter { $0.x + cactus.cw + cactus.armExt > bx - birdR }
            let target = ahead.min(by: { $0.x < $1.x })?.gapY ?? H * 0.42
            if by > target + 18 * s && vy >= 0 { flap() }
        }
    }
}
#else
extension GameScene {
    var snapGod: Bool { false }
}
#endif
