import Foundation
import SwiftUI

@MainActor
final class MarketStore: ObservableObject {
    enum Source: Equatable {
        case live, demo, csv(String)
        var label: String {
            switch self {
            case .live: return "LIVE · Vietcap"
            case .demo: return "DỮ LIỆU MÔ PHỎNG — không phải thị trường thật"
            case .csv(let n): return "CSV: \(n)"
            }
        }
    }

    @Published private(set) var candles: [Candle] = []
    @Published private(set) var analysis: Analysis?
    @Published private(set) var source: Source = .live
    @Published private(set) var lastUpdated: Date?
    @Published private(set) var errorMessage: String?
    @Published private(set) var isLoading = false

    @AppStorage("candleCount") var candleCount: Int = 1500
    @AppStorage("autoRefresh") var autoRefresh: Bool = true

    private let client = VietcapClient()
    private var loop: Task<Void, Never>?

    init() {
        if ProcessInfo.processInfo.arguments.contains("-DEMO") { useDemo() }
    }

    /// Vòng cập nhật: 15 giây trong phiên, 2 phút ngoài phiên.
    func start() {
        guard loop == nil else { return }
        loop = Task { [weak self] in
            while !Task.isCancelled {
                guard let self else { return }
                if self.source == .live { await self.refresh() }
                let secs: UInt64 = Market.inSession() ? 15 : 120
                try? await Task.sleep(nanoseconds: secs * 1_000_000_000)
                while !Task.isCancelled && !self.autoRefresh {
                    try? await Task.sleep(nanoseconds: 2_000_000_000)
                }
            }
        }
    }

    func stop() {
        loop?.cancel()
        loop = nil
    }

    func refresh() async {
        guard source == .live, !isLoading else { return }
        isLoading = true
        defer { isLoading = false }
        do {
            let d = try await client.fetch(count: max(200, candleCount))
            apply(d)
            lastUpdated = Date()
            errorMessage = nil
        } catch is CancellationError {
        } catch let e as URLError where e.code == .cancelled {
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func useLive() {
        source = .live
        candles = []; analysis = nil; errorMessage = nil
        Task { await refresh() }
    }

    func useDemo() {
        source = .demo
        errorMessage = nil
        lastUpdated = Date()
        apply(DemoData.generate())
    }

    func importCSV(from url: URL) {
        let scoped = url.startAccessingSecurityScopedResource()
        defer { if scoped { url.stopAccessingSecurityScopedResource() } }
        do {
            let data = try Data(contentsOf: url)
            let text = String(data: data, encoding: .utf8) ?? String(decoding: data, as: UTF8.self)
            let d = try CSVImporter.parse(text)
            source = .csv(url.lastPathComponent)
            errorMessage = nil
            lastUpdated = Date()
            apply(d)
        } catch {
            errorMessage = "Lỗi đọc CSV: \(error.localizedDescription)"
        }
    }

    private func apply(_ d: [Candle]) {
        candles = d
        analysis = SignalEngine.analyze(d)
        if analysis == nil && !d.isEmpty {
            errorMessage = "Cần ít nhất \(SignalEngine.minimumCandles) nến để tính (hiện có \(d.count))"
        }
    }
}
