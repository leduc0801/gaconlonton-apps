import SpriteKit
import UIKit

final class GameViewController: UIViewController, GameHost {
    private(set) var scene: GameScene?
    private let haptics = UIImpactFeedbackGenerator(style: .heavy)

    override func loadView() {
        let v = SKView(frame: UIScreen.main.bounds)
        v.ignoresSiblingOrder = false
        v.isMultipleTouchEnabled = false
        v.preferredFramesPerSecond = UIScreen.main.maximumFramesPerSecond
        view = v
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        guard let v = view as? SKView else { return }
        if scene == nil {
            let sc = GameScene(size: v.bounds.size)
            sc.scaleMode = .resizeFill
            sc.host = self
            sc.setInsets(top: v.safeAreaInsets.top, bottom: v.safeAreaInsets.bottom)
            scene = sc
            v.presentScene(sc)
            haptics.prepare()
        } else {
            scene?.setInsets(top: v.safeAreaInsets.top, bottom: v.safeAreaInsets.bottom)
        }
    }

    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        scene?.setInsets(top: view.safeAreaInsets.top, bottom: view.safeAreaInsets.bottom)
    }

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask {
        .portrait
    }

    // MARK: GameHost

    func haptic() {
        haptics.impactOccurred()
        haptics.prepare()
    }

    func share(_ text: String) {
        let vc = UIActivityViewController(activityItems: [text], applicationActivities: nil)
        if let pop = vc.popoverPresentationController {
            pop.sourceView = view
            pop.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
            pop.permittedArrowDirections = []
        }
        present(vc, animated: true)
    }
}
