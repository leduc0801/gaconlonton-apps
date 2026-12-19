import SwiftUI

@main
struct VN30FApp: App {
    @StateObject private var store = MarketStore()
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            DashboardView()
                .environmentObject(store)
                .preferredColorScheme(.dark)
                .onChange(of: phase) { _, p in
                    if p == .active { store.start() } else { store.stop() }
                }
                .onAppear { store.start() }
        }
    }
}
