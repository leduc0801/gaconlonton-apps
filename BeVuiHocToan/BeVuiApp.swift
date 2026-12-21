import SwiftUI
import WebKit
import AVFoundation

@main
struct BeVuiApp: App {
    init() {
        // Âm thanh và giọng đọc đề vẫn nghe được khi máy để chế độ im lặng.
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio, options: [.mixWithOthers])
        try? AVAudioSession.sharedInstance().setActive(true)
    }
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .preferredColorScheme(.light)
                .statusBarHidden(false)
        }
    }
}

/// Toàn bộ nội dung là trang HTML đóng gói sẵn trong app (chạy offline, không gọi mạng).
struct GameView: UIViewRepresentable {
    static let storeKey = "toan_tieuhoc_thomeo_phicong_v1"

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        cfg.mediaTypesRequiringUserActionForPlayback = []
        cfg.allowsInlineMediaPlayback = true
        let ucc = WKUserContentController()
        ucc.add(WeakHandler(context.coordinator), name: "store")
        // Đưa tiến độ đã lưu trong app vào localStorage trước khi trang chạy.
        if let saved = UserDefaults.standard.string(forKey: Self.storeKey),
           let data = try? JSONEncoder().encode(saved),
           let lit = String(data: data, encoding: .utf8) {
            let js = "try{localStorage.setItem('\(Self.storeKey)',\(lit))}catch(e){}"
            ucc.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        // Chỉ dùng khi chụp màn hình tự động trên Simulator (biến môi trường BEVUI_DEMO); bản phát hành không đặt biến này.
        if let demo = ProcessInfo.processInfo.environment["BEVUI_DEMO"], !demo.isEmpty {
            ucc.addUserScript(WKUserScript(source: "setTimeout(function(){try{\(demo)}catch(e){}},400)",
                                           injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        }
        cfg.userContentController = ucc

        let wv = WKWebView(frame: .zero, configuration: cfg)
        wv.isOpaque = false
        wv.backgroundColor = UIColor(named: "LaunchBg")
        wv.scrollView.backgroundColor = UIColor(named: "LaunchBg")
        wv.scrollView.contentInsetAdjustmentBehavior = .never
        wv.scrollView.bounces = true
        wv.allowsLinkPreview = false
        wv.allowsBackForwardNavigationGestures = false
        wv.navigationDelegate = context.coordinator
        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "www") {
            wv.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
        return wv
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
        func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.name == "store", let s = message.body as? String else { return }
            UserDefaults.standard.set(s, forKey: GameView.storeKey)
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
