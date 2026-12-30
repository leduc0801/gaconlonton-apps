import UIKit
import SwiftUI
import WebKit
import UserNotifications
import AVFoundation

@main
struct ChillChillApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var delegate
    var body: some Scene {
        WindowGroup {
            ChillView()
                .ignoresSafeArea()
                .preferredColorScheme(.light)
        }
    }
}

final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        // Nhạc chill vẫn phát khi gạt nút im lặng, và không tắt nhạc của app khác.
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .default, options: [.mixWithOthers])
        try? AVAudioSession.sharedInstance().setActive(true)
        return true
    }
    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification,
                                withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([.banner, .list])
    }
}

/// Lưu mọi thứ người dùng làm (tranh, tâm trạng, chuỗi ngày, cài đặt) vào một file ngay trên máy.
/// App không có mạng, không tài khoản, không gửi dữ liệu đi đâu.
enum LocalStore {
    static var url: URL {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        return dir.appendingPathComponent("chill_state.json")
    }
    static var data: [String: String] = {
        guard let d = try? Data(contentsOf: url),
              let obj = try? JSONSerialization.jsonObject(with: d) as? [String: String] else { return [:] }
        return obj
    }()
    private static var pending: DispatchWorkItem?
    static func set(_ k: String, _ v: String?) {
        data[k] = v
        pending?.cancel()
        let w = DispatchWorkItem {
            if let d = try? JSONSerialization.data(withJSONObject: data) {
                try? d.write(to: url, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
            }
        }
        pending = w
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3, execute: w)
    }
}

struct ChillView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let ucc = WKUserContentController()
        for name in ["store", "haptic", "open", "notify", "settings"] {
            ucc.add(WeakHandler(context.coordinator), name: name)
        }
        // Đưa dữ liệu đã lưu trên máy vào localStorage trước khi trang chạy.
        if let json = try? JSONSerialization.data(withJSONObject: LocalStore.data),
           let lit = String(data: json, encoding: .utf8) {
            let js = "try{var o=\(lit);for(var k in o)localStorage.setItem(k,o[k])}catch(e){}"
            ucc.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        // Ngôn ngữ giao diện theo máy: máy để tiếng Việt thì dùng tiếng Việt, còn lại dùng tiếng Anh.
        var lang = (Locale.preferredLanguages.first ?? "vi").lowercased().hasPrefix("vi") ? "vi" : "en"
        #if DEBUG
        if let l = ProcessInfo.processInfo.environment["CHILL_LANG"], !l.isEmpty { lang = l }
        #endif
        ucc.addUserScript(WKUserScript(source: "window.__lang='\(lang)';", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        #if DEBUG
        // Chỉ dùng khi chụp màn hình tự động trên Simulator.
        if let demo = ProcessInfo.processInfo.environment["CHILL_DEMO"], !demo.isEmpty {
            ucc.addUserScript(WKUserScript(source: "window.__demo=1;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
            ucc.addUserScript(WKUserScript(source: "setTimeout(function(){\(demo)},500)",
                                           injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        }
        #endif
        let cfg = WKWebViewConfiguration()
        cfg.userContentController = ucc
        cfg.mediaTypesRequiringUserActionForPlayback = []
        cfg.allowsInlineMediaPlayback = true
        cfg.websiteDataStore = .default()

        let wv = WKWebView(frame: .zero, configuration: cfg)
        wv.isOpaque = false
        wv.backgroundColor = UIColor(named: "LaunchBg")
        wv.scrollView.backgroundColor = UIColor(named: "LaunchBg")
        wv.scrollView.contentInsetAdjustmentBehavior = .never
        wv.scrollView.bounces = false
        wv.allowsLinkPreview = false
        wv.navigationDelegate = context.coordinator
        context.coordinator.webView = wv
        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "www") {
            wv.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
        NotificationCenter.default.addObserver(context.coordinator, selector: #selector(Coordinator.becameActive),
                                               name: UIApplication.didBecomeActiveNotification, object: nil)
        return wv
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate {
        weak var webView: WKWebView?
        private var loaded = false

        @objc func becameActive() {
            guard loaded else { return }
            webView?.evaluateJavaScript("window.Chill&&Chill.onActive&&Chill.onActive()")
        }
        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { loaded = true }

        func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
            switch message.name {
            case "store":
                guard let d = message.body as? [String: Any], let k = d["k"] as? String else { return }
                LocalStore.set(k, d["v"] as? String)
            case "haptic":
                let s = message.body as? String ?? "light"
                if s == "success" { UINotificationFeedbackGenerator().notificationOccurred(.success) }
                else { UIImpactFeedbackGenerator(style: .light).impactOccurred() }
            case "open":
                // Chỉ mở YouTube khi người dùng bấm vào một bài hát.
                guard let s = message.body as? String, let u = URL(string: s), u.scheme == "https",
                      let host = u.host, host == "youtube.com" || host.hasSuffix(".youtube.com") else { return }
                UIApplication.shared.open(u)
            case "settings":
                if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) }
            case "notify":
                guard let d = message.body as? [String: Any] else { return }
                handleNotify(d)
            default: break
            }
        }

        private func reply(_ status: String) {
            DispatchQueue.main.async {
                self.webView?.evaluateJavaScript("window.Chill&&Chill.onNotify&&Chill.onNotify({status:'\(status)'})")
            }
        }

        /// Lời nhắc mỗi ngày là thông báo cục bộ: trang tự soạn nội dung, máy tự đặt lịch, không cần mạng.
        private func handleNotify(_ d: [String: Any]) {
            let center = UNUserNotificationCenter.current()
            if (d["action"] as? String) == "disable" {
                center.removeAllPendingNotificationRequests(); return
            }
            let ask = d["ask"] as? Bool ?? false
            center.getNotificationSettings { s in
                switch s.authorizationStatus {
                case .authorized, .provisional, .ephemeral:
                    self.schedule(d); self.reply("granted")
                case .notDetermined:
                    guard ask else { self.reply("off"); return }
                    center.requestAuthorization(options: [.alert, .sound, .badge]) { ok, _ in
                        if ok { self.schedule(d) }
                        self.reply(ok ? "granted" : "denied")
                    }
                default:
                    self.reply("denied")
                }
            }
        }

        private func schedule(_ d: [String: Any]) {
            let center = UNUserNotificationCenter.current()
            center.removeAllPendingNotificationRequests()
            let hour = d["hour"] as? Int ?? 8, minute = d["minute"] as? Int ?? 0
            let items = (d["items"] as? [[String: Any]] ?? []).prefix(60)
            for it in items {
                guard let y = it["y"] as? Int, let m = it["m"] as? Int, let day = it["d"] as? Int else { continue }
                let content = UNMutableNotificationContent()
                content.title = it["title"] as? String ?? "Chill chill"
                content.body = it["body"] as? String ?? ""
                content.sound = .default
                var dc = DateComponents(); dc.year = y; dc.month = m; dc.day = day; dc.hour = hour; dc.minute = minute
                let trigger = UNCalendarNotificationTrigger(dateMatching: dc, repeats: false)
                center.add(UNNotificationRequest(identifier: String(format: "chill-%04d%02d%02d", y, m, day),
                                                 content: content, trigger: trigger))
            }
        }

        // Không mở trang ngoài trong app: chỉ hiển thị nội dung đóng gói sẵn.
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if let u = action.request.url, u.scheme == "https", u.host == "claude.ai",
           u.path.hasPrefix("/artifact/87zbrNEGATnQhzbYgBD5jK") {
            // Trang nhà phát triển gaconlonton: mở bằng Safari, không tải trong app.
            UIApplication.shared.open(u); decisionHandler(.cancel); return
        }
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
