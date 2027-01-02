import UIKit
import SwiftUI
import WebKit

@main
struct GiaiDoApp: App {
    var body: some Scene {
        WindowGroup {
            PuzzleView()
                .ignoresSafeArea()
                .preferredColorScheme(.light)
        }
    }
}

/// Toàn bộ giao diện là trang HTML đóng gói sẵn trong app, chạy được khi không có mạng.
/// App không gửi dữ liệu đi đâu: sao và tiến độ chỉ lưu trên máy.
struct PuzzleView: UIViewRepresentable {
    static let storeKey = "bgiaido"

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let ucc = WKUserContentController()
        for name in ["store", "haptic", "icon"] { ucc.add(WeakHandler(context.coordinator), name: name) }
        // Đưa tiến độ đã lưu vào localStorage trước khi trang chạy.
        if let saved = UserDefaults.standard.string(forKey: Self.storeKey),
           let data = try? JSONEncoder().encode(saved),
           let lit = String(data: data, encoding: .utf8) {
            let js = "try{localStorage.setItem('\(Self.storeKey)',\(lit))}catch(e){}"
            ucc.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        #if DEBUG
        // Chỉ dùng khi chụp màn hình tự động trên Simulator.
        if let demo = ProcessInfo.processInfo.environment["GIAIDO_DEMO"], !demo.isEmpty {
            let wrap = "window.onerror=function(m,u,l){document.body.insertAdjacentHTML('beforeend','<pre style=\"position:fixed;left:0;right:0;bottom:0;z-index:99;color:#c00;background:#fff;white-space:pre-wrap;font-size:11px\">'+m+' @'+l+'</pre>')};setTimeout(function(){\(demo)},400)"
            ucc.addUserScript(WKUserScript(source: wrap,
                                           injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        }
        #endif
        let cfg = WKWebViewConfiguration()
        cfg.userContentController = ucc
        cfg.mediaTypesRequiringUserActionForPlayback = []

        let wv = WKWebView(frame: .zero, configuration: cfg)
        wv.isOpaque = false
        wv.backgroundColor = UIColor(named: "LaunchBg")
        wv.scrollView.backgroundColor = UIColor(named: "LaunchBg")
        wv.scrollView.contentInsetAdjustmentBehavior = .never
        wv.allowsLinkPreview = false
        // Khóa phóng to: chạm hai lần hay chụm hai ngón đều không zoom màn hình.
        wv.scrollView.minimumZoomScale = 1
        wv.scrollView.maximumZoomScale = 1
        wv.scrollView.bouncesZoom = false
        wv.scrollView.pinchGestureRecognizer?.isEnabled = false
        wv.scrollView.delegate = context.coordinator
        wv.navigationDelegate = context.coordinator
        wv.uiDelegate = context.coordinator
        context.coordinator.webView = wv
        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "www") {
            wv.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
        return wv
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate, UIScrollViewDelegate {
        weak var webView: WKWebView?

        func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
            guard let s = message.body as? String else { return }
            switch message.name {
            case "store": UserDefaults.standard.set(s, forKey: PuzzleView.storeKey)
            case "haptic" where s == "light": UIImpactFeedbackGenerator(style: .light).impactOccurred()
            case "haptic": UINotificationFeedbackGenerator().notificationOccurred(s == "success" ? .success : .error)
            case "icon": setIcon(s)
            default: break
            }
        }

        /// Đổi icon trên màn hình chính: "A" là icon mặc định, "B" và "C" là icon phụ trong Assets.
        private func setIcon(_ k: String) {
            guard UIApplication.shared.supportsAlternateIcons else { return }
            let name: String? = k == "A" ? nil : "AppIcon-" + k
            guard UIApplication.shared.alternateIconName != name else { return }
            UIApplication.shared.setAlternateIconName(name) { _ in }
        }

        // Hộp xác nhận (vd. "Xoá tiến độ?") của trang hiện bằng hộp thoại iOS.
        func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                     initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
            guard let root = webView.window?.rootViewController else { completionHandler(false); return }
            let en = !(Locale.preferredLanguages.first ?? "vi").hasPrefix("vi")
            let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            a.addAction(UIAlertAction(title: en ? "Cancel" : "Huỷ", style: .cancel) { _ in completionHandler(false) })
            a.addAction(UIAlertAction(title: "OK", style: .destructive) { _ in completionHandler(true) })
            root.present(a, animated: true)
        }

        // Không mở trang ngoài: app chỉ hiển thị nội dung đóng gói sẵn.
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if let u = action.request.url, u.scheme == "https", u.host == "claude.ai",
           u.path.hasPrefix("/artifact/87zbrNEGATnQhzbYgBD5jK") {
            // Trang nhà phát triển gaconlonton: mở bằng Safari, không tải trong app.
            UIApplication.shared.open(u); decisionHandler(.cancel); return
        }
        decisionHandler(action.request.url?.isFileURL == true ? .allow : .cancel)
        }
        func viewForZooming(in scrollView: UIScrollView) -> UIView? { nil }
        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            webView.scrollView.pinchGestureRecognizer?.isEnabled = false
            webView.scrollView.setZoomScale(1, animated: false)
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
