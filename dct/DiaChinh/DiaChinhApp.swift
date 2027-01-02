import SwiftUI
import WebKit
import UserNotifications

@main
struct DiaChinhApp: App {
    var body: some Scene {
        WindowGroup {
            GeoView()
                .ignoresSafeArea()
                .preferredColorScheme(.dark)
        }
    }
}

/// Địa Chính Trị (gaconlonton). Toàn bộ giao diện là trang HTML đóng gói sẵn trong app, chạy được khi không có mạng.
/// App không gửi dữ liệu đi đâu: tiến độ chỉ lưu trên máy, lời nhắc là thông báo nội bộ của iPhone.
struct GeoView: UIViewRepresentable {
    static let storeKey = "diachinhtri"

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let ucc = WKUserContentController()
        for name in ["store", "share", "haptic", "remind", "icon"] { ucc.add(WeakHandler(context.coordinator), name: name) }
        // Đưa tiến độ đã lưu vào localStorage trước khi trang chạy.
        if let saved = UserDefaults.standard.string(forKey: Self.storeKey),
           let data = try? JSONEncoder().encode(saved),
           let lit = String(data: data, encoding: .utf8) {
            let js = "try{localStorage.setItem('\(Self.storeKey)',\(lit))}catch(e){}"
            ucc.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        #if DEBUG
        // Chỉ dùng khi chụp màn hình tự động trên Simulator.
        if let demo = ProcessInfo.processInfo.environment["DCT_DEMO"], !demo.isEmpty {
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
        wv.allowsLinkPreview = false
        // Khóa phóng to: chạm hai lần hay chụm hai ngón đều không zoom màn hình.
        wv.scrollView.minimumZoomScale = 1
        wv.scrollView.maximumZoomScale = 1
        wv.scrollView.bouncesZoom = false
        wv.scrollView.pinchGestureRecognizer?.isEnabled = false
        wv.scrollView.delegate = context.coordinator
        wv.navigationDelegate = context.coordinator
        context.coordinator.webView = wv
        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "www") {
            wv.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
        return wv
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    /// Lời nhắc gửi từ trang: bật/tắt, giờ, và danh sách tiêu đề bài cho các ngày tới.
    struct Remind: Decodable {
        let on: Bool
        let h: Int
        let m: Int
        let title: String
        let days: [String]
    }

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate, UIScrollViewDelegate {
        weak var webView: WKWebView?

        func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
            guard let s = message.body as? String else { return }
            switch message.name {
            case "store": UserDefaults.standard.set(s, forKey: GeoView.storeKey)
            case "haptic" where s == "light": UIImpactFeedbackGenerator(style: .light).impactOccurred()
            case "haptic": UINotificationFeedbackGenerator().notificationOccurred(s == "success" ? .success : .error)
            case "share": share(s)
            case "remind": remind(s)
            case "icon": setIcon(s)
            default: break
            }
        }

        private func remind(_ json: String) {
            guard let data = json.data(using: .utf8), let r = try? JSONDecoder().decode(Remind.self, from: data) else { return }
            let center = UNUserNotificationCenter.current()
            center.removeAllPendingNotificationRequests()
            guard r.on else { return }
            center.requestAuthorization(options: [.alert, .sound, .badge]) { ok, _ in
                DispatchQueue.main.async { self.webView?.evaluateJavaScript("window.nhacKetQua&&nhacKetQua(\(ok))") }
                guard ok else { return }
                let cal = Calendar.current
                let start = cal.startOfDay(for: Date())
                for (i, body) in r.days.prefix(60).enumerated() {
                    guard let day = cal.date(byAdding: .day, value: i, to: start),
                          let when = cal.date(bySettingHour: r.h, minute: r.m, second: 0, of: day),
                          when > Date() else { continue }
                    let content = UNMutableNotificationContent()
                    content.title = r.title
                    content.body = body
                    content.sound = .default
                    let comps = cal.dateComponents([.year, .month, .day, .hour, .minute], from: when)
                    let req = UNNotificationRequest(identifier: "dct-\(i)",
                                                    content: content,
                                                    trigger: UNCalendarNotificationTrigger(dateMatching: comps, repeats: false))
                    center.add(req)
                }
            }
        }

        /// Đổi icon trên màn hình chính: icon chính (GCIconPrimary) là icon mặc định, các chữ cái khác là icon phụ AppIcon-X.
        private func setIcon(_ k: String) {
            guard UIApplication.shared.supportsAlternateIcons, k.count == 1 else { return }
            let primary = Bundle.main.object(forInfoDictionaryKey: "GCIconPrimary") as? String ?? "A"
            let name: String? = k == primary ? nil : "AppIcon-" + k
            guard UIApplication.shared.alternateIconName != name else { return }
            UIApplication.shared.setAlternateIconName(name) { _ in }
        }

        private func share(_ text: String) {
            guard let wv = webView, let root = wv.window?.rootViewController, root.presentedViewController == nil else { return }
            let sheet = UIActivityViewController(activityItems: [text], applicationActivities: nil)
            sheet.popoverPresentationController?.sourceView = wv
            sheet.popoverPresentationController?.sourceRect = CGRect(x: wv.bounds.midX, y: wv.bounds.maxY - 120, width: 1, height: 1)
            root.present(sheet, animated: true)
        }

        // Không tải trang ngoài trong app. Riêng trang giới thiệu app của gaconlonton (người dùng tự bấm trong Cài đặt) mở bằng Safari.
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if let u = action.request.url, u.scheme == "https", u.host == "claude.ai",
               u.path.hasPrefix("/artifact/87zbrNEGATnQhzbYgBD5jK") {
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
