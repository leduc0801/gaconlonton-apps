import SwiftUI
import WebKit

@main
struct HocDuLieuApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .preferredColorScheme(.dark)
        }
    }
}

/// Toàn bộ giao diện là trang HTML đóng gói sẵn trong app, chơi được khi không có mạng.
/// App không gửi gì ra mạng: tiến độ học chỉ lưu trên máy.
struct GameView: UIViewRepresentable {
    static let storeKey = "hocdl-tiendo"

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let ucc = WKUserContentController()
        for name in ["store", "haptic"] { ucc.add(WeakHandler(context.coordinator), name: name) }
        // Đưa tiến độ đã lưu vào localStorage trước khi trang chạy.
        if let saved = UserDefaults.standard.string(forKey: Self.storeKey),
           let data = try? JSONEncoder().encode(saved),
           let lit = String(data: data, encoding: .utf8) {
            let js = "try{localStorage.setItem('\(Self.storeKey)',\(lit))}catch(e){}"
            ucc.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        #if DEBUG
        // Chỉ dùng khi chụp màn hình tự động trên Simulator.
        if let demo = ProcessInfo.processInfo.environment["HOCDL_DEMO"], !demo.isEmpty {
            ucc.addUserScript(WKUserScript(source: "setTimeout(function(){\(demo)},400)",
                                           injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        }
        #endif
        let cfg = WKWebViewConfiguration()
        cfg.userContentController = ucc

        let wv = WKWebView(frame: .zero, configuration: cfg)
        wv.isOpaque = false
        wv.backgroundColor = UIColor(named: "LaunchBg")
        wv.scrollView.backgroundColor = UIColor(named: "LaunchBg")
        wv.scrollView.contentInsetAdjustmentBehavior = .never
        wv.scrollView.alwaysBounceVertical = false
        wv.scrollView.minimumZoomScale = 1
        wv.scrollView.maximumZoomScale = 1
        wv.scrollView.pinchGestureRecognizer?.isEnabled = false
        wv.allowsLinkPreview = false
        wv.navigationDelegate = context.coordinator
        context.coordinator.webView = wv
        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "www") {
            wv.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
        return wv
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
        weak var webView: WKWebView?

        func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
            guard let s = message.body as? String else { return }
            switch message.name {
            case "store": UserDefaults.standard.set(s, forKey: GameView.storeKey)
            case "haptic" where s == "light": UIImpactFeedbackGenerator(style: .light).impactOccurred()
            case "haptic": UINotificationFeedbackGenerator().notificationOccurred(s == "success" ? .success : .error)
            default: break
            }
        }

        // Không mở trang ngoài: app chỉ hiển thị nội dung đóng gói sẵn.
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            decisionHandler(action.request.url?.isFileURL == true ? .allow : .cancel)
        }
        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }
    }

    final class WeakHandler: NSObject, WKScriptMessageHandler {
        weak var target: WKScriptMessageHandler?
        init(_ t: WKScriptMessageHandler) { target = t }
        func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
            target?.userContentController(c, didReceive: m)
        }
    }
}
