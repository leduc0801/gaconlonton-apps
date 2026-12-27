import SwiftUI
import LocalAuthentication

@main
struct ThuChiApp: App {
    @StateObject private var store = Store()
    @AppStorage("lockEnabled") private var lockEnabled = false
    @State private var unlocked = false
    @State private var needAuth = true
    init() { HTheme.accent = .soGon }
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            ZStack {
                ContentView()
                    .environmentObject(store)
                    .preferredColorScheme(.light)
                if lockEnabled && !unlocked && !store.demo {
                    LockView(unlock: authenticate)
                        .transition(.opacity)
                }
            }
            .onChange(of: phase) { _, p in
                if p == .active { store.runRecurring() }
                if p == .background && lockEnabled { unlocked = false; needAuth = true }
                if p == .active && lockEnabled && !unlocked && needAuth { needAuth = false; authenticate() }
            }
            .onChange(of: lockEnabled) { _, on in if on { unlocked = true } }
        }
    }

    private func authenticate() {
        let ctx = LAContext()
        var err: NSError?
        guard ctx.canEvaluatePolicy(.deviceOwnerAuthentication, error: &err) else { unlocked = true; return }
        ctx.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: L("Mở sổ thu chi", "Open money book")) { ok, _ in
            DispatchQueue.main.async { if ok { withAnimation { unlocked = true } } }
        }
    }
}

struct LockView: View {
    let unlock: () -> Void
    var body: some View {
        VStack(spacing: 18) {
            Image(systemName: "lock.fill").font(.system(size: 44)).foregroundStyle(.tint)
            Text(L("Tài Chính Gọn đang khoá", "Tài Chính Gọn is locked")).font(.title3.bold())
            Button(L("Mở khoá", "Unlock"), action: unlock).buttonStyle(.borderedProminent)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.hBg)
    }
}

struct ContentView: View {
    @EnvironmentObject var store: Store
    @State private var tab: Int = Int(ProcessInfo.processInfo.environment["THUCHI_TAB"] ?? "0") ?? 0
    @AppStorage("welcomed") private var welcomed = false
    var body: some View {
        TabView(selection: $tab) {
            NavigationStack { TxnForm(mode: .quick) }
                .tabItem { Label(L("Ghi", "Add"), systemImage: "square.and.pencil") }.tag(0)
            LedgerView()
                .tabItem { Label(L("Sổ", "Book"), systemImage: "list.bullet.rectangle") }.tag(1)
            ReportsView()
                .tabItem { Label(L("Báo cáo", "Reports"), systemImage: "chart.pie.fill") }.tag(2)
            AssetsView()
                .tabItem { Label(L("Tài sản", "Assets"), systemImage: "building.columns.fill") }.tag(3)
            SettingsView()
                .tabItem { Label(L("Cài đặt", "Settings"), systemImage: "gearshape.fill") }.tag(4)
        }
        .fullScreenCover(isPresented: Binding(get: { !welcomed && (!store.demo || ProcessInfo.processInfo.environment["THUCHI_WELCOME"] != nil) },
                                              set: { if !$0 { welcomed = true } })) {
            WelcomeView { importNow in
                welcomed = true
                if importNow { tab = 4 }
            }
        }
    }
}

/// Màn chào lần đầu: nói rõ dữ liệu chỉ nằm trên máy.
struct WelcomeView: View {
    let done: (Bool) -> Void
    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            Spacer()
            Image(systemName: "lock.shield.fill").font(.system(size: 52)).foregroundStyle(Color.hAccent)
            Text(L("Tài Chính Gọn", "Tài Chính Gọn")).font(.headline).foregroundStyle(Color.hAccentDeep)
            Text(L("Tiền bạc của bạn,\nchỉ nằm trên máy của bạn", "Your money,\nonly on your phone")).font(.system(size: 30, weight: .heavy)).foregroundStyle(Color.hInk)
            VStack(alignment: .leading, spacing: 12) {
                point("iphone", L("Mọi khoản thu chi, ví, khoản vay bạn nhập đều lưu trên iPhone này.", "Every entry, wallet and loan you add is stored on this iPhone."))
                point("icloud.slash", L("Không tài khoản, không đăng nhập, không gửi dữ liệu lên máy chủ nào.", "No account, no sign-in, no data sent to any server."))
                point("eye.slash", L("Không quảng cáo, không theo dõi, không bán dữ liệu.", "No ads, no tracking, no selling of data."))
                point("tablecells", L("Muốn giữ hay chuyển máy: tự xuất ra Excel và nạp lại khi cần.", "To keep a copy or change phones, export to Excel and import it again when needed."))
            }
            .hCard()
            Spacer()
            Button(L("Bắt đầu ghi chép", "Start recording")) { done(false) }.buttonStyle(HButtonStyle())
            Button(L("Nạp dữ liệu từ sổ thu chi cũ", "Import from my old money book")) { done(true) }.buttonStyle(HButtonStyle(kind: .ghost))
        }
        .padding(24)
        .background(Color.hBg.ignoresSafeArea())
    }
    private func point(_ icon: String, _ t: String) -> some View {
        HStack(alignment: .top, spacing: 12) {
            Image(systemName: icon).foregroundStyle(Color.hAccent).frame(width: 24)
            Text(t).font(.subheadline).foregroundStyle(Color.hInk).fixedSize(horizontal: false, vertical: true)
        }
    }
}

/// Biểu tượng tròn của danh mục.
struct CatIcon: View {
    let category: Category?
    var size: CGFloat = 34
    var filled = true
    var body: some View {
        let c = Color(hex: category?.color ?? "#9AA3AE")
        ZStack {
            Circle().fill(filled ? c : c.opacity(0.14))
            Image(systemName: category?.symbol ?? "questionmark")
                .font(.system(size: size * 0.45, weight: .semibold))
                .foregroundStyle(filled ? .white : c)
        }
        .frame(width: size, height: size)
    }
}

struct MonthSwitcher: View {
    @Binding var month: Date
    var body: some View {
        HStack {
            Button { month = Calendar.current.addMonths(-1, to: month) } label: { Image(systemName: "chevron.left") }
            Spacer()
            Text(Fmt.monthTitle(month)).font(.headline)
            Spacer()
            Button { month = Calendar.current.addMonths(1, to: month) } label: { Image(systemName: "chevron.right") }
        }
        .buttonStyle(.borderless)
    }
}

struct SummaryRow: View {
    let thu: Int64, chi: Int64
    var body: some View {
        HStack {
            cell("Thu", thu, .thuGreen)
            cell("Chi", chi, .chiRed)
            cell(L("Còn lại", "Left over"), thu - chi, .primary)
        }
    }
    private func cell(_ t: String, _ v: Int64, _ c: Color) -> some View {
        VStack(spacing: 4) {
            Text(t).font(.caption).foregroundStyle(.secondary)
            Text(Fmt.plain(v)).font(.subheadline.bold()).foregroundStyle(c).minimumScaleFactor(0.6).lineLimit(1)
        }
        .frame(maxWidth: .infinity)
    }
}
